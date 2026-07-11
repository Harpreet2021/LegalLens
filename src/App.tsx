import React, { useState, useEffect } from "react";
import HistorySidebar from "./components/HistorySidebar";
import DocumentAnalyzer from "./components/DocumentAnalyzer";
import { HistoryItem, AnalysisResult } from "./types";
import { Scale } from "lucide-react";
import { SAMPLE_DOCUMENTS } from "./data/samples";
import { MOCK_ANALYSES } from "./data/mockAnalyses";

export default function App() {
  const [history, setHistory] = useState<HistoryItem[]>([]);
  const [activeId, setActiveId] = useState<string | null>(null);
  const [isLoaded, setIsLoaded] = useState(false);

  // Load history from localStorage on mount
  useEffect(() => {
    try {
      const stored = localStorage.getItem("legallens_history_v1");
      if (stored) {
        const parsed = JSON.parse(stored);
        if (Array.isArray(parsed) && parsed.length > 0) {
          const validHistory = parsed.filter(
            (item) => item && item.id && item.analysis && item.analysis.documentSummary
          );
          if (validHistory.length > 0) {
            setHistory(validHistory);
            setActiveId(validHistory[0].id);
            setIsLoaded(true);
            return;
          }
        }
      }

      setHistory([]);
      setActiveId(null);
    } catch (err) {
      console.error("Failed to load history from localStorage", err);
    } finally {
      setIsLoaded(true);
    }
  }, []);


  // Save history to localStorage whenever it changes
  useEffect(() => {
    if (!isLoaded) return;
    try {
      localStorage.setItem("legallens_history_v1", JSON.stringify(history));
    } catch (err) {
      console.error("Failed to save history to localStorage", err);
    }
  }, [history, isLoaded]);

  // Handle saving a new analyzed contract to history
  const handleSaveAnalysis = (
    title: string,
    text: string,
    type: "rent" | "employment" | "insurance" | "general",
    analysis: AnalysisResult
  ) => {
    const newItem: HistoryItem = {
      id: "scan-" + Date.now() + "-" + Math.random().toString(36).substr(2, 4),
      title,
      documentText: text,
      documentType: type,
      timestamp: new Date().toISOString(),
      analysis
    };

    setHistory((prev) => [newItem, ...prev]);
    setActiveId(newItem.id);
  };

  // Select an item from history
  const handleSelectItem = (id: string) => {
    setActiveId(id || null);
  };

  // Delete an item from history
  const handleDeleteItem = (id: string) => {
    setHistory((prev) => {
      const updated = prev.filter((item) => item.id !== id);
      // If we deleted the active item, fallback to the next available, or null
      if (activeId === id) {
        if (updated.length > 0) {
          setActiveId(updated[0].id);
        } else {
          setActiveId(null);
        }
      }
      return updated;
    });
  };

  const [resetKey, setResetKey] = useState(0);

  // Clear current active contract to show the uploader screen
  const handleNewAnalysis = () => {
    setActiveId(null);
    setResetKey(prev => prev + 1);
  };

  const activeItem = history.find((item) => item.id === activeId) || null;

  if (!isLoaded) {
    return (
      <div className="min-h-screen bg-dark-bg flex flex-col items-center justify-center text-slate-400 font-mono text-xs select-none">
        <div className="relative w-16 h-16 mb-4">
          <div className="absolute inset-0 rounded-full border border-indigo-500/10 animate-ping"></div>
          <div className="absolute inset-1 rounded-full border-2 border-slate-800 border-t-indigo-500 animate-spin"></div>
          <div className="absolute inset-3 bg-dark-surface border border-dark-border rounded-full flex items-center justify-center text-indigo-400 shadow-md">
            <Scale className="w-5 h-5 animate-pulse" />
          </div>
        </div>
        <span>Powering up LegalLens engines...</span>
      </div>
    );
  }

  return (
    <div className="flex h-screen overflow-hidden bg-dark-bg text-slate-100" id="app-root">
      {/* 1. Sidebar Panel - fixed height, scrolls independently */}
      <div className="flex-none h-full overflow-y-auto border-r border-dark-border" id="sidebar-scroll-wrapper" style={{width: "280px"}}>
        <HistorySidebar
          history={history}
          activeId={activeId}
          onSelectItem={handleSelectItem}
          onDeleteItem={handleDeleteItem}
          onNewAnalysis={handleNewAnalysis}
        />
      </div>

      {/* 2. Main Analysis Workspace - scrolls independently */}
      <div className="flex-1 min-w-0 overflow-y-auto bg-dark-bg" id="main-workspace-container">
        <DocumentAnalyzer
          key={`analyzer-${activeId || "new"}-${resetKey}`}
          onSaveAnalysis={handleSaveAnalysis}
          activeItem={activeItem}
          onSelectHistoryItem={handleSelectItem}
        />
      </div>
    </div>
  );
}
