import React, { useState } from "react";
import { HistoryItem } from "../types";
import { 
  Plus, 
  Trash2, 
  FileText, 
  Key, 
  Briefcase, 
  Shield, 
  Scale, 
  Clock,
  Search
} from "lucide-react";

interface HistorySidebarProps {
  history: HistoryItem[];
  activeId: string | null;
  onSelectItem: (id: string) => void;
  onDeleteItem: (id: string) => void;
  onNewAnalysis: () => void;
}

export default function HistorySidebar({
  history,
  activeId,
  onSelectItem,
  onDeleteItem,
  onNewAnalysis
}: HistorySidebarProps) {
  const [searchQuery, setSearchQuery] = useState("");
  const getDocIcon = (type: string) => {
    switch (type) {
      case "rent":
        return <Key className="w-4 h-4 text-amber-400" id="icon-rent" />;
      case "employment":
        return <Briefcase className="w-4 h-4 text-indigo-400" id="icon-employment" />;
      case "insurance":
        return <Shield className="w-4 h-4 text-emerald-400" id="icon-insurance" />;
      default:
        return <FileText className="w-4 h-4 text-slate-400" id="icon-general" />;
    }
  };

  const formatDate = (isoString: string) => {
    try {
      const date = new Date(isoString);
      return date.toLocaleDateString(undefined, { 
        month: "short", 
        day: "numeric",
        hour: "2-digit",
        minute: "2-digit"
      });
    } catch {
      return isoString;
    }
  };

  return (
    <div className="w-full bg-dark-surface flex flex-col h-full select-none text-slate-200" id="history-sidebar-container">
      {/* Brand Header */}
      <div className="p-5 border-b border-dark-border flex items-center justify-between bg-dark-surface/40" id="sidebar-header">
        <div className="flex items-center gap-3" id="sidebar-brand">
          <div className="bg-gradient-to-br from-indigo-500 to-purple-600 p-2 rounded-xl text-white shadow-md shadow-indigo-500/20 animate-pulse" id="logo-badge">
            <Scale className="w-5 h-5" />
          </div>
          <div>
            <h1 className="font-sans font-bold text-lg text-white tracking-tight leading-none" id="brand-title">
              Legal<span className="text-indigo-400">Lens</span>
            </h1>
            <span className="text-[9px] text-slate-400 font-mono tracking-widest block mt-1" id="brand-tagline">AI CONTRACT GUARDIAN</span>
          </div>
        </div>
      </div>

      {/* New Analysis Button */}
      <div className="p-4 border-b border-dark-border bg-dark-surface/20" id="new-analysis-container">
        <button
          onClick={onNewAnalysis}
          className="w-full bg-gradient-to-r from-indigo-600 to-purple-600 hover:from-indigo-500 hover:to-purple-500 text-white font-sans font-semibold text-xs py-3 px-4 rounded-xl flex items-center justify-center gap-2 shadow-lg shadow-indigo-900/40 hover:shadow-indigo-500/30 transition duration-300 cursor-pointer border-0"
          id="btn-new-analysis"
        >
          <Plus className="w-4 h-4" />
          Analyze New Document
        </button>
      </div>

      {/* Search Bar */}
      <div className="px-4 pb-3 pt-1 border-b border-dark-border/60 bg-dark-surface/10" id="sidebar-search-container">
        <div className="relative flex items-center">
          <Search className="w-3.5 h-3.5 text-slate-500 absolute left-3" />
          <input
            type="text"
            value={searchQuery}
            onChange={(e) => setSearchQuery(e.target.value)}
            placeholder="Search documents..."
            className="w-full bg-dark-bg/50 border border-dark-border/85 rounded-xl pl-9 pr-3 py-2 text-xs text-white placeholder-slate-500 focus:outline-none focus:border-indigo-500/80 transition"
            id="sidebar-search-input"
          />
        </div>
      </div>

      {/* History List */}
      <div className="flex-1 overflow-y-auto p-4 space-y-2.5 bg-dark-bg/25" id="history-items-list">
        <div className="flex items-center gap-1.5 text-[10px] text-slate-400 font-mono font-semibold px-1 uppercase tracking-wider mb-2" id="history-section-title">
          <Clock className="w-3.5 h-3.5" />
          Recent Analyses ({history.length})
        </div>

        {(() => {
          const filtered = history.filter(item => 
            item.title.toLowerCase().includes(searchQuery.toLowerCase()) ||
            item.documentText.toLowerCase().includes(searchQuery.toLowerCase())
          );

          if (filtered.length === 0) {
            return (
              <div className="text-center py-10 px-4 border border-dashed border-dark-border rounded-xl text-slate-500 text-xs" id="empty-history-placeholder">
                {searchQuery ? "No matches found." : "No previous analyses. Your scanned documents will appear here."}
              </div>
            );
          }

          return filtered.map((item) => {
            const isActive = item.id === activeId;
            return (
              <div
                key={item.id}
                className={`group relative flex items-start gap-3 p-3.5 rounded-xl border transition-all duration-300 cursor-pointer ${
                  isActive
                    ? "bg-dark-card border-indigo-500 text-white glow-indigo shadow-md"
                    : "bg-dark-card/40 hover:bg-dark-card/85 border-dark-border/60 hover:border-dark-border text-slate-300"
                }`}
                onClick={() => onSelectItem(item.id)}
                id={`history-item-${item.id}`}
              >
                <div className="mt-0.5" id={`icon-wrapper-${item.id}`}>{getDocIcon(item.documentType)}</div>
                
                <div className="flex-1 min-w-0 pr-6" id={`text-wrapper-${item.id}`}>
                  <h4 className={`font-sans text-xs truncate leading-snug ${isActive ? "font-bold text-white" : "font-medium text-slate-200"}`} id={`title-${item.id}`}>
                    {item.title || "Untitled Document"}
                  </h4>
                  <p className="text-[9px] text-slate-400 mt-1.5 font-mono flex items-center gap-1.5" id={`date-${item.id}`}>
                    {formatDate(item.timestamp)}
                    <span className={`inline-block w-1.5 h-1.5 rounded-full ${
                      item.analysis?.documentSummary?.overallRiskRating === "High Risk"
                        ? "bg-red-500 shadow-sm shadow-red-500/50"
                        : item.analysis?.documentSummary?.overallRiskRating === "Medium Risk"
                        ? "bg-amber-500 shadow-sm shadow-amber-500/50"
                        : "bg-emerald-500 shadow-sm shadow-emerald-500/50"
                    }`} />
                  </p>
                </div>

                <button
                  onClick={(e) => {
                    e.stopPropagation();
                    onDeleteItem(item.id);
                  }}
                  className="absolute right-2 top-1/2 -translate-y-1/2 p-1.5 rounded-lg hover:bg-red-500/20 hover:text-red-400 text-slate-500 opacity-0 group-hover:opacity-100 transition-all duration-200 cursor-pointer"
                  title="Delete analysis"
                  id={`btn-delete-${item.id}`}
                >
                  <Trash2 className="w-3.5 h-3.5" />
                </button>
              </div>
            );
          })
        })()}
      </div>

      {/* User Info / Status Footer */}
      <div className="p-4 border-t border-dark-border bg-dark-surface/60 text-[10px] text-slate-400 font-mono" id="sidebar-footer">
        <div className="flex items-center justify-between" id="footer-status-row">
          <span>AI Shield Protocol</span>
          <span className="flex items-center gap-1.5 text-emerald-400 font-semibold">
            <span className="w-1.5 h-1.5 bg-emerald-500 rounded-full animate-pulse shadow-sm shadow-emerald-400"></span>
            Optimal
          </span>
        </div>
      </div>
    </div>
  );
}
