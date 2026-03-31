"use client";

import type { NewsEvidence } from "@/lib/types";

interface NewsCardProps {
  news: NewsEvidence;
  index: number;
}

function highlightKeywords(text: string, keywords: string[]) {
  if (!keywords.length) return <>{text}</>;
  const pattern = new RegExp(`(${keywords.map(k => k.replace(/[.*+?^${}()|[\]\\]/g, "\\$&")).join("|")})`, "gi");
  const parts = text.split(pattern);
  return (
    <>
      {parts.map((part, i) =>
        keywords.some(k => k.toLowerCase() === part.toLowerCase()) ? (
          <mark key={i} className="bg-yellow-200 text-yellow-900 rounded px-0.5">
            {part}
          </mark>
        ) : (
          <span key={i}>{part}</span>
        )
      )}
    </>
  );
}

export function NewsCard({ news, index }: NewsCardProps) {
  return (
    <div className="rounded-lg border border-gray-200 bg-white p-4">
      <div className="flex items-start justify-between gap-3">
        <div className="min-w-0">
          <div className="flex items-center gap-2 mb-1">
            <span className="text-xs text-gray-400 font-mono">#{index + 1}</span>
            <span className="text-xs font-medium text-gray-500">{news.media}</span>
            <span className="text-xs text-gray-400">{news.date}</span>
          </div>
          <a
            href={news.url}
            target="_blank"
            rel="noopener noreferrer"
            className="text-sm font-semibold text-blue-700 hover:underline leading-snug"
          >
            {highlightKeywords(news.title, news.key_keywords_matched)}
          </a>
          {news.summary_excerpt && (
            <p className="mt-1.5 text-xs text-gray-600 leading-relaxed">
              {highlightKeywords(news.summary_excerpt, news.key_keywords_matched)}
            </p>
          )}
        </div>
        <div className="shrink-0 text-center">
          <p className="text-xl font-bold text-orange-500">{news.relevance_score}</p>
          <p className="text-xs text-gray-400">relevance</p>
        </div>
      </div>

      {news.key_keywords_matched.length > 0 && (
        <div className="mt-2 flex flex-wrap gap-1">
          {news.key_keywords_matched.map((kw) => (
            <span
              key={kw}
              className="rounded-full bg-yellow-100 px-2 py-0.5 text-xs font-medium text-yellow-800"
            >
              {kw}
            </span>
          ))}
        </div>
      )}
    </div>
  );
}
