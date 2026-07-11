import React, { useState } from "react";
import { diffWordsWithSpace } from "diff";
import { FileText, ArrowRight, CheckCircle2 } from "lucide-react";

export default function ContractDiffViewer() {
  const [originalText, setOriginalText] = useState("");
  const [revisedText, setRevisedText] = useState("");
  const [showDiff, setShowDiff] = useState(false);

  const handleCompare = () => {
    if (!originalText.trim() || !revisedText.trim()) return;
    setShowDiff(true);
  };

  const renderDiff = () => {
    const diff = diffWordsWithSpace(originalText, revisedText);
    return (
      <div className="bg-dark-bg/60 border border-dark-border rounded-xl p-5 font-mono text-xs leading-relaxed whitespace-pre-wrap max-h-[400px] overflow-y-auto">
        {diff.map((part, index) => {
          let colorClass = "text-slate-350";
          let bgClass = "";
          if (part.added) {
            colorClass = "text-emerald-300 font-semibold";
            bgClass = "bg-emerald-950/40 px-0.5 rounded";
          } else if (part.removed) {
            colorClass = "text-red-300 line-through";
            bgClass = "bg-red-950/40 px-0.5 rounded";
          }
          return (
            <span key={index} className={`${colorClass} ${bgClass}`}>
              {part.value}
            </span>
          );
        })}
      </div>
    );
  };

  return (
    <div className="bg-dark-surface border border-dark-border rounded-2xl p-6 space-y-5" id="contract-diff-viewer">
      <div>
        <h3 className="font-sans font-bold text-sm text-white flex items-center gap-2">
          <FileText className="w-4 h-4 text-indigo-400" />
          Contract Version Comparison
        </h3>
        <p className="text-slate-400 text-xs mt-1 leading-relaxed">
          Paste the original contract terms and the landlord/employer's counter-proposal to see exact additions and deletions.
        </p>
      </div>

      {!showDiff ? (
        <div className="grid grid-cols-1 md:grid-cols-2 gap-5">
          <div className="flex flex-col space-y-2">
            <label className="text-[10px] font-mono font-bold text-slate-400 uppercase tracking-widest">Original Version</label>
            <textarea
              value={originalText}
              onChange={(e) => setOriginalText(e.target.value)}
              placeholder="Paste original text here..."
              rows={8}
              className="bg-dark-bg border border-dark-border rounded-xl p-4 text-xs font-mono text-slate-200 placeholder-slate-500 focus:outline-none focus:border-indigo-500 transition"
            />
          </div>
          <div className="flex flex-col space-y-2">
            <label className="text-[10px] font-mono font-bold text-slate-400 uppercase tracking-widest">Revised Version</label>
            <textarea
              value={revisedText}
              onChange={(e) => setRevisedText(e.target.value)}
              placeholder="Paste updated/revised text here..."
              rows={8}
              className="bg-dark-bg border border-dark-border rounded-xl p-4 text-xs font-mono text-slate-200 placeholder-slate-500 focus:outline-none focus:border-indigo-500 transition"
            />
          </div>
          <div className="md:col-span-2 flex justify-end">
            <button
              onClick={handleCompare}
              disabled={!originalText.trim() || !revisedText.trim()}
              className="bg-indigo-600 hover:bg-indigo-500 disabled:opacity-40 text-white text-xs font-sans font-semibold px-5 py-2.5 rounded-xl flex items-center gap-2 transition cursor-pointer"
            >
              Compare Text
              <ArrowRight className="w-4 h-4" />
            </button>
          </div>
        </div>
      ) : (
        <div className="space-y-4">
          <div className="flex justify-between items-center">
            <span className="text-[10px] font-mono font-bold text-indigo-400 uppercase tracking-widest">Diff Output</span>
            <button
              onClick={() => setShowDiff(false)}
              className="text-xs text-slate-450 hover:text-white transition cursor-pointer font-mono"
            >
              ← Back to Editor
            </button>
          </div>
          {renderDiff()}
          <div className="flex justify-between items-center text-[10px] font-mono text-slate-500">
            <span className="flex items-center gap-1.5"><span className="w-2 h-2 rounded bg-emerald-950/40 border border-emerald-500/50" /> Additions</span>
            <span className="flex items-center gap-1.5"><span className="w-2 h-2 rounded bg-red-950/40 border border-red-500/50" /> Deletions</span>
          </div>
        </div>
      )}
    </div>
  );
}
