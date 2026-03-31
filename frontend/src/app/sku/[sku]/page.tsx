"use client";

import { useEffect, useState, useCallback } from "react";
import { useParams } from "next/navigation";
import { api } from "@/lib/api";
import type { AgentResult } from "@/lib/types";
import { SwiScore } from "@/components/agent/SwiScore";
import { NewsCard } from "@/components/agent/NewsCard";
import { ReasoningChain } from "@/components/agent/ReasoningChain";

type Phase = "idle" | "triggering" | "polling" | "done" | "error" | "no_signal";

export default function SkuDetailPage() {
  const params = useParams();
  const sku = params.sku as string;

  const [phase, setPhase] = useState<Phase>("idle");
  const [result, setResult] = useState<AgentResult | null>(null);
  const [errorMsg, setErrorMsg] = useState("");

  const fetchExisting = useCallback(async () => {
    try {
      const r = await api.getAgentResult(sku);
      setResult(r);
      if (r.status === "done") setPhase("done");
      else if (r.status === "error") { setPhase("error"); setErrorMsg(r.error_message ?? ""); }
      else setPhase("polling");
    } catch {
      setPhase("idle");
    }
  }, [sku]);

  // On mount: check for existing result
  useEffect(() => {
    fetchExisting();
  }, [fetchExisting]);

  // Polling loop
  useEffect(() => {
    if (phase !== "polling") return;
    const id = setInterval(async () => {
      try {
        const r = await api.getAgentResult(sku);
        setResult(r);
        if (r.status === "done") { setPhase("done"); clearInterval(id); }
        else if (r.status === "error") { setPhase("error"); setErrorMsg(r.error_message ?? ""); clearInterval(id); }
      } catch {
        clearInterval(id);
      }
    }, 3000);
    return () => clearInterval(id);
  }, [phase, sku]);

  const handleAnalyze = async () => {
    setPhase("triggering");
    setErrorMsg("");
    try {
      await api.triggerAnalysis(sku);
      setPhase("polling");
    } catch (e) {
      setPhase("error");
      setErrorMsg(e instanceof Error ? e.message : "Failed to start analysis");
    }
  };

  return (
    <main className="mx-auto max-w-3xl px-4 py-8 space-y-6">
      {/* Header */}
      <div className="flex items-center justify-between">
        <div>
          <a href="/" className="text-sm text-gray-400 hover:text-gray-600">← Dashboard</a>
          <h1 className="mt-1 text-2xl font-bold text-gray-900 font-mono">{sku}</h1>
          <p className="text-sm text-gray-500">AI Wave Analysis</p>
        </div>
        {(phase === "idle" || phase === "done" || phase === "error") && (
          <button
            onClick={handleAnalyze}
            className="rounded-lg bg-orange-500 px-4 py-2 text-sm font-semibold text-white hover:bg-orange-600"
          >
            {phase === "done" ? "Re-analyze" : "Analyze"}
          </button>
        )}
      </div>

      {/* States */}
      {(phase === "idle") && (
        <div className="rounded-xl border border-gray-200 bg-gray-50 p-10 text-center">
          <p className="text-4xl mb-3">🔍</p>
          <p className="text-gray-600 font-medium">No analysis yet.</p>
          <p className="text-sm text-gray-400 mt-1">Click "Analyze" to run the Gemini AI agent.</p>
        </div>
      )}

      {(phase === "triggering" || phase === "polling") && (
        <div className="rounded-xl border border-orange-200 bg-orange-50 p-10 text-center">
          <div className="mx-auto mb-4 h-10 w-10 animate-spin rounded-full border-4 border-orange-300 border-t-orange-600" />
          <p className="text-orange-700 font-semibold">
            {phase === "triggering" ? "Starting agent…" : "Agent searching for news…"}
          </p>
          <p className="text-sm text-orange-500 mt-1">
            Gemini is searching local media for {result?.top_signal_state ?? sku}. This takes ~15–30s.
          </p>
        </div>
      )}

      {phase === "error" && (
        <div className="rounded-xl border border-red-200 bg-red-50 p-6">
          <p className="font-semibold text-red-700 mb-1">Analysis failed</p>
          <p className="text-sm text-red-600 font-mono">{errorMsg}</p>
        </div>
      )}

      {phase === "no_signal" && (
        <div className="rounded-xl border border-gray-200 bg-gray-50 p-6 text-center text-gray-500">
          This SKU has no active surge signal — analysis requires a qualifying Top Signal State.
        </div>
      )}

      {/* Results */}
      {phase === "done" && result && (
        <>
          {/* Signal summary */}
          {result.signal_summary && (
            <div className="rounded-lg border border-orange-200 bg-orange-50 px-5 py-3">
              <p className="text-xs text-orange-500 font-semibold uppercase tracking-wide mb-1">Signal</p>
              <p className="text-sm text-orange-800">{result.signal_summary}</p>
            </div>
          )}

          {/* SWI Score */}
          {result.swi_score != null && result.swi_breakdown && (
            <SwiScore score={result.swi_score} breakdown={result.swi_breakdown} />
          )}

          {/* Recommendation */}
          {result.recommendation && (
            <div className="rounded-xl border border-blue-200 bg-blue-50 px-5 py-4">
              <p className="text-xs font-semibold uppercase tracking-wide text-blue-500 mb-1">Recommendation</p>
              <p className="text-sm text-blue-900">{result.recommendation}</p>
              {result.wave_potential && (
                <p className="mt-2 text-xs text-blue-600 italic">{result.wave_potential}</p>
              )}
            </div>
          )}

          {/* Search queries */}
          {result.search_queries_used?.length ? (
            <div>
              <p className="text-xs font-semibold uppercase tracking-wide text-gray-500 mb-2">Search Queries Used</p>
              <div className="flex flex-wrap gap-2">
                {result.search_queries_used.map((q, i) => (
                  <span key={i} className="rounded-full border border-gray-300 bg-white px-3 py-1 text-xs text-gray-600">
                    "{q}"
                  </span>
                ))}
              </div>
            </div>
          ) : null}

          {/* News evidence */}
          {result.news_evidence?.length ? (
            <div>
              <p className="text-xs font-semibold uppercase tracking-wide text-gray-500 mb-2">
                News Evidence ({result.news_evidence.length})
              </p>
              <div className="space-y-3">
                {result.news_evidence.map((n, i) => (
                  <NewsCard key={i} news={n} index={i} />
                ))}
              </div>
            </div>
          ) : (
            <div className="rounded-lg border border-gray-200 bg-gray-50 p-4 text-sm text-gray-500 text-center">
              No news evidence found.
            </div>
          )}

          {/* Reasoning */}
          {result.reasoning_chain && <ReasoningChain text={result.reasoning_chain} />}

          {/* Meta */}
          <p className="text-xs text-gray-400 text-right">
            Analyzed at {new Date(result.updated_at).toLocaleString()}
          </p>
        </>
      )}
    </main>
  );
}
