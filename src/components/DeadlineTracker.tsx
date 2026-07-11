import React, { useState } from "react";
import { ExtractedDeadline } from "../types";
import { Calendar, Clock, AlertTriangle, CheckCircle2, ChevronDown, ChevronUp, Download } from "lucide-react";
import { motion, AnimatePresence } from "motion/react";

interface DeadlineTrackerProps {
  deadlines: ExtractedDeadline[];
  documentTitle: string;
}

export default function DeadlineTracker({ deadlines, documentTitle }: DeadlineTrackerProps) {
  const [expanded, setExpanded] = useState<string | null>(null);

  if (!deadlines || deadlines.length === 0) {
    return (
      <div className="flex flex-col items-center justify-center py-16 text-center" id="no-deadlines">
        <div className="bg-dark-card border border-dark-border p-4 rounded-2xl mb-4">
          <Calendar className="w-8 h-8 text-slate-500" />
        </div>
        <p className="text-slate-400 text-sm font-sans">No date-based deadlines detected in this document.</p>
        <p className="text-slate-500 text-xs mt-1">Upload a contract with specific dates to see key milestones.</p>
      </div>
    );
  }

  const urgencyConfig = {
    overdue:  { color: "text-red-400",    bg: "bg-red-500/10",    border: "border-red-500/30",    dot: "bg-red-500",    label: "OVERDUE",   icon: <AlertTriangle className="w-3.5 h-3.5" /> },
    critical: { color: "text-orange-400", bg: "bg-orange-500/10", border: "border-orange-500/30", dot: "bg-orange-500", label: "CRITICAL",  icon: <AlertTriangle className="w-3.5 h-3.5" /> },
    upcoming: { color: "text-amber-400",  bg: "bg-amber-500/10",  border: "border-amber-500/30",  dot: "bg-amber-500",  label: "UPCOMING",  icon: <Clock className="w-3.5 h-3.5" /> },
    future:   { color: "text-emerald-400",bg: "bg-emerald-500/10",border: "border-emerald-500/30",dot: "bg-emerald-500",label: "FUTURE",    icon: <CheckCircle2 className="w-3.5 h-3.5" /> },
  };

  const counts = {
    overdue:  deadlines.filter(d => d.urgency === "overdue").length,
    critical: deadlines.filter(d => d.urgency === "critical").length,
    upcoming: deadlines.filter(d => d.urgency === "upcoming").length,
    future:   deadlines.filter(d => d.urgency === "future").length,
  };

  const exportICS = () => {
    const lines = [
      "BEGIN:VCALENDAR",
      "VERSION:2.0",
      "PRODID:-//LegalLens//DeadlineTracker//EN",
    ];
    deadlines.forEach((d, i) => {
      const dt = d.date.replace(/-/g, "");
      lines.push(
        "BEGIN:VEVENT",
        `UID:legallens-${i}@legallens.app`,
        `DTSTART;VALUE=DATE:${dt}`,
        `DTEND;VALUE=DATE:${dt}`,
        `SUMMARY:${d.label} (${d.category})`,
        `DESCRIPTION:${d.rawText.replace(/\n/g, "\\n")}`,
        "END:VEVENT"
      );
    });
    lines.push("END:VCALENDAR");
    const blob = new Blob([lines.join("\r\n")], { type: "text/calendar" });
    const url = URL.createObjectURL(blob);
    const a = document.createElement("a");
    a.href = url;
    a.download = `${documentTitle.replace(/\s+/g, "_")}_deadlines.ics`;
    a.click();
    URL.revokeObjectURL(url);
  };

  return (
    <div className="space-y-5" id="deadline-tracker">
      {/* Summary scoreboard */}
      <div className="grid grid-cols-2 md:grid-cols-4 gap-3" id="deadline-stats">
        {(["overdue","critical","upcoming","future"] as const).map(key => {
          const cfg = urgencyConfig[key];
          return (
            <div key={key} className={`${cfg.bg} border ${cfg.border} rounded-xl p-3.5 text-center`} id={`stat-${key}`}>
              <span className={`text-2xl font-bold font-sans ${cfg.color} block leading-none`}>{counts[key]}</span>
              <span className={`text-[9px] font-mono font-bold tracking-widest ${cfg.color} block mt-1 uppercase`}>{cfg.label}</span>
            </div>
          );
        })}
      </div>

      {/* Export button */}
      <div className="flex items-center justify-between">
        <h3 className="font-sans font-bold text-xs text-slate-400 uppercase tracking-widest flex items-center gap-2">
          <Calendar className="w-4 h-4 text-indigo-400" />
          {deadlines.length} Key Date{deadlines.length !== 1 ? "s" : ""} Detected
        </h3>
        <button
          onClick={exportICS}
          className="flex items-center gap-2 bg-dark-card border border-dark-border hover:border-indigo-500 text-slate-300 hover:text-indigo-400 text-xs font-mono px-3.5 py-2 rounded-xl transition duration-200 cursor-pointer"
          id="btn-export-ics"
        >
          <Download className="w-3.5 h-3.5" />
          Export to Calendar (.ics)
        </button>
      </div>

      {/* Timeline list */}
      <div className="space-y-2.5" id="deadline-list">
        {deadlines.map((deadline, idx) => {
          const cfg = urgencyConfig[deadline.urgency];
          const key = `${deadline.date}-${idx}`;
          const isOpen = expanded === key;

          return (
            <motion.div
              key={key}
              initial={{ opacity: 0, y: 8 }}
              animate={{ opacity: 1, y: 0 }}
              transition={{ delay: idx * 0.04 }}
              className={`bg-dark-surface border ${cfg.border} rounded-xl overflow-hidden`}
              id={`deadline-card-${idx}`}
            >
              <button
                className="w-full flex items-center gap-3 px-4 py-3.5 text-left cursor-pointer hover:bg-dark-card/40 transition"
                onClick={() => setExpanded(isOpen ? null : key)}
                id={`deadline-toggle-${idx}`}
              >
                {/* Urgency dot */}
                <span className={`w-2.5 h-2.5 rounded-full shrink-0 shadow-sm ${cfg.dot}`} style={{boxShadow: `0 0 6px var(--tw-shadow-color)`}} />

                {/* Date */}
                <div className="shrink-0 text-center min-w-[70px]">
                  <span className={`text-[11px] font-bold font-mono ${cfg.color}`}>
                    {new Date(deadline.date + "T00:00:00").toLocaleDateString(undefined, { month: "short", day: "numeric" })}
                  </span>
                  <span className="block text-[9px] text-slate-500 font-mono">
                    {new Date(deadline.date + "T00:00:00").getFullYear()}
                  </span>
                </div>

                <div className="h-8 w-px bg-dark-border" />

                {/* Label + category */}
                <div className="flex-1 min-w-0">
                  <p className="text-white text-xs font-medium truncate leading-snug">{deadline.label}</p>
                  <p className="text-slate-500 text-[10px] font-mono mt-0.5">{deadline.category}</p>
                </div>

                {/* Days badge */}
                <div className={`shrink-0 px-2.5 py-1 rounded-lg border text-[10px] font-mono font-bold ${cfg.bg} ${cfg.border} ${cfg.color}`}>
                  {deadline.daysUntil === null ? "—" :
                    deadline.daysUntil < 0 ? `${Math.abs(deadline.daysUntil)}d ago` :
                    deadline.daysUntil === 0 ? "Today" :
                    `${deadline.daysUntil}d`}
                </div>

                {/* Expand icon */}
                {isOpen ? <ChevronUp className="w-3.5 h-3.5 text-slate-500 shrink-0" /> : <ChevronDown className="w-3.5 h-3.5 text-slate-500 shrink-0" />}
              </button>

              <AnimatePresence>
                {isOpen && (
                  <motion.div
                    initial={{ height: 0, opacity: 0 }}
                    animate={{ height: "auto", opacity: 1 }}
                    exit={{ height: 0, opacity: 0 }}
                    transition={{ duration: 0.2 }}
                    className="overflow-hidden"
                    id={`deadline-context-${idx}`}
                  >
                    <div className="px-4 pb-4 pt-1 border-t border-dark-border/60">
                      <p className="text-[10px] text-slate-400 font-mono uppercase tracking-wider mb-2">Document Context</p>
                      <p className="text-slate-300 text-xs leading-relaxed italic bg-dark-bg/50 px-3 py-2.5 rounded-lg border border-dark-border/40">
                        "…{deadline.rawText}…"
                      </p>
                      <div className={`mt-3 inline-flex items-center gap-1.5 px-2.5 py-1 rounded-lg text-[10px] font-mono font-bold border ${cfg.bg} ${cfg.border} ${cfg.color}`}>
                        {cfg.icon}
                        {cfg.label} — {
                          deadline.daysUntil === null ? "Date unclear" :
                          deadline.daysUntil < 0 ? `${Math.abs(deadline.daysUntil)} days overdue` :
                          deadline.daysUntil === 0 ? "Due today" :
                          `${deadline.daysUntil} days remaining`
                        }
                      </div>
                    </div>
                  </motion.div>
                )}
              </AnimatePresence>
            </motion.div>
          );
        })}
      </div>

      <p className="text-[10px] text-slate-500 font-mono text-center pt-2">
        ⚠️ Deadline detection uses pattern matching. Verify critical dates against the original document.
      </p>
    </div>
  );
}
