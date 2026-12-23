"use client";

import { useRouter } from "next/navigation";
import { useState } from "react";
import { Search } from "lucide-react";
import { Button } from "@/components/ui/button";
import { Input } from "@/components/ui/input";
import { cn } from "@/lib/utils";

type HeroSearchProps = {
  className?: string;
  inputClassName?: string;
  buttonClassName?: string;
  iconClassName?: string;
};

export function HeroSearch({ className, inputClassName, buttonClassName, iconClassName }: HeroSearchProps) {
  const router = useRouter();
  const [value, setValue] = useState("");

  const onSubmit = (e: React.FormEvent<HTMLFormElement>) => {
    e.preventDefault();
    const q = value.trim();
    router.push(q ? `/products?search=${encodeURIComponent(q)}` : "/products");
  };

  return (
    <form onSubmit={onSubmit} className={cn("flex w-full max-w-xl flex-col gap-3 sm:flex-row", className)}>
      <div className="relative flex-1">
        <Search className={cn("pointer-events-none absolute left-3 top-1/2 h-4 w-4 -translate-y-1/2 text-muted-2", iconClassName)} aria-hidden="true" />
        <Input
          type="search"
          name="search"
          value={value}
          onChange={(e) => setValue(e.target.value)}
          placeholder="Search products, tags, or creators' assets..."
          className={cn("h-12 bg-surface pl-10", inputClassName)}
          aria-label="Search digital products"
        />
      </div>
      <Button type="submit" size="lg" className={cn("h-12 w-full sm:w-auto sm:px-6", buttonClassName)}>
        Search
      </Button>
    </form>
  );
}
