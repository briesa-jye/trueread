"use client";

import { useState } from "react";
import { Icon } from "./Icons";

export function CopyLink({ value }: { value: string }) {
  const [done, setDone] = useState(false);
  return (
    <div className="mt-6 flex items-center gap-2 rounded-2xl border border-line bg-surface p-2 pl-4">
      <code className="min-w-0 flex-1 truncate font-mono text-sm">{value}</code>
      <button
        type="button"
        onClick={async () => {
          try { await navigator.clipboard.writeText(value); } catch { /* the link stays selectable */ }
          setDone(true);
          setTimeout(() => setDone(false), 1800);
        }}
        className="flex items-center gap-2 rounded-xl bg-accent px-4 py-2 text-sm font-bold text-[#0d0d0e]"
      >
        <Icon name={done ? "check" : "file"} className="h-4 w-4" /> {done ? "Copied" : "Copy"}
      </button>
    </div>
  );
}
