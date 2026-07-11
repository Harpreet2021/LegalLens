import React, { useState } from "react";
import { RiskyClause } from "../types";
import { Copy, Check, Mail, Settings } from "lucide-react";

interface EmailDraftGeneratorProps {
  riskyClauses: RiskyClause[];
  documentTitle: string;
}

export default function EmailDraftGenerator({ riskyClauses, documentTitle }: EmailDraftGeneratorProps) {
  const [selectedClauses, setSelectedClauses] = useState<string[]>([]);
  const [tone, setTone] = useState<"collaborative" | "assertive" | "formal">("collaborative");
  const [copied, setCopied] = useState(false);

  const toggleClause = (title: string) => {
    setSelectedClauses((prev) =>
      prev.includes(title) ? prev.filter((t) => t !== title) : [...prev, title]
    );
  };

  const generateEmailText = () => {
    if (selectedClauses.length === 0) return "";

    const selectedClauseData = riskyClauses.filter((c) => selectedClauses.includes(c.clauseTitle));

    const intro = {
      collaborative: `Dear Team,\n\nI have reviewed the proposed ${documentTitle} agreement and find most of the terms reasonable. However, to ensure our agreement is balanced and reflects a mutual partnership, I would like to propose slight adjustments to a few items.`,
      assertive: `Dear Team,\n\nI am writing to address several high-risk clauses in the proposed ${documentTitle} contract. Before executing the agreement, we need to negotiate and revise the following specific terms to ensure a fair risk allocation.`,
      formal: `Dear Sir/Madam,\n\nI have completed my review of the ${documentTitle} agreement. I would appreciate the opportunity to adjust several terms to align them with standard industry practices. Please review the requested revisions below.`
    }[tone];

    const body = selectedClauseData
      .map((c) => {
        return `• **${c.clauseTitle}**:\n  - Current Term: "${c.clauseText}"\n  - Proposed Change: "${c.reformedText}"\n  - Justification: ${c.explanation}`;
      })
      .join("\n\n");

    const outro = {
      collaborative: `\n\nI look forward to finalizing this agreement in a way that works for both of us. Please let me know if these standard edits are acceptable to you.\n\nBest regards,\n[Your Name]`,
      assertive: `\n\nI trust we can resolve these points quickly. Please send over an updated contract draft incorporating these modifications at your earliest convenience.\n\nSincerely,\n[Your Name]`,
      formal: `\n\nI appreciate your cooperation in matching these standard terms. Please advise if we can proceed with these updates.\n\nYours faithfully,\n[Your Name]`
    }[tone];

    return `${intro}\n\n${body}${outro}`;
  };

  const handleCopy = () => {
    navigator.clipboard.writeText(generateEmailText());
    setCopied(true);
    setTimeout(() => setCopied(false), 2000);
  };

  return (
    <div className="bg-dark-surface border border-dark-border rounded-2xl p-6 space-y-5" id="email-generator">
      <div>
        <h3 className="font-sans font-bold text-sm text-white flex items-center gap-2">
          <Mail className="w-4 h-4 text-indigo-400" />
          Email Revision Draft Generator
        </h3>
        <p className="text-slate-400 text-xs mt-1 leading-relaxed">
          Select the risky clauses you wish to address to auto-generate a professional response email proposal.
        </p>
      </div>

      <div className="grid grid-cols-1 lg:grid-cols-2 gap-6">
        {/* Clause Selector */}
        <div className="space-y-3">
          <span className="text-[10px] font-mono font-bold text-slate-400 uppercase tracking-widest block mb-2">Select Clauses to Include</span>
          {riskyClauses.length === 0 ? (
            <p className="text-xs text-slate-500 italic">No risky clauses available to select.</p>
          ) : (
            <div className="space-y-2.5 max-h-[300px] overflow-y-auto pr-1">
              {riskyClauses.map((c, idx) => {
                const isSelected = selectedClauses.includes(c.clauseTitle);
                return (
                  <label
                    key={idx}
                    className={`flex items-start gap-3 p-3 rounded-xl border cursor-pointer transition ${
                      isSelected ? "bg-indigo-950/20 border-indigo-500/80" : "bg-dark-bg/40 border-dark-border hover:border-dark-border/80"
                    }`}
                  >
                    <input
                      type="checkbox"
                      checked={isSelected}
                      onChange={() => toggleClause(c.clauseTitle)}
                      className="mt-0.5"
                    />
                    <div>
                      <p className="text-white text-xs font-semibold">{c.clauseTitle}</p>
                      <p className="text-slate-500 text-[10px] truncate max-w-[250px] mt-0.5">{c.clauseText}</p>
                    </div>
                  </label>
                );
              })}
            </div>
          )}
        </div>

        {/* Output Panel */}
        <div className="space-y-4 flex flex-col">
          <div className="flex items-center justify-between">
            <span className="text-[10px] font-mono font-bold text-slate-400 uppercase tracking-widest">Tone &amp; Preview</span>
            <div className="flex bg-dark-bg/60 border border-dark-border p-1 rounded-lg gap-1">
              {(["collaborative", "assertive", "formal"] as const).map((t) => (
                <button
                  key={t}
                  onClick={() => setTone(t)}
                  className={`px-2 py-1 text-[9px] font-mono uppercase tracking-wider rounded-md cursor-pointer transition ${
                    tone === t ? "bg-indigo-600 text-white" : "text-slate-500 hover:text-slate-300"
                  }`}
                >
                  {t}
                </button>
              ))}
            </div>
          </div>

          <textarea
            readOnly
            value={generateEmailText() || "Select at least one clause to generate the email draft."}
            rows={10}
            className="w-full bg-dark-bg border border-dark-border rounded-xl p-4 text-xs font-mono text-slate-350 leading-relaxed resize-none flex-1 focus:outline-none"
          />

          <div className="flex justify-end">
            <button
              onClick={handleCopy}
              disabled={selectedClauses.length === 0}
              className="bg-indigo-600 hover:bg-indigo-500 disabled:opacity-40 text-white text-xs font-sans font-semibold px-4.5 py-2 rounded-xl flex items-center gap-2 transition cursor-pointer"
            >
              {copied ? (
                <>
                  <Check className="w-3.5 h-3.5 text-white animate-pulse" />
                  Copied Email!
                </>
              ) : (
                <>
                  <Copy className="w-3.5 h-3.5" />
                  Copy Email Draft
                </>
              )}
            </button>
          </div>
        </div>
      </div>
    </div>
  );
}
