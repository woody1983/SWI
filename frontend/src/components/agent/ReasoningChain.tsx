"use client";

import { useState } from "react";

interface ReasoningChainProps {
  text: string;
}

export function ReasoningChain({ text }: ReasoningChainProps) {
  const [open, setOpen] = useState(false);

  return (
    <div className="rounded-xl border border-gray-200 bg-gray-50">
      <button
        onClick={() => setOpen(!open)}
        className="flex w-full items-center justify-between px-5 py-3 text-left"
      >
        <span className="text-sm font-semibold text-gray-700">Reasoning Chain</span>
        <span className="text-gray-400 text-lg">{open ? "▲" : "▼"}</span>
      </button>
      {open && (
        <div className="border-t border-gray-200 px-5 py-4">
          <p className="whitespace-pre-wrap text-xs text-gray-600 leading-relaxed font-mono">
            {text}
          </p>
        </div>
      )}
    </div>
  );
}
