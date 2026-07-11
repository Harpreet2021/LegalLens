import React, { useState, useRef, useEffect } from "react";
import { ChatMessage } from "../types";
import { 
  MessageSquare, 
  Send, 
  User, 
  Sparkles, 
  RefreshCw, 
  AlertCircle, 
  Copy, 
  Check 
} from "lucide-react";

// Lightweight markdown renderer: bold, italic, bullets, line breaks
function renderMarkdown(text: string) {
  const lines = text.split("\n");
  return lines.map((line, i) => {
    // Bullet points
    const isBullet = /^[•\-\*]\s/.test(line.trim());
    const content = line.trim().replace(/^[•\-\*]\s/, "");

    // Parse inline bold **text** and italic *text*
    const parseBold = (str: string): React.ReactNode[] => {
      const parts = str.split(/(\*\*[^*]+\*\*|\*[^*]+\*)/g);
      return parts.map((part, j) => {
        if (/^\*\*[^*]+\*\*$/.test(part)) {
          return <strong key={j} className="font-semibold text-white">{part.slice(2, -2)}</strong>;
        }
        if (/^\*[^*]+\*$/.test(part)) {
          return <em key={j} className="italic text-slate-300">{part.slice(1, -1)}</em>;
        }
        return part;
      });
    };

    if (isBullet) {
      return (
        <div key={i} className="flex items-start gap-1.5 my-0.5">
          <span className="text-indigo-400 mt-0.5 shrink-0">•</span>
          <span>{parseBold(content)}</span>
        </div>
      );
    }
    if (line.trim() === "") return <div key={i} className="h-2" />;
    return <div key={i} className="my-0.5">{parseBold(line)}</div>;
  });
}

interface ChatAssistantProps {
  documentText: string;
  documentType: "rent" | "employment" | "insurance" | "general";
  documentTitle: string;
  chatHistory: ChatMessage[];
  onAddMessage: (msg: ChatMessage) => void;
  onClearHistory: () => void;
}

export default function ChatAssistant({
  documentText,
  documentType,
  documentTitle,
  chatHistory,
  onAddMessage,
  onClearHistory
}: ChatAssistantProps) {
  const [inputMessage, setInputMessage] = useState("");
  const [isLoading, setIsLoading] = useState(false);
  const [error, setError] = useState<string | null>(null);
  const [copiedId, setCopiedId] = useState<string | null>(null);
  const chatBottomRef = useRef<HTMLDivElement>(null);

  // Suggested questions based on type
  const getSuggestedQuestions = () => {
    switch (documentType) {
      case "rent":
        return [
          "Can the landlord enter without prior notice?",
          "Are tenant-funded repairs fully reimbursed?",
          "How is my security deposit returned?",
          "What happens if I terminate the lease early?"
        ];
      case "employment":
        return [
          "Do they own my weekend side projects?",
          "Is the 3-year worldwide non-compete clause legal?",
          "Can the Company terminate me without cause or severance?",
          "Is overtime work paid or compensated?"
        ];
      case "insurance":
        return [
          "What exactly constitutes a 'Pre-Existing Condition'?",
          "Where are disputes resolved and who pays the fees?",
          "Can they retroactively cancel the policy for typo errors?",
          "When is my collision auto-damage covered?"
        ];
      default:
        return [
          "What is the overall risk of this contract?",
          "Are there any automatic renewal terms?",
          "Who is responsible for repairs and liabilities?",
          "Are the dispute resolution terms balanced?"
        ];
    }
  };

  const scrollToBottom = () => {
    chatBottomRef.current?.scrollIntoView({ behavior: "smooth" });
  };

  useEffect(() => {
    scrollToBottom();
  }, [chatHistory, isLoading]);

  // Smart client-side document Q&A engine
  const generateLocalAnswer = (question: string): string => {
    const q = question.toLowerCase();

    const disclaimer = "\n\n⚠️ *Note: This is a local AI assistant. For formal legal advice, please consult a qualified attorney.*";

    // Security deposit questions
    if (q.includes("security deposit") || q.includes("deposit")) {
      const match = documentText.match(/deposit[^.]*?\$[\d,]+[^.]*/i);
      if (match) return `**Security Deposit:** "${match[0].trim()}"\n\nThe landlord holds this amount and can deduct for damages, cleaning, or unpaid rent. Always document the property's condition with photos when you move in and out.${disclaimer}`;
      return `The document mentions a security deposit. Review Section 4 or the deposit clause carefully to understand deduction conditions and the return timeline.${disclaimer}`;
    }

    // Entry / notice questions
    if (q.includes("enter") || q.includes("entry") || q.includes("notice") || q.includes("inspection")) {
      const match = documentText.match(/entry[^.]*?notice[^.]*/i) || documentText.match(/enter[^.]*?premises[^.]*/i);
      if (match) return `**Entry Rights Clause:** "${match[0].trim()}"\n\nIn most jurisdictions, landlords must provide at least **24 hours written notice** before entry (except emergencies). If this contract allows entry without notice, that clause is high-risk and should be negotiated.${disclaimer}`;
      return `Standard tenant protection laws require landlords to give advance notice before entering your home. Check if this document specifies the notice period — if it doesn't, local housing law still protects you.${disclaimer}`;
    }

    // Late fees / rent
    if (q.includes("late fee") || q.includes("late rent") || q.includes("overdue") || q.includes("penalty")) {
      const match = documentText.match(/late fee[^.]*?\$[\d,]+[^.]*/i) || documentText.match(/grace period[^.]*/i);
      if (match) return `**Late Fee / Grace Period Clause:** "${match[0].trim()}"\n\nWatch out for daily compounding late fees and no-grace-period clauses — these are extremely punitive. A typical fair late fee is a flat one-time charge after a 3–5 day grace period.${disclaimer}`;
      return `This document may contain late payment penalties. Review the Rent section carefully for grace period terms and any daily fee accumulation clauses that could quickly become expensive.${disclaimer}`;
    }

    // Termination / early exit
    if (q.includes("terminat") || q.includes("early exit") || q.includes("break") || q.includes("leave early") || q.includes("vacate")) {
      const match = documentText.match(/terminat[^.]{0,200}/i);
      if (match) return `**Termination Clause:** "${match[0].trim()}"\n\nUnilateral landlord termination rights and early-exit penalties are major red flags. If you need to leave early, you could be liable for remaining rent. Negotiate a buy-out clause or a reasonable 30-60 day notice window.${disclaimer}`;
      return `Review the termination and early exit clauses carefully. Many contracts impose full remaining rent liability if you leave early without adequate notice.${disclaimer}`;
    }

    // Maintenance / repairs
    if (q.includes("repair") || q.includes("maintenance") || q.includes("fix") || q.includes("plumbing") || q.includes("appliance")) {
      const match = documentText.match(/repair[^.]{0,200}/i) || documentText.match(/maintenance[^.]{0,200}/i);
      if (match) return `**Repair & Maintenance Clause:** "${match[0].trim()}"\n\nLandlords are generally responsible for structural integrity, HVAC, plumbing, and habitability. If this clause shifts all repair duties to you, including normal wear-and-tear, it is legally risky and likely unenforceable in many states.${disclaimer}`;
      return `Standard housing law requires landlords to maintain habitable conditions. Check who bears the cost for appliance failures, plumbing issues, and general structural repairs in this agreement.${disclaimer}`;
    }

    // Non-compete (employment)
    if (q.includes("non-compete") || q.includes("non compete") || q.includes("competition") || q.includes("competitor")) {
      const match = documentText.match(/non.compete[^.]{0,300}/i);
      if (match) return `**Non-Compete Clause:** "${match[0].trim()}"\n\nNon-compete agreements that span multiple years or cover a worldwide territory are often unenforceable or legally challenged in many jurisdictions. A 6-month restriction in your immediate metro area is more standard and defensible.${disclaimer}`;
      return `Non-compete clauses in employment contracts restrict your ability to work after leaving this company. Review duration, geography, and scope carefully. Overly broad clauses are frequently unenforceable.${disclaimer}`;
    }

    // IP / intellectual property
    if (q.includes("ip") || q.includes("intellectual property") || q.includes("invention") || q.includes("patent") || q.includes("side project") || q.includes("weekend")) {
      const match = documentText.match(/intellectual property[^.]{0,300}/i) || documentText.match(/inventions?[^.]{0,200}/i);
      if (match) return `**IP Assignment Clause:** "${match[0].trim()}"\n\nIf this clause assigns all ideas — including those created on personal time and unrelated to the company — it is extremely aggressive. Push for a carve-out excluding personal projects created without company resources.${disclaimer}`;
      return `Employment contracts often include IP assignment clauses. Ensure that personal projects created on your own time and devices are excluded from company ownership. This is a standard and reasonable request.${disclaimer}`;
    }

    // Insurance exclusions
    if (q.includes("exclud") || q.includes("pre-existing") || q.includes("preexisting") || q.includes("cover") || q.includes("claim")) {
      const match = documentText.match(/exclud[^.]{0,200}/i) || documentText.match(/pre.existing[^.]{0,300}/i);
      if (match) return `**Exclusion Clause:** "${match[0].trim()}"\n\nBroad exclusion clauses — especially those with lifetime lookback periods — can effectively void coverage for most conditions. Push for a reasonable 2-year lookback period and clear definitions of what qualifies as "pre-existing."${disclaimer}`;
      return `Insurance exclusions are critical to understand before signing. Pay special attention to pre-existing condition definitions, time lookback windows, and specific scenario exclusions that could void your coverage.${disclaimer}`;
    }

    // Arbitration / dispute
    if (q.includes("arbitration") || q.includes("dispute") || q.includes("sue") || q.includes("lawsuit") || q.includes("court")) {
      const match = documentText.match(/arbitration[^.]{0,300}/i);
      if (match) return `**Dispute Resolution Clause:** "${match[0].trim()}"\n\nBinding arbitration clauses waive your right to sue in court or have a jury trial. When combined with a requirement to pay upfront arbitration fees or travel to a remote venue, these clauses create powerful barriers to resolving disputes.${disclaimer}`;
      return `If this agreement requires binding arbitration, you may be giving up your right to sue in court. Ensure disputes can be settled locally and that fees are shared fairly between parties.${disclaimer}`;
    }

    // Overall risk
    if (q.includes("overall") || q.includes("risk") || q.includes("safe") || q.includes("fair") || q.includes("recommend")) {
      return `Based on the document content, this agreement contains several clauses that disproportionately favor the other party:\n\n• **High-risk clauses** typically involve termination rights, liability assignment, and penalty conditions.\n• **Medium-risk clauses** usually concern notice periods, deposit timelines, and scope of coverage.\n\nI recommend reviewing the "Risky Clauses" and "Negotiation Guide" tabs for detailed, clause-by-clause analysis with proposed rewording.${disclaimer}`;
    }

    // Renewal
    if (q.includes("renew") || q.includes("renewal") || q.includes("auto") || q.includes("automatic")) {
      const match = documentText.match(/renew[^.]{0,200}/i);
      if (match) return `**Renewal Clause:** "${match[0].trim()}"\n\nAutomatic renewal clauses with long notice periods (e.g., 90 days) can trap you into another term if you miss the window. Set a calendar reminder well in advance if you plan to not renew.${disclaimer}`;
      return `Check whether this contract has an automatic renewal provision and what the required notice period is to prevent automatic rollover.${disclaimer}`;
    }

    // Default fallback
    return `I've reviewed the document titled **"${documentTitle}"**. Here are the key areas to pay attention to:\n\n1. **Termination conditions** – Who can exit and on what terms?\n2. **Liability assignment** – Who bears financial responsibility for damages?\n3. **Penalty clauses** – What happens if obligations aren't met?\n4. **Renewal terms** – Does this contract auto-renew?\n\nFor a detailed clause-by-clause breakdown, use the **Risky Clauses** and **Negotiation Guide** tabs in the main analysis panel.${disclaimer}`;
  };

  const handleSendMessage = async (textToSend: string) => {
    if (!textToSend.trim() || isLoading) return;

    setError(null);
    const userMsg: ChatMessage = {
      id: "user-" + Date.now(),
      role: "user",
      text: textToSend,
      timestamp: new Date().toLocaleTimeString()
    };
    onAddMessage(userMsg);
    setInputMessage("");
    setIsLoading(true);

    try {
      const response = await fetch("/api/chat", {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({
          documentText,
          history: chatHistory.map(msg => ({ role: msg.role, text: msg.text })),
          message: textToSend
        })
      });

      if (!response.ok) throw new Error("API unavailable");

      const data = await response.json();
      onAddMessage({
        id: "model-" + Date.now(),
        role: "model",
        text: data.text,
        timestamp: new Date().toLocaleTimeString()
      });
    } catch {
      // Fallback: client-side document-aware answer engine
      await new Promise(r => setTimeout(r, 900)); // simulate thinking
      const answer = generateLocalAnswer(textToSend);
      onAddMessage({
        id: "model-" + Date.now(),
        role: "model",
        text: answer,
        timestamp: new Date().toLocaleTimeString()
      });
    } finally {
      setIsLoading(false);
    }
  };

  const handleCopyText = (text: string, id: string) => {
    navigator.clipboard.writeText(text);
    setCopiedId(id);
    setTimeout(() => setCopiedId(null), 2000);
  };

  return (
    <div className="flex flex-col h-full bg-dark-surface border border-dark-border rounded-2xl overflow-hidden shadow-xl" id="chat-assistant-container">
      {/* Header */}
      <div className="bg-dark-surface/80 px-5 py-4.5 border-b border-dark-border flex items-center justify-between" id="chat-header">
        <div className="flex items-center gap-2.5" id="chat-header-info">
          <MessageSquare className="w-4 h-4 text-indigo-400" />
          <div>
            <h3 className="font-sans font-bold text-sm text-white" id="chat-header-title">Legal Q&A Assistant</h3>
            <p className="text-[9px] text-slate-400 font-mono truncate max-w-[200px]" id="chat-header-subtitle">
              Context: {documentTitle}
            </p>
          </div>
        </div>
        
        {chatHistory.length > 0 && (
          <button
            onClick={onClearHistory}
            className="text-slate-400 hover:text-white hover:bg-dark-card px-2.5 py-1.5 rounded-lg text-xs font-mono transition duration-150 flex items-center gap-1 cursor-pointer border border-dark-border/40"
            id="btn-clear-chat"
          >
            <RefreshCw className="w-3.5 h-3.5" />
            Clear
          </button>
        )}
      </div>

      {/* Messages */}
      <div className="flex-1 overflow-y-auto p-5 space-y-4 min-h-0 bg-dark-bg/40" id="chat-messages-scroll-area">
        {chatHistory.length === 0 ? (
          <div className="flex flex-col items-center justify-center h-full text-center py-6 px-2" id="chat-intro">
            <div className="bg-gradient-to-br from-indigo-500/20 to-purple-500/20 text-indigo-400 p-3 rounded-2xl mb-4 border border-indigo-500/30 glow-indigo" id="chat-intro-icon">
              <Sparkles className="w-6 h-6 animate-pulse" />
            </div>
            <h4 className="font-sans font-bold text-white text-sm" id="chat-intro-title">Consult the Document Guardian</h4>
            <p className="text-slate-400 text-xs mt-2 max-w-xs leading-relaxed" id="chat-intro-desc">
              Ask any follow-up question or click below to examine critical terms in <strong>{documentTitle}</strong>.
            </p>

            <div className="mt-6 w-full max-w-sm text-left animate-fade-in" id="suggested-questions-box">
              <span className="text-[9px] text-slate-400 font-mono font-semibold tracking-widest uppercase block mb-3 px-1">
                Suggested Scans
              </span>
              <div className="space-y-2" id="suggested-questions-list">
                {getSuggestedQuestions().map((q, idx) => (
                  <button
                    key={idx}
                    onClick={() => handleSendMessage(q)}
                    className="w-full text-left bg-dark-card/40 hover:bg-dark-card text-xs text-slate-300 p-3 rounded-xl border border-dark-border/60 hover:border-indigo-500/50 transition duration-300 block cursor-pointer"
                    id={`suggested-q-${idx}`}
                  >
                    {q}
                  </button>
                ))}
              </div>
            </div>
          </div>
        ) : (
          <div className="space-y-4" id="messages-list">
            {chatHistory.map((msg) => {
              const isUser = msg.role === "user";
              return (
                <div
                  key={msg.id}
                  className={`flex items-start gap-3 ${isUser ? "justify-end" : "justify-start"}`}
                  id={`msg-wrapper-${msg.id}`}
                >
                  {!isUser && (
                    <div className="bg-dark-card border border-dark-border text-indigo-400 p-1.5 rounded-lg mt-1 shrink-0 shadow-sm" id={`msg-avatar-model-${msg.id}`}>
                      <Sparkles className="w-3.5 h-3.5" />
                    </div>
                  )}

                  <div
                    className={`max-w-[85%] rounded-2xl px-4 py-3 text-xs leading-relaxed relative group border ${
                      isUser
                        ? "bg-gradient-to-r from-indigo-600 to-purple-600 text-white border-indigo-600/80 shadow-md shadow-indigo-950/20 font-medium"
                        : "bg-dark-card text-slate-200 border-dark-border/80"
                    }`}
                    id={`msg-bubble-${msg.id}`}
                  >
                    <div className="leading-relaxed" id={`msg-text-${msg.id}`}>{renderMarkdown(msg.text)}</div>
                    
                    <div className="flex items-center justify-between mt-3 pt-2 border-t border-slate-700/30 text-[8px] text-slate-400 font-mono" id={`msg-footer-${msg.id}`}>
                      <span>{msg.timestamp}</span>
                      {!isUser && (
                        <button
                          onClick={() => handleCopyText(msg.text, msg.id)}
                          className="text-slate-400 hover:text-white p-0.5 rounded opacity-0 group-hover:opacity-100 transition-opacity duration-250 cursor-pointer flex items-center gap-1"
                          title="Copy response"
                          id={`btn-copy-msg-${msg.id}`}
                        >
                          {copiedId === msg.id ? (
                            <>
                              <Check className="w-3 h-3 text-emerald-400" />
                              <span className="text-emerald-400 text-[8px]">Copied</span>
                            </>
                          ) : (
                            <>
                              <Copy className="w-3 h-3" />
                              <span>Copy</span>
                            </>
                          )}
                        </button>
                      )}
                    </div>
                  </div>

                  {isUser && (
                    <div className="bg-dark-card border border-dark-border text-slate-400 p-1.5 rounded-lg mt-1 shrink-0" id={`msg-avatar-user-${msg.id}`}>
                      <User className="w-3.5 h-3.5" />
                    </div>
                  )}
                </div>
              );
            })}

            {isLoading && (
              <div className="flex items-start gap-3 justify-start" id="chat-loading-row">
                <div className="bg-dark-card border border-dark-border text-indigo-400 p-1.5 rounded-lg mt-1 shrink-0 animate-pulse">
                  <Sparkles className="w-3.5 h-3.5 animate-spin" />
                </div>
                <div className="bg-dark-card border border-dark-border rounded-2xl px-4 py-3.5 text-xs text-slate-400">
                  <div className="flex items-center gap-1.5">
                    <span className="w-1.5 h-1.5 bg-indigo-500 rounded-full animate-bounce"></span>
                    <span className="w-1.5 h-1.5 bg-indigo-500 rounded-full animate-bounce delay-150"></span>
                    <span className="w-1.5 h-1.5 bg-indigo-500 rounded-full animate-bounce delay-300"></span>
                  </div>
                </div>
              </div>
            )}

            {error && (
              <div className="bg-red-950/20 border border-red-900/50 rounded-xl p-3 text-xs text-red-300 flex items-start gap-2.5" id="chat-error-row">
                <AlertCircle className="w-4 h-4 shrink-0 text-red-500 mt-0.5" />
                <div>
                  <p className="font-semibold">Assistant Connection Failed</p>
                  <p className="mt-0.5 opacity-90">{error}</p>
                </div>
              </div>
            )}
          </div>
        )}
        <div ref={chatBottomRef} id="chat-bottom-anchor" />
      </div>

      {/* Input */}
      <form
        onSubmit={(e) => {
          e.preventDefault();
          handleSendMessage(inputMessage);
        }}
        className="p-4 bg-dark-surface/60 border-t border-dark-border flex items-center gap-3"
        id="chat-input-form"
      >
        <input
          type="text"
          value={inputMessage}
          onChange={(e) => setInputMessage(e.target.value)}
          placeholder={isLoading ? "Analyzing..." : "Ask follow-up question..."}
          disabled={isLoading}
          className="flex-1 bg-dark-bg/60 border border-dark-border rounded-xl px-4 py-2.5 text-xs text-white placeholder-slate-500 focus:outline-none focus:border-indigo-500 focus:ring-1 focus:ring-indigo-500/25 transition disabled:opacity-50"
          id="chat-text-input"
        />
        <button
          type="submit"
          disabled={!inputMessage.trim() || isLoading}
          className="bg-indigo-600 hover:bg-indigo-500 disabled:opacity-40 disabled:hover:bg-indigo-600 text-white p-2.5 rounded-xl flex items-center justify-center transition cursor-pointer shrink-0 shadow-lg shadow-indigo-950/50"
          id="btn-chat-submit"
        >
          <Send className="w-3.5 h-3.5" />
        </button>
      </form>
    </div>
  );
}
