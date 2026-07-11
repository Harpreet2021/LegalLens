import React, { useState, useRef, useEffect, useCallback } from "react";
import { RiskyClause } from "../types";
import { HelpCircle, Search, ChevronUp, ChevronDown, X } from "lucide-react";

interface InteractiveDocumentViewerProps {
  documentText: string;
  riskyClauses: RiskyClause[];
}

const LEGAL_GLOSSARY: Record<string, string> = {
  indemnity: "A contractual obligation where one party agrees to compensate the other party for damages or losses incurred.",
  indemnification: "A contractual obligation where one party agrees to compensate the other party for damages or losses incurred.",
  indemnify: "To compensate someone for damages, loss, or liability they have incurred.",
  arbitration: "A private dispute resolution process outside of courts. Often waives your right to a trial by jury.",
  severability: "If one clause is found illegal or unenforceable, the rest of the contract remains in effect.",
  liquidation: "Calculating and settling debt or damages. Liquidated damages are pre-agreed penalty amounts.",
  liability: "Legal responsibility for damages, losses, or debts.",
  jurisdiction: "The legal authority and location (state/country) where disputes must be resolved.",
  severable: "If one clause is found illegal or unenforceable, the rest of the contract remains in effect.",
  warranty: "A formal assurance or promise that certain facts or conditions are true and will be maintained.",
  warranties: "Formal assurances or promises that certain facts or conditions are true and will be maintained.",
  "force majeure": "A clause that frees both parties from obligation when an extraordinary event (like natural disaster or war) prevents performance.",
  termination: "The ending or cancellation of the contract, either by agreement or due to a breach.",
  confidential: "Information that must be kept private and not disclosed to third parties.",
  confidentiality: "An obligation to keep information private and not disclose it to third parties.",
  proprietary: "Information or materials exclusively owned by one party and protected from outside use.",
  arbitrate: "To resolve a dispute through a neutral third party instead of a court.",
  covenant: "A formal agreement or promise in a contract, often related to what a party must or must not do.",
  lien: "A legal claim against a property or asset, usually as security for a debt.",
  litigation: "The process of resolving a legal dispute through the court system.",
  negligence: "Failure to take reasonable care, resulting in damage or injury to another party.",
  subrogation: "The substitution of one party in place of another with respect to a legal claim or right.",
  waiver: "Voluntarily giving up a legal right or claim. Once waived, the right is usually lost.",
};

export default function InteractiveDocumentViewer({ documentText, riskyClauses }: InteractiveDocumentViewerProps) {
  const [searchTerm, setSearchTerm] = useState("");
  const [matchIndex, setMatchIndex] = useState(0);
  const [matchCount, setMatchCount] = useState(0);
  const [hoveredTooltip, setHoveredTooltip] = useState<string | null>(null);
  const [mousePos, setMousePos] = useState({ x: 0, y: 0 });
  const scrollRef = useRef<HTMLDivElement>(null);
  const matchRefs = useRef<(HTMLSpanElement | null)[]>([]);

  // Build rendered spans with highlights
  const renderHighlightedText = useCallback(() => {
    if (!documentText) return { elements: null, count: 0 };

    const lowerDoc = documentText.toLowerCase();
    const lowerSearch = searchTerm.toLowerCase().trim();

    // Find all search match positions
    const searchMatches: number[] = [];
    if (lowerSearch) {
      let pos = 0;
      while ((pos = lowerDoc.indexOf(lowerSearch, pos)) !== -1) {
        searchMatches.push(pos);
        pos += lowerSearch.length;
      }
    }

    // Build risky clause index: map of character positions that are "risky"
    // We do a simple text-match per clause
    const riskyRanges: { start: number; end: number; riskLevel: string; explanation: string }[] = [];
    for (const clause of riskyClauses) {
      if (!clause.clauseText) continue;
      const lower = clause.clauseText.toLowerCase();
      const idx = lowerDoc.indexOf(lower);
      if (idx !== -1) {
        riskyRanges.push({ start: idx, end: idx + lower.length, riskLevel: clause.riskLevel, explanation: clause.explanation });
      }
    }

    // Check if a character position is within a risky range
    const getRiskAt = (pos: number) => {
      for (const r of riskyRanges) {
        if (pos >= r.start && pos < r.end) return r;
      }
      return null;
    };

    // Check if a character position is within a search match
    const getSearchMatchIndex = (pos: number) => {
      if (!lowerSearch) return -1;
      for (let i = 0; i < searchMatches.length; i++) {
        if (pos >= searchMatches[i] && pos < searchMatches[i] + lowerSearch.length) return i;
      }
      return -1;
    };

    // Check if a word at position matches a legal glossary term
    const getGlossaryAt = (pos: number, text: string) => {
      // Try to match multi-word terms first
      for (const term of Object.keys(LEGAL_GLOSSARY).sort((a, b) => b.length - a.length)) {
        if (pos <= documentText.length - term.length) {
          const slice = documentText.substring(pos, pos + term.length).toLowerCase();
          if (slice === term) return { term, definition: LEGAL_GLOSSARY[term] };
        }
      }
      return null;
    };

    // Walk character by character and build spans
    const elements: React.ReactNode[] = [];
    matchRefs.current = [];
    let i = 0;
    let spanKey = 0;
    let currentSearchMatchIdx = -1;

    while (i < documentText.length) {
      const char = documentText[i];
      const searchIdx = getSearchMatchIndex(i);
      const risk = getRiskAt(i);

      // Search match takes top priority
      if (searchIdx !== -1 && searchTerm.trim()) {
        const matchStart = searchMatches[searchIdx];
        const matchEnd = matchStart + lowerSearch.length;
        const matchText = documentText.substring(matchStart, matchEnd);
        const isActive = searchIdx === matchIndex;
        const ref = (el: HTMLSpanElement | null) => { matchRefs.current[searchIdx] = el; };
        elements.push(
          <span
            key={spanKey++}
            ref={ref}
            className={`rounded px-0.5 font-bold ${isActive ? "bg-yellow-400 text-black" : "bg-yellow-400/40 text-yellow-200"}`}
          >
            {matchText}
          </span>
        );
        i = matchEnd;
        continue;
      }

      // Legal glossary term
      const glossary = getGlossaryAt(i, documentText);
      if (glossary && /[a-z]/i.test(char)) {
        const termEnd = i + glossary.term.length;
        const termText = documentText.substring(i, termEnd);
        elements.push(
          <span
            key={spanKey++}
            className="border-b border-dashed border-indigo-400/80 cursor-help text-indigo-200 hover:text-white transition"
            onMouseEnter={(e) => {
              setHoveredTooltip(glossary.definition);
              setMousePos({ x: e.clientX, y: e.clientY });
            }}
            onMouseLeave={() => setHoveredTooltip(null)}
          >
            {termText}
          </span>
        );
        i = termEnd;
        continue;
      }

      // Risky clause highlight
      if (risk) {
        const riskEnd = risk.end;
        const riskText = documentText.substring(i, riskEnd);
        const lowerRisk = risk.riskLevel.toLowerCase();
        const cls = lowerRisk === "high"
          ? "bg-red-500/20 border-b-2 border-red-500/60 cursor-help"
          : lowerRisk === "medium"
          ? "bg-amber-500/20 border-b-2 border-amber-500/60 cursor-help"
          : "bg-emerald-500/20 border-b-2 border-emerald-500/60 cursor-help";
        elements.push(
          <span
            key={spanKey++}
            className={cls}
            onMouseEnter={(e) => {
              setHoveredTooltip(`⚠️ ${risk.riskLevel} Risk: ${risk.explanation}`);
              setMousePos({ x: e.clientX, y: e.clientY });
            }}
            onMouseLeave={() => setHoveredTooltip(null)}
          >
            {riskText}
          </span>
        );
        i = riskEnd;
        continue;
      }

      // Plain character
      elements.push(<span key={spanKey++}>{char}</span>);
      i++;
    }

    return { elements, count: searchMatches.length };
  }, [documentText, riskyClauses, searchTerm, matchIndex]);

  const { elements, count } = renderHighlightedText();

  // Update match count whenever search term changes
  useEffect(() => {
    setMatchCount(count);
    setMatchIndex(0);
  }, [searchTerm, count]);

  // Scroll to active match
  useEffect(() => {
    if (matchRefs.current[matchIndex]) {
      matchRefs.current[matchIndex]?.scrollIntoView({ behavior: "smooth", block: "center" });
    }
  }, [matchIndex, searchTerm]);

  const goNext = () => setMatchIndex(i => (i + 1) % Math.max(matchCount, 1));
  const goPrev = () => setMatchIndex(i => (i - 1 + Math.max(matchCount, 1)) % Math.max(matchCount, 1));

  const handleKeyDown = (e: React.KeyboardEvent<HTMLInputElement>) => {
    if (e.key === "Enter") {
      e.preventDefault();
      if (e.shiftKey) goPrev(); else goNext();
    } else if (e.key === "Escape") {
      setSearchTerm("");
    }
  };

  return (
    <div className="bg-dark-surface border border-dark-border rounded-2xl flex flex-col h-[520px] overflow-hidden" id="interactive-doc-viewer">
      {/* Viewer Header */}
      <div className="px-4 py-3 border-b border-dark-border flex items-center justify-between bg-dark-surface/40 gap-3 flex-wrap" id="viewer-header">
        <div className="flex items-center gap-2">
          <HelpCircle className="w-4 h-4 text-indigo-400" />
          <h3 className="font-sans font-bold text-xs text-white uppercase tracking-wider">Interactive Terminology &amp; Highlights</h3>
        </div>

        {/* Search inside doc */}
        <div className="flex items-center gap-1.5" id="search-box">
          <div className="relative flex items-center">
            <Search className="w-3.5 h-3.5 text-slate-500 absolute left-2.5" />
            <input
              type="text"
              value={searchTerm}
              onChange={(e) => setSearchTerm(e.target.value)}
              onKeyDown={handleKeyDown}
              placeholder="Search in document..."
              className="bg-dark-bg/60 border border-dark-border rounded-lg pl-8 pr-2.5 py-1.5 text-[10px] text-white placeholder-slate-500 focus:outline-none focus:border-indigo-500/80 transition w-44"
              id="search-input"
            />
            {searchTerm && (
              <button
                onClick={() => setSearchTerm("")}
                className="absolute right-2 text-slate-500 hover:text-white transition cursor-pointer"
                id="search-clear-btn"
              >
                <X className="w-3 h-3" />
              </button>
            )}
          </div>

          {/* Match count + nav */}
          {searchTerm && (
            <div className="flex items-center gap-1">
              <span className="text-[10px] font-mono text-slate-400 min-w-[50px]">
                {matchCount === 0 ? "No matches" : `${matchIndex + 1} / ${matchCount}`}
              </span>
              <button
                onClick={goPrev}
                disabled={matchCount === 0}
                className="p-1 rounded hover:bg-dark-border text-slate-400 hover:text-white transition disabled:opacity-30 cursor-pointer"
                id="search-prev-btn"
                title="Previous (Shift+Enter)"
              >
                <ChevronUp className="w-3.5 h-3.5" />
              </button>
              <button
                onClick={goNext}
                disabled={matchCount === 0}
                className="p-1 rounded hover:bg-dark-border text-slate-400 hover:text-white transition disabled:opacity-30 cursor-pointer"
                id="search-next-btn"
                title="Next (Enter)"
              >
                <ChevronDown className="w-3.5 h-3.5" />
              </button>
            </div>
          )}
        </div>
      </div>

      {/* Doc text container */}
      <div
        ref={scrollRef}
        className="flex-1 overflow-y-auto p-5 text-xs text-slate-300 leading-relaxed font-mono whitespace-pre-wrap selection:bg-indigo-500/30 select-text"
        id="viewer-text-scroller"
      >
        {elements}
      </div>

      {/* Floating Tooltip Definition */}
      {hoveredTooltip && (
        <div
          className="fixed z-50 bg-dark-card border border-dark-border rounded-xl p-3.5 shadow-2xl max-w-xs text-xs text-slate-200 leading-normal pointer-events-none"
          style={{
            top: `${mousePos.y + 15}px`,
            left: `${Math.min(window.innerWidth - 310, mousePos.x + 15)}px`,
            boxShadow: "0 10px 30px -10px rgba(0, 0, 0, 0.7)"
          }}
          id="floating-tooltip"
        >
          <div className="flex items-center gap-1.5 text-indigo-400 font-mono text-[9px] font-bold uppercase tracking-wider mb-1.5">
            <HelpCircle className="w-3 h-3" />
            Definition / Analysis
          </div>
          <p className="font-sans text-[11px] text-slate-300 leading-relaxed">{hoveredTooltip}</p>
        </div>
      )}

      {/* Footer legend */}
      <div className="px-4 py-2 border-t border-dark-border/60 bg-dark-surface/30 text-[9px] text-slate-500 font-mono flex items-center justify-between" id="viewer-legend">
        <span>💡 Hover underlined terms for definitions · Search supports Enter / Shift+Enter</span>
        <div className="flex items-center gap-3">
          <span className="flex items-center gap-1"><span className="w-2 h-2 rounded bg-red-500/30 border border-red-500/50" /> High</span>
          <span className="flex items-center gap-1"><span className="w-2 h-2 rounded bg-amber-500/30 border border-amber-500/50" /> Med</span>
          <span className="flex items-center gap-1"><span className="w-2 h-2 rounded bg-emerald-500/30 border border-emerald-500/50" /> Low</span>
          <span className="flex items-center gap-1"><span className="w-2 h-2 rounded bg-indigo-500/30 border border-indigo-500/50" /> Legal Term</span>
        </div>
      </div>
    </div>
  );
}
