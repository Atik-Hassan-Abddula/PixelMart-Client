"use client";

import { useEffect, useMemo, useRef, useState } from "react";
import type React from "react";
import Link from "next/link";
import { useRouter } from "next/navigation";
import { Bot, Copy, ExternalLink, Loader2, Menu, MessageSquarePlus, PanelLeftClose, PanelLeftOpen, Pencil, Plus, Search, Send, Sparkles, Trash2, User, X } from "lucide-react";
import { toast } from "sonner";
import { Alert, AlertDescription, AlertTitle } from "@/components/ui/alert";
import { Button } from "@/components/ui/button";
import { Skeleton } from "@/components/ui/skeleton";
import { useAuthSession } from "@/hooks/use-auth-session";
import { ApiError, aiChat, deleteAiConversation, getAiConversation, listAiConversations, renameAiConversation, type AiChatMessage, type AiConversationSummary } from "@/lib/public-api";

function fmtTime(v?: string | null) {
  if (!v) return "";
  const d = new Date(v); if (Number.isNaN(d.getTime())) return "";
  return d.toLocaleString();
}

function renderInline(text: string, keyPrefix: string): React.ReactNode[] {
  // Safe inline renderer (no HTML): inline code, bold, italic, links
  const tokenRe = /(`[^`]+`|\*\*[^*\n]+\*\*|\*[^*\n]+\*|\[[^\]]+\]\((https?:\/\/[^\s)]+)\))/g;
  const out: React.ReactNode[] = [];
  let last = 0;
  let m: RegExpExecArray | null;
  let k = 0;
  while ((m = tokenRe.exec(text)) !== null) {
    if (m.index > last) out.push(<span key={`${keyPrefix}-t-${k++}`}>{text.slice(last, m.index)}</span>);
    const tok = m[0];
    if (tok.startsWith("`")) {
      out.push(<code key={`${keyPrefix}-c-${k++}`} className="rounded bg-surface-muted px-1.5 py-0.5 font-mono text-[0.9em] text-foreground">{tok.slice(1, -1)}</code>);
    } else if (tok.startsWith("**")) {
      out.push(<strong key={`${keyPrefix}-b-${k++}`} className="font-semibold text-foreground">{tok.slice(2, -2)}</strong>);
    } else if (tok.startsWith("[")) {
      const label = tok.slice(1, tok.indexOf("]("));
      const url = m[2] || "";
      out.push(<a key={`${keyPrefix}-l-${k++}`} href={url} target="_blank" rel="noreferrer noopener" className="text-brand underline underline-offset-2 hover:text-brand-hover">{label}</a>);
    } else {
      out.push(<em key={`${keyPrefix}-i-${k++}`} className="italic">{tok.slice(1, -1)}</em>);
    }
    last = m.index + tok.length;
  }
  if (last < text.length) out.push(<span key={`${keyPrefix}-r-${k++}`}>{text.slice(last)}</span>);
  return out.length ? out : [text];
}

type MdBlock =
  | { type: "heading"; level: number; text: string }
  | { type: "paragraph"; text: string }
  | { type: "ul"; items: { text: string; depth: number }[] }
  | { type: "ol"; items: { text: string; depth: number }[] }
  | { type: "blockquote"; text: string }
  | { type: "hr" }
  | { type: "table"; headers: string[]; rows: string[][] }
  | { type: "code"; lang: string; code: string };

function parseMarkdown(content: string): MdBlock[] {
  const normalized = content.replace(/\r\n/g, "\n");
  const lines = normalized.split("\n");
  const blocks: MdBlock[] = [];
  let i = 0;

  const isTableSep = (line: string) => /^\s*\|?(\s*:?-{3,}:?\s*\|)+\s*:?-{3,}:?\s*\|?\s*$/.test(line);
  const splitTableRow = (line: string) => line.trim().replace(/^\|/, "").replace(/\|$/, "").split("|").map((c) => c.trim());

  while (i < lines.length) {
    const line = lines[i] ?? "";
    if (!line.trim()) { i++; continue; }

    // fenced code
    const fence = line.match(/^```([\w+-]*)\s*$/);
    if (fence) {
      const lang = (fence[1] || "code").toLowerCase();
      i++;
      const codeLines: string[] = [];
      while (i < lines.length && !/^```\s*$/.test(lines[i] ?? "")) { codeLines.push(lines[i] ?? ""); i++; }
      if (i < lines.length) i++; // closing fence
      blocks.push({ type: "code", lang, code: codeLines.join("\n").replace(/\n+$/, "") });
      continue;
    }

    // hr
    if (/^\s*([-*_])(?:\s*\1){2,}\s*$/.test(line)) { blocks.push({ type: "hr" }); i++; continue; }

    // heading
    const h = line.match(/^(#{1,3})\s+(.*)$/);
    if (h) { blocks.push({ type: "heading", level: h[1].length, text: h[2].trim() }); i++; continue; }

    // table
    if (line.includes("|") && i + 1 < lines.length && isTableSep(lines[i + 1] ?? "")) {
      const headers = splitTableRow(line);
      i += 2;
      const rows: string[][] = [];
      while (i < lines.length && (lines[i] ?? "").includes("|") && (lines[i] ?? "").trim()) { rows.push(splitTableRow(lines[i] ?? "")); i++; }
      blocks.push({ type: "table", headers, rows });
      continue;
    }

    // blockquote
    if (/^\s*>\s?/.test(line)) {
      const q: string[] = [];
      while (i < lines.length && /^\s*>\s?/.test(lines[i] ?? "")) { q.push((lines[i] ?? "").replace(/^\s*>\s?/, "")); i++; }
      blocks.push({ type: "blockquote", text: q.join("\n").trim() });
      continue;
    }

    // unordered list
    if (/^\s*[-*+]\s+/.test(line)) {
      const items: { text: string; depth: number }[] = [];
      while (i < lines.length && /^\s*[-*+]\s+/.test(lines[i] ?? "")) {
        const raw = lines[i] ?? "";
        const indent = (raw.match(/^(\s*)/)?.[1].length ?? 0);
        items.push({ text: raw.replace(/^\s*[-*+]\s+/, ""), depth: indent >= 2 ? 1 : 0 });
        i++;
      }
      blocks.push({ type: "ul", items });
      continue;
    }

    // ordered list
    if (/^\s*\d+\.\s+/.test(line)) {
      const items: { text: string; depth: number }[] = [];
      while (i < lines.length && /^\s*\d+\.\s+/.test(lines[i] ?? "")) {
        const raw = lines[i] ?? "";
        const indent = (raw.match(/^(\s*)/)?.[1].length ?? 0);
        items.push({ text: raw.replace(/^\s*\d+\.\s+/, ""), depth: indent >= 2 ? 1 : 0 });
        i++;
      }
      blocks.push({ type: "ol", items });
      continue;
    }

    // paragraph
    const p: string[] = [];
    while (i < lines.length) {
      const l = lines[i] ?? "";
      if (!l.trim()) break;
      if (/^```/.test(l) || /^(#{1,3})\s+/.test(l) || /^\s*>\s?/.test(l) || /^\s*[-*+]\s+/.test(l) || /^\s*\d+\.\s+/.test(l) || /^\s*([-*_])(?:\s*\1){2,}\s*$/.test(l)) break;
      if (l.includes("|") && i + 1 < lines.length && isTableSep(lines[i + 1] ?? "")) break;
      p.push(l);
      i++;
    }
    if (p.length) blocks.push({ type: "paragraph", text: p.join("\n") });
  }
  return blocks;
}

function MarkdownContent({ content }: { content: string }) {
  const blocks = useMemo(() => parseMarkdown(content), [content]);
  return (
    <div className="space-y-3 text-[14px] leading-7 text-foreground/95 [overflow-wrap:anywhere]">
      {blocks.map((b, idx) => {
        if (b.type === "heading") {
          const cls = b.level === 1 ? "text-xl font-semibold tracking-tight text-foreground" : b.level === 2 ? "text-lg font-semibold tracking-tight text-foreground" : "text-base font-semibold text-foreground";
          const Tag = (b.level === 1 ? "h1" : b.level === 2 ? "h2" : "h3") as "h1" | "h2" | "h3";
          return <Tag key={idx} className={cls}>{renderInline(b.text, `h-${idx}`)}</Tag>;
        }
        if (b.type === "paragraph") return <p key={idx} className="whitespace-pre-wrap">{renderInline(b.text, `p-${idx}`)}</p>;
        if (b.type === "blockquote") return <blockquote key={idx} className="rounded-r-md border-l-4 border-brand/30 bg-surface-muted/50 px-3 py-2 text-muted">{renderInline(b.text, `q-${idx}`)}</blockquote>;
        if (b.type === "hr") return <hr key={idx} className="border-border" />;
        if (b.type === "ul") return (
          <ul key={idx} className="space-y-1 pl-5">
            {b.items.map((it, j) => <li key={j} className={it.depth ? "ml-4 list-[circle]" : "list-disc"}>{renderInline(it.text, `ul-${idx}-${j}`)}</li>)}
          </ul>
        );
        if (b.type === "ol") return (
          <ol key={idx} className="space-y-1 pl-5">
            {b.items.map((it, j) => <li key={j} className={it.depth ? "ml-4 list-[lower-alpha]" : "list-decimal"}>{renderInline(it.text, `ol-${idx}-${j}`)}</li>)}
          </ol>
        );
        if (b.type === "table") return (
          <div key={idx} className="overflow-x-auto rounded-lg border border-border">
            <table className="min-w-full border-collapse text-left text-sm">
              <thead className="bg-surface-muted/70"><tr>{b.headers.map((h, j) => <th key={j} className="border-b border-border px-3 py-2 font-semibold text-foreground">{renderInline(h, `th-${idx}-${j}`)}</th>)}</tr></thead>
              <tbody>{b.rows.map((row, r) => <tr key={r} className="even:bg-surface-muted/30">{b.headers.map((_, j) => <td key={j} className="border-b border-border px-3 py-2 align-top text-muted">{renderInline(row[j] ?? "", `td-${idx}-${r}-${j}`)}</td>)}</tr>)}</tbody>
            </table>
          </div>
        );
        if (b.type === "code") return (
          <div key={idx} className="my-1 overflow-hidden rounded-lg border border-border bg-surface-muted shadow-sm">
            <div className="flex items-center justify-between gap-2 border-b border-border bg-surface-muted px-3 py-1.5 text-[11px] text-muted">
              <span className="font-medium uppercase tracking-wide">{b.lang || "code"}</span>
              <button type="button" className="inline-flex items-center gap-1 rounded px-2 py-1 transition-colors hover:bg-foreground/10 hover:text-foreground" onClick={() => { void navigator.clipboard.writeText(b.code); toast.success("Code copied."); }}>
                <Copy className="h-3 w-3" /> Copy code
              </button>
            </div>
            <pre className="overflow-x-auto p-3 text-[12.5px] leading-6 text-foreground"><code>{b.code}</code></pre>
          </div>
        );
        return null;
      })}
    </div>
  );
}

const SUGGESTIONS = [
  { title: "Coding Help", desc: "Debug, explain, or generate code.", prompt: "Write a Python function to check if a string is a palindrome and explain how it works." },
  { title: "Writing Assistant", desc: "Rewrite, polish, or summarize text.", prompt: "Rewrite this professionally: i need to send my project late because i had some problem but i finished now." },
  { title: "Learning", desc: "Step-by-step explanations.", prompt: "Explain how HTTP works step by step for a beginner." },
  { title: "Shopping Assistant", desc: "Find PixelMart products.", prompt: "Help me find a modern website template on PixelMart for a small business." },
];

type AiChatProps = { variant?: "page" | "panel"; onClose?: () => void; };

export function AiChat({ variant = "page", onClose }: AiChatProps) {
  const router = useRouter();
  const { user, isPending, isAuthenticated } = useAuthSession();
  const [conversations, setConversations] = useState<AiConversationSummary[]>([]);
  const [activeId, setActiveId] = useState<string | null>(null);
  const [messages, setMessages] = useState<AiChatMessage[]>([]);
  const [title, setTitle] = useState("New Chat");
  const [input, setInput] = useState("");
  const [loadingList, setLoadingList] = useState(false);
  const [loadingMessages, setLoadingMessages] = useState(false);
  const [sending, setSending] = useState(false);
  const [error, setError] = useState<string | null>(null);
  const [search, setSearch] = useState("");
  const [sidebarOpen, setSidebarOpen] = useState(true);
  const [mobileSidebar, setMobileSidebar] = useState(false);
  const [lastFailedMessage, setLastFailedMessage] = useState<string | null>(null);
  const [deleteTarget, setDeleteTarget] = useState<AiConversationSummary | null>(null);
  const [deleting, setDeleting] = useState(false);
  const messagesRef = useRef<HTMLDivElement | null>(null);
  const textareaRef = useRef<HTMLTextAreaElement | null>(null);
  const shouldStickToBottomRef = useRef(true);

  useEffect(() => {
    if (variant === "page" && !isPending && !isAuthenticated) router.replace("/login?next=/chat");
  }, [variant, isPending, isAuthenticated, router]);

  async function refreshList(selectId?: string | null) {
    setLoadingList(true);
    try { const list = await listAiConversations(); setConversations(list); if (selectId) setActiveId(selectId); }
    catch (e: unknown) { setError(e instanceof ApiError ? e.message : "Failed to load conversations."); }
    finally { setLoadingList(false); }
  }

  async function openConversation(id: string) {
    setActiveId(id); setError(null); setLoadingMessages(true); setMobileSidebar(false); shouldStickToBottomRef.current = true;
    try { const data = await getAiConversation(id); setMessages(data.messages ?? []); setTitle(data.title || "Conversation"); }
    catch (e: unknown) { setError(e instanceof ApiError ? e.message : "Failed to load conversation."); setMessages([]); }
    finally { setLoadingMessages(false); }
  }

  useEffect(() => {
    if (!isAuthenticated) return;
    let cancelled = false;
    (async () => {
      setLoadingList(true);
      try { const list = await listAiConversations(); if (!cancelled) setConversations(list); }
      catch (e: unknown) { if (!cancelled) setError(e instanceof ApiError ? e.message : "Failed to load conversations."); }
      finally { if (!cancelled) setLoadingList(false); }
    })();
    return () => { cancelled = true; };
  }, [isAuthenticated]);

  useEffect(() => {
    const el = messagesRef.current;
    if (!el || !shouldStickToBottomRef.current) return;
    // Scroll only the chat messages container (never the document/page).
    el.scrollTo({ top: el.scrollHeight, behavior: sending ? "smooth" : "auto" });
  }, [messages, sending]);

  async function sendMessage(textRaw?: string) {
    const text = (textRaw ?? input).trim();
    if (!text || sending) return;
    if (text.length > 4000) { setError("Message is too long (max 4000 characters)."); return; }
    setError(null); setSending(true); setLastFailedMessage(null);
    shouldStickToBottomRef.current = true;
    const optimistic: AiChatMessage = { role: "user", content: text, createdAt: new Date().toISOString() };
    setMessages((m) => [...m, optimistic]);
    setInput("");
    if (textareaRef.current) textareaRef.current.style.height = "auto";
    try {
      const res = await aiChat(text, activeId ?? undefined);
      setActiveId(res.conversation.id);
      setTitle(res.conversation.title);
      setMessages((m) => [...m, { role: "assistant", content: res.message.content, createdAt: new Date().toISOString() }]);
      await refreshList(res.conversation.id);
    } catch (e: unknown) {
      const msg = e instanceof ApiError ? e.message : "AI request failed. Please try again.";
      setError(msg);
      setLastFailedMessage(text);
    } finally { setSending(false); }
  }

  function requestDeleteConversation(convo: AiConversationSummary) {
    setDeleteTarget(convo);
  }

  async function confirmDeleteConversation() {
    if (!deleteTarget || deleting) return;
    setDeleting(true);
    try {
      await deleteAiConversation(deleteTarget.id);
      if (activeId === deleteTarget.id) { setActiveId(null); setMessages([]); setTitle("New Chat"); }
      setDeleteTarget(null);
      await refreshList();
      toast.success("Conversation deleted.");
    } catch (e: unknown) {
      toast.error(e instanceof ApiError ? e.message : "Failed to delete conversation.");
    } finally {
      setDeleting(false);
    }
  }

  async function onRename() {
    if (!activeId) return;
    const next = window.prompt("Rename conversation", title);
    if (!next || !next.trim()) return;
    try { const updated = await renameAiConversation(activeId, next.trim()); setTitle(updated.title); await refreshList(activeId); }
    catch (e: unknown) { toast.error(e instanceof ApiError ? e.message : "Failed to rename conversation."); }
  }

  function newChat() { setActiveId(null); setMessages([]); setTitle("New Chat"); setError(null); setInput(""); setLastFailedMessage(null); setMobileSidebar(false); }

  const filtered = useMemo(() => {
    const q = search.trim().toLowerCase();
    if (!q) return conversations;
    return conversations.filter((c) => (c.title || "").toLowerCase().includes(q));
  }, [conversations, search]);

  const canSend = input.trim().length > 0 && !sending;

  if (isPending) {
    return <div className={variant === "panel" ? "p-6" : "container-shell py-8"}><Skeleton className="h-8 w-56" /><Skeleton className="mt-3 h-[40vh] w-full" /></div>;
  }
  if (!isAuthenticated || !user) {
    if (variant === "page") return null;
    return (
      <div className="flex h-full min-h-[280px] flex-col items-center justify-center gap-4 p-6 text-center">
        <div className="flex h-14 w-14 items-center justify-center rounded-2xl bg-brand-soft text-brand"><Bot className="h-7 w-7" /></div>
        <div>
          <h2 className="text-lg font-semibold text-foreground">Sign in to use AI Assistant</h2>
          <p className="mt-2 max-w-sm text-sm leading-6 text-muted">Log in to chat with PixelMart AI, get product recommendations, and access your conversation history.</p>
        </div>
        <div className="flex flex-wrap items-center justify-center gap-3">
          <Button asChild><Link href="/login?next=/chat">Sign in</Link></Button>
          {onClose ? <Button variant="outline" onClick={onClose}>Close</Button> : null}
        </div>
      </div>
    );
  }

  const sidebar = (
    <div className="flex h-full flex-col">
      <div className="border-b border-border p-3">
        <div className="flex items-center justify-between gap-2">
          <div className="flex items-center gap-2.5">
            <div className="flex h-9 w-9 items-center justify-center rounded-xl bg-brand text-white shadow-sm"><Sparkles className="h-4 w-4" /></div>
            <div className="leading-tight">
              <p className="text-sm font-semibold text-foreground">PixelMart AI</p>
              <p className="text-[11px] text-muted-2">Smart assistant</p>
            </div>
          </div>
          <button type="button" className={"rounded-md p-2 text-muted hover:bg-surface-muted hover:text-foreground " + (variant === "panel" ? "" : "lg:hidden")} onClick={() => setMobileSidebar(false)} aria-label="Close sidebar"><X className="h-4 w-4" /></button>
        </div>
        <Button className="mt-3 h-9 w-full justify-center" onClick={newChat}><Plus className="mr-2 h-4 w-4" />New chat</Button>
      </div>

      <div className="p-2.5">
        <div className="relative">
          <Search className="pointer-events-none absolute left-3 top-1/2 h-4 w-4 -translate-y-1/2 text-muted-2" />
          <input value={search} onChange={(e) => setSearch(e.target.value)} placeholder="Search conversations" className="h-9 w-full rounded-md border border-input bg-surface px-9 py-2 text-sm text-foreground outline-none focus:ring-2 focus:ring-brand/30" />
        </div>
      </div>

      <div className="flex-1 overflow-y-auto px-2.5 pb-2.5">
        <p className="px-2 pb-1.5 text-[10px] font-semibold uppercase tracking-wider text-muted-2">Recent</p>
        {loadingList ? <Skeleton className="h-16 w-full" /> : null}
        {!loadingList && filtered.length === 0 ? <div className="rounded-md border border-dashed border-border px-3 py-4 text-center text-xs text-muted">No conversations found.</div> : null}
        <div className="space-y-1">
          {filtered.map((c) => (
            <div key={c.id} className={"group rounded-lg border px-2.5 py-2 transition-colors " + (activeId === c.id ? "border-brand/40 bg-brand-soft/40" : "border-transparent hover:border-border hover:bg-surface-muted/70")}>
              <button type="button" className="w-full text-left" onClick={() => void openConversation(c.id)}>
                <p className="line-clamp-1 text-sm font-medium text-foreground">{c.title || "New Chat"}</p>
                <p className="mt-0.5 text-[11px] text-muted-2">{fmtTime(c.lastMessageAt ?? c.updatedAt)}</p>
              </button>
              <div className="mt-1.5 flex items-center gap-2 opacity-100 lg:opacity-0 lg:group-hover:opacity-100 transition-opacity">
                <button type="button" className="text-[11px] text-muted hover:text-foreground" onClick={() => { setActiveId(c.id); setTitle(c.title); void openConversation(c.id); setTimeout(() => { void onRename(); }, 0); }}>Rename</button>
                <button type="button" className="inline-flex items-center gap-1 text-[11px] text-danger hover:underline" onClick={() => requestDeleteConversation(c)}><Trash2 className="h-3 w-3" />Delete</button>
              </div>
            </div>
          ))}
        </div>
      </div>

      <div className="space-y-2 border-t border-border p-2.5">
        <div className="rounded-md bg-surface-muted/60 px-3 py-2 text-xs text-muted-2">
          <p className="font-medium text-muted">{user.name}</p>
          <p className="truncate">{user.email}</p>
        </div>
      </div>
    </div>
  );

  const isPanel = variant === "panel";

  return (
    <div className={isPanel ? "relative h-full" : "h-full"}>
      <div className={isPanel ? "flex h-full min-h-0 flex-col overflow-hidden bg-surface text-foreground" : "bg-background text-foreground"}>
        <div className={isPanel ? "flex h-full min-h-0 flex-col overflow-hidden" : "container-shell py-1.5 sm:py-2"}>
          <div className={isPanel ? "flex flex-wrap items-center justify-between gap-2 border-b border-border px-3 py-2" : "mb-1.5 flex items-center justify-between gap-2"}>
            <div className={isPanel ? "flex min-w-0 flex-1 items-center gap-2" : "flex min-w-0 items-center gap-2"}>
              {!isPanel ? (
                <>
                  <button type="button" className="inline-flex h-9 w-9 shrink-0 items-center justify-center rounded-md border border-border bg-surface text-muted hover:text-foreground lg:hidden" onClick={() => setMobileSidebar(true)} aria-label="Open conversations"><Menu className="h-4 w-4" /></button>
                  <button type="button" className="hidden h-9 w-9 shrink-0 items-center justify-center rounded-md border border-border bg-surface text-muted hover:text-foreground lg:inline-flex" onClick={() => setSidebarOpen((v) => !v)} aria-label={sidebarOpen ? "Collapse sidebar" : "Expand sidebar"}>
                    {sidebarOpen ? <PanelLeftClose className="h-4 w-4" /> : <PanelLeftOpen className="h-4 w-4" />}
                  </button>
                </>
              ) : null}
              <div className="flex h-8 w-8 shrink-0 items-center justify-center rounded-lg bg-brand text-white shadow-sm">
                <Sparkles className="h-4 w-4" aria-hidden="true" />
              </div>
              <div className="min-w-0">
                {isPanel ? (
                  <>
                    <p className="truncate text-sm font-semibold tracking-tight text-foreground">PixelMart AI Assistant</p>
                    <p className="truncate text-[11px] text-muted-2">Your Smart Shopping Assistant</p>
                  </>
                ) : (
                  <>
                    <p className="text-[11px] font-semibold uppercase tracking-[0.16em] text-brand">PixelMart AI</p>
                    <h1 className="truncate text-sm font-semibold tracking-tight text-foreground sm:text-base">PixelMart AI Assistant</h1>
                  </>
                )}
              </div>
            </div>
            <div className={isPanel ? "flex w-full items-center justify-end gap-1.5 md:w-auto" : "flex items-center gap-2"}>
              {!isPanel ? (
                <div className="hidden items-center gap-2 sm:flex">
                  {activeId ? <Button variant="outline" size="sm" onClick={() => void onRename()}><Pencil className="mr-2 h-4 w-4" />Rename</Button> : null}
                  <Button variant="outline" size="sm" onClick={newChat}><MessageSquarePlus className="mr-2 h-4 w-4" />New chat</Button>
                </div>
              ) : null}
              {isPanel ? (
                <>
                  <button type="button" onClick={() => setMobileSidebar(true)} className="inline-flex h-10 w-10 shrink-0 items-center justify-center rounded-lg border border-border bg-surface text-muted transition-colors hover:bg-surface-muted hover:text-foreground focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-brand/30 md:h-9 md:w-9" aria-label="Conversation history" aria-haspopup="dialog"><Menu className="h-4 w-4" aria-hidden="true" /></button>
                  <button type="button" onClick={newChat} className="inline-flex h-10 w-10 shrink-0 items-center justify-center rounded-lg border border-border bg-surface text-muted transition-colors hover:bg-surface-muted hover:text-foreground focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-brand/30 md:h-9 md:w-9" aria-label="Start a new chat"><MessageSquarePlus className="h-4 w-4" aria-hidden="true" /></button>
                  <Link href="/chat" target="_blank" rel="noreferrer noopener" className="inline-flex h-10 w-10 shrink-0 items-center justify-center rounded-lg border border-border bg-surface text-muted transition-colors hover:bg-surface-muted hover:text-foreground focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-brand/30 md:h-9 md:w-9" aria-label="Open AI chat in a new tab"><ExternalLink className="h-4 w-4" aria-hidden="true" /></Link>
                </>
              ) : null}
              {onClose ? <button type="button" onClick={onClose} className="inline-flex h-10 w-10 shrink-0 items-center justify-center rounded-lg border border-border bg-surface text-muted transition-colors hover:bg-surface-muted hover:text-foreground focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-brand/30 md:h-9 md:w-9" aria-label="Close AI chat"><X className="h-4 w-4" /></button> : null}
            </div>
          </div>

          {error ? (
            <Alert variant="destructive" className={isPanel ? "mx-3 mt-3" : "mb-3"}>
              <AlertTitle>Something went wrong</AlertTitle>
              <AlertDescription className="flex flex-col gap-2 sm:flex-row sm:items-center sm:justify-between">
                <span>{error}</span>
                {lastFailedMessage ? <Button variant="outline" size="sm" onClick={() => { setInput(lastFailedMessage); void sendMessage(lastFailedMessage); }}>Retry</Button> : null}
              </AlertDescription>
            </Alert>
          ) : null}

          <div className={isPanel ? "relative flex min-h-0 flex-1 flex-col" : "relative grid gap-2.5 lg:grid-cols-[270px_minmax(0,1fr)] lg:h-[calc(100dvh-8.25rem)] lg:min-h-[520px]"}>
            {!isPanel && mobileSidebar ? (
              <div className="fixed inset-0 z-50 lg:hidden">
                <div className="absolute inset-0 bg-black/40" onClick={() => setMobileSidebar(false)} />
                <div className="absolute left-0 top-0 h-full w-[86%] max-w-[320px] border-r border-border bg-surface shadow-xl">{sidebar}</div>
              </div>
            ) : null}

            {!isPanel ? (
              <aside className={(sidebarOpen ? "hidden lg:block" : "hidden") + " min-h-0 overflow-hidden rounded-xl border border-border bg-surface shadow-sm"}>
                {sidebar}
              </aside>
            ) : null}

            <main className={isPanel ? "flex h-full min-h-0 min-w-0 flex-1 flex-col overflow-hidden bg-surface" : "flex min-h-0 min-w-0 flex-col overflow-hidden rounded-2xl border border-border bg-surface shadow-sm h-[calc(100dvh-9.75rem)] min-h-[400px] lg:h-auto lg:min-h-0"}>
              {!isPanel ? (
                <div className="flex items-center justify-between gap-2 border-b border-border bg-surface/90 px-3 py-2">
                  <div className="min-w-0">
                    <p className="truncate text-sm font-semibold text-foreground">{title}</p>
                    <p className="truncate text-[11px] text-muted-2">Coding, writing, learning, and PixelMart help.</p>
                  </div>
                  <Button variant="ghost" size="sm" onClick={() => { const last = [...messages].reverse().find((m) => m.role === "assistant"); if (!last) return; void navigator.clipboard.writeText(last.content); toast.success("Last answer copied."); }}>Copy answer</Button>
                </div>
              ) : null}

              <div ref={messagesRef} onScroll={(e) => { const el = e.currentTarget; const distance = el.scrollHeight - el.scrollTop - el.clientHeight; shouldStickToBottomRef.current = distance < 80; }} className="min-h-0 flex-1 overflow-y-auto overscroll-contain px-3 py-3 sm:px-5 sm:py-4">
                {loadingMessages ? <div className="space-y-3"><Skeleton className="h-14 w-3/4" /><Skeleton className="ml-auto h-14 w-2/3" /><Skeleton className="h-14 w-4/5" /></div> : null}

                {!loadingMessages && messages.length === 0 ? (
                  <div className="mx-auto flex h-full max-w-2xl flex-col justify-start py-2 sm:py-3">
                    <div className="flex flex-col items-center">
                      <div className="flex h-9 w-9 items-center justify-center rounded-xl bg-brand-soft text-brand ring-1 ring-brand/10"><Bot className="h-4 w-4" /></div>
                      <p className="mt-2 text-[11px] font-semibold uppercase tracking-wide text-brand">PixelMart AI Assistant</p>
                      <h2 className="mt-1 text-center text-lg font-semibold tracking-tight text-foreground sm:text-xl">How can I help you today?</h2>
                      <p className="mt-1 max-w-md text-center text-[13px] leading-5 text-muted">Ask about code, writing, learning, or PixelMart products.</p>
                    </div>
                    <div className={"mt-2.5 grid w-full gap-2 " + (isPanel ? "grid-cols-2" : "sm:grid-cols-2")}>
                      {SUGGESTIONS.map((s) => (
                        isPanel ? (
                          <button key={s.title} type="button" onClick={() => { setInput(s.prompt); textareaRef.current?.focus(); }} className="flex min-w-0 items-center gap-2 rounded-lg border border-border bg-background px-2.5 py-2 text-left transition-colors hover:border-brand/30 hover:bg-surface-muted/50">
                            <Sparkles className="h-3.5 w-3.5 shrink-0 text-brand" />
                            <span className="truncate text-[11px] font-medium text-foreground">{s.title}</span>
                          </button>
                        ) : (
                          <button key={s.title} type="button" onClick={() => { setInput(s.prompt); textareaRef.current?.focus(); }} className="group rounded-lg border border-border bg-background px-3 py-2 text-left transition-all hover:border-brand/30 hover:bg-surface-muted/50">
                            <div className="flex items-start justify-between gap-2">
                              <div>
                                <p className="text-sm font-semibold text-foreground">{s.title}</p>
                                <p className="mt-0.5 text-xs leading-5 text-muted">{s.desc}</p>
                              </div>
                              <span className="rounded-md bg-brand-soft p-1.5 text-brand"><Sparkles className="h-3.5 w-3.5" /></span>
                            </div>
                            <p className="mt-1 line-clamp-1 text-[11px] text-muted-2">{s.prompt}</p>
                          </button>
                        )
                      ))}
                    </div>
                    <div className={isPanel ? "mt-3 hidden" : "mt-3"}>
                      <div className="rounded-2xl border border-input bg-background shadow-xs focus-within:border-brand/40 focus-within:ring-2 focus-within:ring-brand/10">
                        <textarea
                          ref={textareaRef}
                          value={input}
                          onChange={(e) => { setInput(e.target.value); e.target.style.height = "auto"; e.target.style.height = Math.min(e.target.scrollHeight, 140) + "px"; }}
                          onKeyDown={(e) => { if (e.key === "Enter" && !e.shiftKey && !e.nativeEvent.isComposing) { e.preventDefault(); void sendMessage(); } }}
                          placeholder="Ask anything..."
                          className="max-h-[140px] min-h-[44px] w-full resize-none rounded-xl bg-transparent px-3 py-2 text-sm text-foreground outline-none placeholder:text-muted-2"
                          maxLength={4000}
                          disabled={sending}
                          rows={1}
                        />
                        <div className="flex items-center justify-between gap-2 border-t border-border/70 px-2.5 py-1">
                          <p className="min-w-0 truncate text-[11px] text-muted-2">Enter to send · Shift+Enter for new line</p>
                          <Button size="sm" onClick={() => void sendMessage()} disabled={!canSend} className="h-9 rounded-xl px-3">
                            {sending ? <Loader2 className="mr-1.5 h-3.5 w-3.5 animate-spin" /> : <Send className="mr-1.5 h-3.5 w-3.5" />}Send
                          </Button>
                        </div>
                      </div>
                      <p className="mt-1 text-center text-[11px] text-muted-2">AI can make mistakes. Verify important information.</p>
                    </div>
                  </div>
                ) : null}

                <div className="mx-auto max-w-3xl space-y-3">
                  {messages.map((m, i) => (
                    <div key={`${i}-${m.createdAt ?? ""}`} className={"flex gap-2.5 " + (m.role === "user" ? "justify-end" : "justify-start")}>
                      {m.role === "assistant" ? <div className="mt-1 flex h-7 w-7 shrink-0 items-center justify-center rounded-full bg-brand-soft text-brand ring-1 ring-brand/10"><Bot className="h-3.5 w-3.5" /></div> : null}
                      <div className={"max-w-[88%] sm:max-w-[80%] " + (m.role === "user" ? "order-1" : "")}>
                        <div className={(m.role === "user" ? "rounded-2xl rounded-br-md bg-brand px-3.5 py-2.5 text-white shadow-sm sm:px-4 sm:py-3" : "rounded-2xl rounded-bl-md border border-border bg-surface-muted/50 px-3.5 py-3 shadow-xs sm:px-4")}>
                          {m.role === "assistant" ? <MarkdownContent content={m.content} /> : <div className="whitespace-pre-wrap break-words text-sm leading-6">{m.content}</div>}
                        </div>
                        <div className={"mt-1 flex items-center gap-2 px-1 text-[10px] text-muted-2 " + (m.role === "user" ? "justify-end" : "justify-start")}>
                          <span>{m.role === "user" ? "You" : "PixelMart AI"}</span>
                          {m.role === "assistant" && m.content ? (
                            <button type="button" onClick={() => { void navigator.clipboard.writeText(m.content); toast.success("Answer copied."); }} className="inline-flex items-center gap-0.5 rounded px-1 py-0.5 transition-colors hover:bg-surface-muted hover:text-foreground" aria-label="Copy answer">
                              <Copy className="h-3 w-3" aria-hidden="true" /> Copy
                            </button>
                          ) : null}
                        </div>
                      </div>
                      {m.role === "user" ? <div className="mt-1 flex h-7 w-7 shrink-0 items-center justify-center rounded-full bg-surface-muted text-muted ring-1 ring-border"><User className="h-3.5 w-3.5" /></div> : null}
                    </div>
                  ))}

                  {sending ? (
                    <div className="flex justify-start gap-2.5">
                      <div className="mt-1 flex h-7 w-7 shrink-0 items-center justify-center rounded-full bg-brand-soft text-brand ring-1 ring-brand/10"><Bot className="h-3.5 w-3.5" /></div>
                      <div className="rounded-2xl rounded-bl-md border border-border bg-surface-muted/50 px-4 py-2.5 shadow-xs">
                        <div className="flex items-center gap-1.5" aria-label="AI is thinking">
                          <span className="h-2 w-2 animate-bounce rounded-full bg-brand/70 [animation-delay:-0.2s]" />
                          <span className="h-2 w-2 animate-bounce rounded-full bg-brand/70 [animation-delay:-0.1s]" />
                          <span className="h-2 w-2 animate-bounce rounded-full bg-brand/70" />
                          <span className="ml-2 text-xs text-muted-2">Thinking...</span>
                        </div>
                      </div>
                    </div>
                  ) : null}

                </div>
              </div>

              {isPanel || messages.length > 0 ? (
              <div className="border-t border-border bg-surface/95 px-3 py-2 sm:px-4">
                <div className="mx-auto max-w-3xl">
                  <div className="rounded-2xl border border-input bg-background shadow-xs focus-within:border-brand/40 focus-within:ring-2 focus-within:ring-brand/10">
                    <textarea
                      ref={textareaRef}
                      value={input}
                      onChange={(e) => { setInput(e.target.value); e.target.style.height = "auto"; e.target.style.height = Math.min(e.target.scrollHeight, 140) + "px"; }}
                      onKeyDown={(e) => { if (e.key === "Enter" && !e.shiftKey && !e.nativeEvent.isComposing) { e.preventDefault(); void sendMessage(); } }}
                      placeholder="Ask anything..."
                      className="max-h-[140px] min-h-[44px] w-full resize-none rounded-xl bg-transparent px-3 py-2 text-sm text-foreground outline-none placeholder:text-muted-2"
                      maxLength={4000}
                      disabled={sending}
                      rows={1}
                    />
                    <div className="flex items-center justify-between gap-2 border-t border-border/70 px-2.5 py-1">
                      <p className="min-w-0 truncate text-[11px] text-muted-2">Enter to send · Shift+Enter for new line</p>
                      <Button size="sm" onClick={() => void sendMessage()} disabled={!canSend} className="h-9 rounded-xl px-3">
                        {sending ? <Loader2 className="mr-1.5 h-3.5 w-3.5 animate-spin" /> : <Send className="mr-1.5 h-3.5 w-3.5" />}Send
                      </Button>
                    </div>
                  </div>
                  <p className="mt-1 text-center text-[11px] text-muted-2">AI can make mistakes. Verify important information.</p>
                </div>
              </div>
              ) : null}
            </main>
          </div>
        </div>
      </div>

      {isPanel && mobileSidebar ? (
        <div className="absolute inset-0 z-30">
          <div className="absolute inset-0 bg-black/40" onClick={() => setMobileSidebar(false)} />
          <div className="absolute left-0 top-0 h-full w-[86%] max-w-[320px] border-r border-border bg-surface shadow-xl">{sidebar}</div>
        </div>
      ) : null}

      {deleteTarget ? (
        <div className="fixed inset-0 z-[60] flex items-center justify-center px-4" role="dialog" aria-modal="true" aria-labelledby="delete-conversation-title">
          <div className="absolute inset-0 bg-black/45" onClick={() => { if (!deleting) setDeleteTarget(null); }} />
          <div className="relative w-full max-w-md rounded-2xl border border-border bg-surface p-5 shadow-xl">
            <h2 id="delete-conversation-title" className="text-lg font-semibold tracking-tight text-foreground">Delete conversation?</h2>
            <p className="mt-2 text-sm leading-6 text-muted">This action cannot be undone. This conversation will be permanently deleted.</p>
            <div className="mt-5 flex items-center justify-end gap-2">
              <Button variant="outline" onClick={() => setDeleteTarget(null)} disabled={deleting}>Cancel</Button>
              <Button variant="destructive" onClick={() => void confirmDeleteConversation()} disabled={deleting}>
                {deleting ? <Loader2 className="mr-2 h-4 w-4 animate-spin" /> : null}
                Delete
              </Button>
            </div>
          </div>
        </div>
      ) : null}
    </div>
  );
}


















