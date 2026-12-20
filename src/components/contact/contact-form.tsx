"use client";

import { useState } from "react";
import { Alert, AlertDescription, AlertTitle } from "@/components/ui/alert";
import { Button } from "@/components/ui/button";
import { Card, CardContent, CardDescription, CardHeader, CardTitle } from "@/components/ui/card";
import { Input } from "@/components/ui/input";
import { Label } from "@/components/ui/label";

type FormState = { name: string; email: string; subject: string; message: string };
type FormErrors = Partial<Record<keyof FormState, string>>;

const initial: FormState = { name: "", email: "", subject: "", message: "" };

function validate(values: FormState): FormErrors {
  const errors: FormErrors = {};
  const name = values.name.trim();
  const email = values.email.trim();
  const subject = values.subject.trim();
  const message = values.message.trim();

  if (!name) errors.name = "Name is required.";
  else if (name.length < 2) errors.name = "Name must be at least 2 characters.";
  else if (name.length > 80) errors.name = "Name cannot exceed 80 characters.";

  if (!email) errors.email = "Email is required.";
  else if (!/^[^\s@]+@[^\s@]+\.[^\s@]+$/.test(email)) errors.email = "Please enter a valid email address.";

  if (!subject) errors.subject = "Subject is required.";
  else if (subject.length < 3) errors.subject = "Subject must be at least 3 characters.";
  else if (subject.length > 120) errors.subject = "Subject cannot exceed 120 characters.";

  if (!message) errors.message = "Message is required.";
  else if (message.length < 10) errors.message = "Message must be at least 10 characters.";
  else if (message.length > 2000) errors.message = "Message cannot exceed 2000 characters.";

  return errors;
}

export function ContactForm() {
  const [values, setValues] = useState<FormState>(initial);
  const [errors, setErrors] = useState<FormErrors>({});
  const [status, setStatus] = useState<"idle" | "submitting" | "unavailable">("idle");

  function onChange<K extends keyof FormState>(key: K, value: string) {
    setValues((prev) => ({ ...prev, [key]: value }));
    if (errors[key]) setErrors((prev) => ({ ...prev, [key]: undefined }));
    if (status === "unavailable") setStatus("idle");
  }

  async function onSubmit(e: React.FormEvent<HTMLFormElement>) {
    e.preventDefault();
    const nextErrors = validate(values);
    setErrors(nextErrors);
    if (Object.keys(nextErrors).length > 0) return;

    // No contact/support API endpoint exists in the current PixelMart backend.
    // Do not fake a successful submission.
    setStatus("submitting");
    await new Promise((resolve) => setTimeout(resolve, 250));
    setStatus("unavailable");
  }

  return (
    <Card className="border-border/80 shadow-sm">
      <CardHeader>
        <CardTitle>Send a message</CardTitle>
        <CardDescription>
          Fill out the form below. Fields marked with * are required.
        </CardDescription>
      </CardHeader>
      <CardContent>
        <form className="space-y-5" onSubmit={onSubmit} noValidate>
          <div className="grid gap-5 sm:grid-cols-2">
            <div className="space-y-2">
              <Label htmlFor="contact-name">Name *</Label>
              <Input
                id="contact-name"
                name="name"
                autoComplete="name"
                value={values.name}
                onChange={(e) => onChange("name", e.target.value)}
                aria-invalid={!!errors.name}
                aria-describedby={errors.name ? "contact-name-error" : undefined}
                maxLength={80}
                required
              />
              {errors.name ? <p id="contact-name-error" className="text-sm text-danger" role="status">{errors.name}</p> : null}
            </div>
            <div className="space-y-2">
              <Label htmlFor="contact-email">Email *</Label>
              <Input
                id="contact-email"
                name="email"
                type="email"
                autoComplete="email"
                value={values.email}
                onChange={(e) => onChange("email", e.target.value)}
                aria-invalid={!!errors.email}
                aria-describedby={errors.email ? "contact-email-error" : undefined}
                maxLength={254}
                required
              />
              {errors.email ? <p id="contact-email-error" className="text-sm text-danger" role="status">{errors.email}</p> : null}
            </div>
          </div>

          <div className="space-y-2">
            <Label htmlFor="contact-subject">Subject *</Label>
            <Input
              id="contact-subject"
              name="subject"
              value={values.subject}
              onChange={(e) => onChange("subject", e.target.value)}
              aria-invalid={!!errors.subject}
              aria-describedby={errors.subject ? "contact-subject-error" : undefined}
              maxLength={120}
              required
            />
            {errors.subject ? <p id="contact-subject-error" className="text-sm text-danger" role="status">{errors.subject}</p> : null}
          </div>

          <div className="space-y-2">
            <Label htmlFor="contact-message">Message *</Label>
            <textarea
              id="contact-message"
              name="message"
              className="flex min-h-[160px] w-full rounded-md border border-input-border bg-surface px-3 py-2 text-sm text-foreground shadow-xs placeholder:text-muted-2 focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-ring disabled:cursor-not-allowed disabled:opacity-60"
              value={values.message}
              onChange={(e) => onChange("message", e.target.value)}
              aria-invalid={!!errors.message}
              aria-describedby={errors.message ? "contact-message-error" : undefined}
              maxLength={2000}
              required
            />
            <div className="flex items-center justify-between gap-3 text-xs text-muted-2">
              <span>{errors.message ? <span id="contact-message-error" className="text-danger" role="status">{errors.message}</span> : "Please include enough detail so we can understand your request."}</span>
              <span>{values.message.trim().length}/2000</span>
            </div>
          </div>

          {status === "unavailable" ? (
            <Alert variant="destructive">
              <AlertTitle>Message not sent</AlertTitle>
              <AlertDescription>
                This project does not currently have a configured contact/support API endpoint, so your message could not be delivered. No message was sent or stored.
              </AlertDescription>
            </Alert>
          ) : null}

          <div className="flex flex-col gap-3 sm:flex-row sm:items-center">
            <Button type="submit" disabled={status === "submitting"}>
              {status === "submitting" ? "Checking..." : "Send message"}
            </Button>
            <p className="text-xs text-muted-2">Form validation runs in your browser. Submission is unavailable until a backend contact endpoint is implemented.</p>
          </div>
        </form>
      </CardContent>
    </Card>
  );
}
