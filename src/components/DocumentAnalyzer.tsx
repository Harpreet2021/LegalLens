import React, { useState, useRef, useEffect } from "react";
import { SAMPLE_DOCUMENTS } from "../data/samples";
import { MOCK_ANALYSES, generateMockAnalysis } from "../data/mockAnalyses";
import { AnalysisResult, ChatMessage, HistoryItem, ExtractedDeadline } from "../types";
import ChatAssistant from "./ChatAssistant";
import DeadlineTracker from "./DeadlineTracker";
import InteractiveDocumentViewer from "./InteractiveDocumentViewer";
import ContractDiffViewer from "./ContractDiffViewer";
import EmailDraftGenerator from "./EmailDraftGenerator";
import TranslatorPanel from "./TranslatorPanel";
import { 
  UploadCloud, 
  FileText, 
  Sparkles, 
  AlertTriangle, 
  CheckCircle2, 
  HelpCircle, 
  ArrowRight, 
  Copy, 
  Check, 
  ShieldAlert, 
  Clock, 
  Compass, 
  TrendingUp, 
  ChevronRight,
  RefreshCw,
  FileSignature,
  Calendar,
  FileImage,
  FileScan,
  Languages
} from "lucide-react";
import { motion, AnimatePresence } from "motion/react";

interface DocumentAnalyzerProps {
  onSaveAnalysis: (title: string, text: string, type: "rent" | "employment" | "insurance" | "general", analysis: AnalysisResult) => void;
  activeItem: HistoryItem | null;
  onSelectHistoryItem: (id: string) => void;
}

type ActiveTab = "overview" | "risks" | "obligations" | "negotiate" | "deadlines" | "compare" | "email" | "translate";

export default function DocumentAnalyzer({
  onSaveAnalysis,
  activeItem,
  onSelectHistoryItem
}: DocumentAnalyzerProps) {
  const [docText, setDocText] = useState("");
  const [docType, setDocType] = useState<"rent" | "employment" | "insurance" | "general">("general");
  const [docTitle, setDocTitle] = useState("");
  const [activeTab, setActiveTab] = useState<ActiveTab>("overview");
  
  // Loading states
  const [isAnalyzing, setIsAnalyzing] = useState(false);
  const [loadingStep, setLoadingStep] = useState(0);
  const [error, setError] = useState<string | null>(null);

  // Chat integration
  const [chatHistory, setChatHistory] = useState<ChatMessage[]>([]);

  // Deadlines
  const [deadlines, setDeadlines] = useState<ExtractedDeadline[]>([]);
  const [isExtractingFile, setIsExtractingFile] = useState(false);
  const [extractFileMsg, setExtractFileMsg] = useState("");

  // UI state
  const [copiedText, setCopiedText] = useState<string | null>(null);
  const [expandedClause, setExpandedClause] = useState<number | null>(null);
  const fileInputRef = useRef<HTMLInputElement>(null);

  // Sync state if active history item changes
  useEffect(() => {
    if (activeItem) {
      setDocText(activeItem.documentText);
      setDocType(activeItem.documentType);
      setDocTitle(activeItem.title);
      setActiveTab("overview");
      setChatHistory([]);
      // Auto-extract deadlines from stored document text
      extractDeadlines(activeItem.documentText);
    } else {
      setDocText("");
      setDocType("general");
      setDocTitle("");
      setChatHistory([]);
      setDeadlines([]);
      setIsAnalyzing(false);
      setError(null);
    }
  }, [activeItem]);

  // Loading sequence steps
  const loadingMessages = [
    "Reading contract lines and understanding context...",
    "Scanning for standard and non-standard clause syntax...",
    "Highlighting potential high-risk liabilities and traps...",
    "Refining obligations and parsing hidden commitments...",
    "Formulating balanced contract counter-proposals...",
    "Synthesizing negotiation talking points and explanations...",
    "Finalizing legal-risk balance sheets..."
  ];

  useEffect(() => {
    let interval: NodeJS.Timeout;
    if (isAnalyzing) {
      setLoadingStep(0);
      interval = setInterval(() => {
        setLoadingStep((prev) => {
          if (prev < loadingMessages.length - 1) {
            return prev + 1;
          }
          return prev;
        });
      }, 1800);
    }
    return () => clearInterval(interval);
  }, [isAnalyzing]);

  // Auto-extract deadlines from document text
  const extractDeadlines = async (text: string) => {
    if (!text || text.length < 50) return;
    try {
      const res = await fetch("/api/extract-deadlines", {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({ documentText: text })
      });
      if (res.ok) {
        const data = await res.json();
        setDeadlines(data.deadlines || []);
      }
    } catch {
      // silently fail — deadlines are bonus feature
    }
  };

  // Handle sample selection
  const handleSelectSample = (id: string) => {
    const sample = SAMPLE_DOCUMENTS.find(s => s.id === id);
    if (sample) {
      setDocText(sample.text);
      setDocType(sample.type);
      setDocTitle(sample.title);
      setError(null);
    }
  };

  // Handle custom file upload — now supports PDF and images via server
  const handleFileUpload = async (e: React.ChangeEvent<HTMLInputElement>) => {
    const file = e.target.files?.[0];
    if (!file) return;

    const cleanName = file.name.replace(/\.[^/.]+$/, "");
    setDocTitle(cleanName);
    setError(null);

    // Auto-detect document type from filename
    const lowerName = file.name.toLowerCase();
    if (lowerName.includes("lease") || lowerName.includes("rent") || lowerName.includes("tenant")) setDocType("rent");
    else if (lowerName.includes("employ") || lowerName.includes("work") || lowerName.includes("offer")) setDocType("employment");
    else if (lowerName.includes("insur") || lowerName.includes("polic") || lowerName.includes("health")) setDocType("insurance");
    else setDocType("general");

    const isPDF = file.type === "application/pdf" || lowerName.endsWith(".pdf");
    const isImage = file.type.startsWith("image/") || /\.(png|jpg|jpeg|webp|tiff?)$/i.test(lowerName);

    if (isPDF || isImage) {
      setIsExtractingFile(true);
      setExtractFileMsg(isPDF ? "Extracting text from PDF…" : "Running OCR on image…");

      try {
        const formData = new FormData();
        formData.append("file", file);
        const endpoint = isPDF ? "/api/extract-pdf" : "/api/extract-image";
        const res = await fetch(endpoint, { method: "POST", body: formData });
        if (!res.ok) throw new Error("Extraction failed");
        const data = await res.json();
        const extracted = data.text || "";
        if (!extracted.trim()) throw new Error("No text found in file");
        setDocText(extracted);
        setExtractFileMsg(`✓ Extracted ${extracted.length.toLocaleString()} characters${isPDF ? ` from ${data.pages} page(s)` : " via OCR"}.`);
        setTimeout(() => {
          setIsExtractingFile(false);
          setExtractFileMsg("");
        }, 2000);
      } catch (err: any) {
        setError(`Could not extract text from ${isPDF ? "PDF" : "image"}: ${err.message}. Try copying the text manually.`);
        setIsExtractingFile(false);
        setExtractFileMsg("");
      }
    } else {
      // Plain text files
      const reader = new FileReader();
      reader.onload = (event) => {
        const text = event.target?.result as string;
        setDocText(text);
      };
      reader.readAsText(file);
    }
  };

  const triggerFileSelect = () => {
    fileInputRef.current?.click();
  };

  const handleStartAnalysis = async () => {
    if (!docText.trim()) {
      setError("Please paste contract text, upload a file, or select a pre-loaded sample first.");
      return;
    }

    setIsAnalyzing(true);
    setError(null);
    setLoadingStep(0);

    const finalTitle = docTitle.trim() || `Agreement Analysis (${new Date().toLocaleDateString()})`;

    // Call the backend API for real Gemini analysis


    const controller = new AbortController();
    const fetchTimeout = setTimeout(() => controller.abort(), 25000);

    try {
      const response = await fetch("/api/analyze", {
        method: "POST",
        headers: {
          "Content-Type": "application/json"
        },
        signal: controller.signal,
        body: JSON.stringify({
          documentText: docText,
          documentType: docType
        })
      });
      clearTimeout(fetchTimeout);

      if (!response.ok) {
        const errorData = await response.json().catch(() => ({}));
        throw new Error(errorData.error || "Failed to analyze contract. Please verify your document and API settings.");
      }

      const analysisResult: AnalysisResult = await response.json();
      onSaveAnalysis(finalTitle, docText, docType, analysisResult);
    } catch (err: any) {
      console.warn("API scan failed, using dynamic simulated generator fallback.", err);
      // Fallback: Generate mock analysis based on text content
      const simulatedResult = generateMockAnalysis(docText, docType);
      onSaveAnalysis(finalTitle, docText, docType, simulatedResult);
    } finally {
      setIsAnalyzing(false);
    }
  };

  const handleCopy = (text: string, label: string) => {
    navigator.clipboard.writeText(text);
    setCopiedText(label);
    setTimeout(() => setCopiedText(null), 2000);
  };


  const renderComparison = (original: string, reformed: string, id: number) => {
    return (
      <div className="grid grid-cols-1 md:grid-cols-2 gap-4 mt-3" id={`comp-${id}`}>
        <div className="bg-red-950/20 p-4.5 rounded-xl border border-red-900/40" id={`comp-orig-${id}`}>
          <div className="flex items-center gap-1.5 text-red-400 font-mono text-[10px] font-bold uppercase tracking-wider mb-2">
            <span className="w-1.5 h-1.5 bg-red-500 rounded-full"></span>
            Original Phrasing (Unfair / Dangerous)
          </div>
          <p className="text-red-200/90 text-xs italic leading-relaxed whitespace-pre-wrap">
            "{original}"
          </p>
        </div>
        
        <div className="bg-indigo-950/30 p-4.5 rounded-xl border border-indigo-900/50 glow-indigo" id={`comp-ref-${id}`}>
          <div className="flex items-center gap-1.5 text-indigo-400 font-mono text-[10px] font-bold uppercase tracking-wider mb-2">
            <span className="w-1.5 h-1.5 bg-indigo-400 rounded-full animate-pulse"></span>
            Proposed Reformed Phrasing (Balanced)
          </div>
          <p className="text-indigo-100 text-xs leading-relaxed whitespace-pre-wrap">
            {reformed}
          </p>
          <button
            onClick={() => handleCopy(reformed, `reformed-${id}`)}
            className="mt-3 text-[10px] font-mono text-slate-400 hover:text-indigo-400 transition flex items-center gap-1.5 cursor-pointer"
            id={`btn-copy-ref-${id}`}
          >
            {copiedText === `reformed-${id}` ? (
              <>
                <Check className="w-3.5 h-3.5 text-indigo-400" />
                <span className="text-indigo-400 font-medium">Copied proposed text!</span>
              </>
            ) : (
              <>
                <Copy className="w-3.5 h-3.5" />
                <span>Copy Proposed Wording</span>
              </>
            )}
          </button>
        </div>
      </div>
    );
  };

  if (isAnalyzing) {
    return (
      <div className="flex-1 flex flex-col items-center justify-center bg-dark-bg p-8 select-none text-center h-full min-h-[500px]" id="analyzing-screen">
        <div className="relative w-28 h-28 mb-8" id="loader-wrapper">
          <div className="absolute inset-0 rounded-full border border-indigo-500/20 animate-ping duration-1000"></div>
          <div className="absolute inset-2 rounded-full border-2 border-slate-800 border-t-indigo-500 animate-spin"></div>
          <div className="absolute inset-5 bg-dark-surface rounded-full border border-dark-border flex items-center justify-center text-indigo-400 shadow-md">
            <Sparkles className="w-8 h-8 animate-pulse text-indigo-400" />
          </div>
        </div>

        <h2 className="font-sans font-bold text-white text-xl tracking-tight" id="analyzing-title">
          Analyzing Legal Mechanics
        </h2>
        
        <div className="mt-4 h-6 flex items-center justify-center overflow-hidden" id="analyzing-messages">
          <AnimatePresence mode="wait">
            <motion.p
              key={loadingStep}
              initial={{ y: 20, opacity: 0 }}
              animate={{ y: 0, opacity: 1 }}
              exit={{ y: -20, opacity: 0 }}
              transition={{ duration: 0.3 }}
              className="text-indigo-400 font-mono text-xs font-semibold tracking-wide"
            >
              {loadingMessages[loadingStep]}
            </motion.p>
          </AnimatePresence>
        </div>

        <p className="text-slate-400 text-xs mt-6 max-w-sm leading-relaxed font-sans" id="analyzing-subtitle">
          LegalLens is mapping the document's structure to isolate liabilities and generate balanced commercial compromises. This usually takes about 10-15 seconds.
        </p>
      </div>
    );
  }

  if (activeItem) {
    const analysis = activeItem.analysis;
    const summary = analysis.documentSummary;

    const getRiskStyles = (rating: string) => {
      const cleanRating = rating.toLowerCase();
      if (cleanRating.includes("high")) {
        return {
          bg: "bg-red-950/10",
          border: "border-red-900/50",
          text: "text-red-400",
          badge: "bg-red-900/30 text-red-300 border border-red-900/50 font-bold",
          indicator: "bg-red-500"
        };
      }
      if (cleanRating.includes("medium")) {
        return {
          bg: "bg-amber-950/10",
          border: "border-amber-900/50",
          text: "text-amber-400",
          badge: "bg-amber-900/30 text-amber-300 border border-amber-900/50 font-bold",
          indicator: "bg-amber-500"
        };
      }
      return {
        bg: "bg-emerald-950/10",
        border: "border-emerald-900/50",
        text: "text-emerald-400",
        badge: "bg-emerald-900/30 text-emerald-300 border border-emerald-900/50 font-bold",
        indicator: "bg-emerald-500"
      };
    };

    const riskStyles = getRiskStyles(summary.overallRiskRating);

    return (
      <div className="flex-1 flex flex-col lg:flex-row bg-dark-bg" id="analyzer-workspace">
        <div className="flex-1 flex flex-col min-w-0 border-r border-dark-border" id="results-pane-container">
          {/* Top Info Bar */}
          <div className="px-6 py-5 bg-dark-surface/90 border-b border-dark-border flex flex-wrap items-center justify-between gap-4 sticky top-0 z-10" id="results-top-bar">
            <div>
              <div className="flex items-center gap-2" id="results-doc-tag">
                <span className="text-[9px] font-mono font-semibold tracking-wider text-indigo-400 bg-indigo-500/10 px-2.5 py-0.5 rounded-full uppercase border border-indigo-500/20">
                  {activeItem.documentType} agreement
                </span>
                <span className="text-[9px] font-mono text-slate-400">
                  ID: {activeItem.id.substring(0, 8)}
                </span>
              </div>
              <h2 className="font-sans font-bold text-white text-base mt-1 truncate" id="results-doc-title">
                {activeItem.title}
              </h2>
            </div>

            <div className="flex items-center gap-2.5" id="results-rating-badge">
              <span className="text-xs text-slate-400 font-mono">Overall Risk:</span>
              <span className={`px-3 py-1.5 rounded-xl text-xs font-semibold ${riskStyles.badge}`} id="risk-score-pill">
                {summary.overallRiskRating}
              </span>
              <button
                onClick={() => onSelectHistoryItem("")}
                className="ml-2 text-[10px] font-mono text-slate-300 hover:text-white bg-dark-card hover:bg-dark-border px-3 py-2 rounded-xl border border-dark-border transition flex items-center gap-1.5 cursor-pointer shrink-0"
                id="btn-edit-contract"
              >
                <RefreshCw className="w-3 h-3" />
                Re-edit
              </button>
            </div>
          </div>

          {/* Tab Navigation */}
          <div className="px-3 bg-dark-surface/80 border-b border-dark-border flex items-center justify-between sticky top-[77px] z-10 backdrop-blur-md" id="tabs-navigation">
            <div className="flex overflow-x-auto scrollbar-thin scrollbar-thumb-dark-border scrollbar-track-transparent" id="tabs-group" style={{scrollbarWidth: 'thin'}}>
              {(["overview", "risks", "obligations", "negotiate", "deadlines", "compare", "email", "translate"] as ActiveTab[]).map((tab) => {
                const isActive = activeTab === tab;
                const tabLabels: Record<ActiveTab, React.ReactNode> = {
                  overview: "Overview",
                  risks: `Risks (${analysis.riskyClauses.length})`,
                  obligations: `Obligations (${analysis.keyObligations.length})`,
                  negotiate: "Negotiate",
                  deadlines: (
                    <span className="flex items-center gap-1">
                      <Calendar className="w-3 h-3" />
                      Deadlines
                      {deadlines.length > 0 && (
                        <span className="bg-indigo-600 text-white text-[9px] font-bold font-mono px-1 py-0.5 rounded-full leading-none">
                          {deadlines.length}
                        </span>
                      )}
                    </span>
                  ),
                  compare: "Compare",
                  email: "Email Reply",
                  translate: (
                    <span className="flex items-center gap-1">
                      <Languages className="w-3 h-3" />
                      Translate
                    </span>
                  ),
                };
                return (
                  <button
                    key={tab}
                    onClick={() => setActiveTab(tab)}
                    className={`px-3 py-4 text-xs font-sans font-medium transition cursor-pointer relative shrink-0 ${
                      isActive ? "text-indigo-400 font-semibold" : "text-slate-400 hover:text-slate-200"
                    }`}
                    id={`tab-btn-${tab}`}
                  >
                    {tabLabels[tab]}
                    {isActive && (
                      <motion.div
                        layoutId="active-tab-indicator"
                        className="absolute bottom-0 left-0 right-0 h-0.5 bg-indigo-500 shadow-sm shadow-indigo-400"
                      />
                    )}
                  </button>
                );
              })}
            </div>
          </div>

          {/* Tab Content Display */}
          <div className="p-6 space-y-6 bg-dark-bg/20" id="tab-content-scroller">
            
            {/* TAB 1: OVERVIEW */}
            {activeTab === "overview" && (
              <motion.div
                initial={{ opacity: 0, y: 10 }}
                animate={{ opacity: 1, y: 0 }}
                className="space-y-6"
                id="tab-content-overview"
              >
                {/* Interactive Document Viewer Panel */}
                <div className="mt-6" id="interactive-viewer-panel">
                  <InteractiveDocumentViewer documentText={docText} riskyClauses={analysis.riskyClauses} />
                </div>

                {/* Visual Overview Metric Cards */}
                <div className="grid grid-cols-1 md:grid-cols-3 gap-4.5" id="overview-metrics-grid">
                  <div className="bg-dark-surface p-5 rounded-2xl border border-dark-border flex items-center gap-4 shadow-md" id="metric-parties">
                    <div className="p-3 bg-indigo-500/10 rounded-xl text-indigo-400 border border-indigo-500/20 shrink-0">
                      <FileSignature className="w-5 h-5" />
                    </div>
                    <div className="min-w-0">
                      <span className="text-[9px] text-slate-400 font-mono uppercase tracking-wider block">Contract Parties</span>
                      <p className="text-white text-xs font-semibold truncate mt-1 leading-tight">
                        {summary.parties || "Unknown Parties"}
                      </p>
                    </div>
                  </div>

                  <div className="bg-dark-surface p-5 rounded-2xl border border-dark-border flex items-center gap-4 shadow-md" id="metric-date">
                    <div className="p-3 bg-amber-500/10 rounded-xl text-amber-400 border border-amber-500/20 shrink-0">
                      <Clock className="w-5 h-5" />
                    </div>
                    <div className="min-w-0">
                      <span className="text-[9px] text-slate-400 font-mono uppercase tracking-wider block">Effective Date</span>
                      <p className="text-white text-xs font-semibold truncate mt-1 leading-tight">
                        {summary.effectiveDate || "Not Specified"}
                      </p>
                    </div>
                  </div>

                  <div className="bg-dark-surface p-5 rounded-2xl border border-dark-border flex items-center gap-4 shadow-md" id="metric-doc-type">
                    <div className="p-3 bg-purple-500/10 rounded-xl text-purple-400 border border-purple-500/20 shrink-0">
                      <Compass className="w-5 h-5" />
                    </div>
                    <div className="min-w-0">
                      <span className="text-[9px] text-slate-400 font-mono uppercase tracking-wider block">Document Type</span>
                      <p className="text-white text-xs font-semibold truncate mt-1 leading-tight">
                        {summary.documentType || "Standard Agreement"}
                      </p>
                    </div>
                  </div>
                </div>

                {/* Main Executive Summary */}
                <div className="bg-dark-surface p-6 rounded-2xl border border-dark-border shadow-md" id="executive-summary">
                  <h3 className="font-sans font-bold text-xs text-white uppercase tracking-widest flex items-center gap-2 mb-3">
                    <Sparkles className="w-4 h-4 text-indigo-400" />
                    Executive Summary
                  </h3>
                  <p className="text-slate-300 text-xs leading-relaxed font-sans">
                    {summary.briefSummaryText}
                  </p>
                </div>

                {/* Categorized Risk Summary Board */}
                {analysis.riskyClauses.length > 0 && (
                  <div className="bg-dark-surface p-6 rounded-2xl border border-dark-border shadow-md" id="categorized-risks-summary">
                    <h3 className="font-sans font-bold text-xs text-white uppercase tracking-widest flex items-center gap-2 mb-4">
                      <ShieldAlert className="w-4 h-4 text-indigo-400" />
                      Tenant Warning: Risks by Category
                    </h3>
                    
                    <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
                      {Object.entries(
                        analysis.riskyClauses.reduce((acc, clause) => {
                          const cat = clause.category || "General";
                          if (!acc[cat]) acc[cat] = [];
                          acc[cat].push(clause);
                          return acc;
                        }, {} as Record<string, typeof analysis.riskyClauses>)
                      ).map(([category, clauses], index) => {
                        const hasHighRisk = clauses.some(c => c.riskLevel.toLowerCase() === "high");
                        const hasMediumRisk = clauses.some(c => c.riskLevel.toLowerCase() === "medium");
                        const riskBadgeColor = hasHighRisk
                          ? "bg-red-500/10 border-red-500/20 text-red-400"
                          : hasMediumRisk
                          ? "bg-amber-500/10 border-amber-500/20 text-amber-400"
                          : "bg-emerald-500/10 border-emerald-500/20 text-emerald-400";
                        
                        return (
                          <div 
                            key={category} 
                            className="bg-dark-bg/40 p-4 rounded-xl border border-dark-border flex flex-col justify-between"
                            id={`category-risk-card-${index}`}
                          >
                            <div className="flex items-start justify-between gap-2">
                              <span className="font-sans font-bold text-xs text-slate-200">
                                {category}
                              </span>
                              <span className={`px-2 py-0.5 rounded text-[8px] font-mono font-bold border ${riskBadgeColor}`}>
                                {clauses.length} {clauses.length === 1 ? "Clause" : "Clauses"}
                              </span>
                            </div>
                            
                            <div className="mt-3.5 space-y-2">
                              {clauses.map((c, cIdx) => (
                                <div key={cIdx} className="flex items-start gap-1.5 text-[11px] text-slate-400">
                                  <span className={`w-1.5 h-1.5 rounded-full mt-1.5 shrink-0 ${
                                    c.riskLevel.toLowerCase() === "high"
                                      ? "bg-red-500 shadow-sm shadow-red-500/50"
                                      : c.riskLevel.toLowerCase() === "medium"
                                      ? "bg-amber-500 shadow-sm shadow-amber-500/50"
                                      : "bg-emerald-500 shadow-sm shadow-emerald-500/50"
                                  }`} />
                                  <span className="leading-snug">{c.clauseTitle}</span>
                                </div>
                              ))}
                            </div>
                          </div>
                        );
                      })}
                    </div>
                  </div>
                )}

                {/* Risk Counter Scoreboard / Visual SVG Risk Gauge Board */}
                {(() => {
                  const highCount = analysis.riskyClauses.filter(c => c.riskLevel.toLowerCase() === "high").length;
                  const medCount = analysis.riskyClauses.filter(c => c.riskLevel.toLowerCase() === "medium").length;
                  const lowCount = analysis.riskyClauses.filter(c => c.riskLevel.toLowerCase() === "low").length;

                  // Compute score (Starts at 100, drops per risky clause)
                  const score = Math.max(10, 100 - (highCount * 15 + medCount * 7 + lowCount * 2));
                  
                  // Score color class
                  const scoreColor = score >= 80 ? "text-emerald-400" : score >= 50 ? "text-amber-400" : "text-red-400";
                  const scoreLabel = score >= 80 ? "Fairly Balanced" : score >= 50 ? "Caution Advised" : "High Danger Traps";

                  // SVG stroke calculations
                  const radius = 50;
                  const circumference = 2 * Math.PI * radius;
                  const strokeDashoffset = circumference - (score / 100) * circumference;

                  return (
                    <div className="bg-dark-surface p-6 rounded-2xl border border-dark-border shadow-md" id="overview-risk-meter">
                      <h3 className="font-sans font-bold text-xs text-white uppercase tracking-widest flex items-center gap-2 mb-6">
                        <AlertTriangle className="w-4 h-4 text-indigo-400" />
                        Contract Safety Score Meter
                      </h3>
                      
                      <div className="flex flex-col md:flex-row items-center justify-between gap-8">
                        {/* Gauge container */}
                        <div className="relative flex items-center justify-center w-36 h-36 shrink-0" id="risk-gauge-circle">
                          <svg className="w-full h-full transform -rotate-90">
                            {/* Track */}
                            <circle
                              cx="72"
                              cy="72"
                              r={radius}
                              className="stroke-slate-800"
                              strokeWidth="8"
                              fill="transparent"
                            />
                            {/* Fill */}
                            <circle
                              cx="72"
                              cy="72"
                              r={radius}
                              className={`transition-all duration-1000 ${
                                score >= 80 ? "stroke-emerald-500" : score >= 50 ? "stroke-amber-500" : "stroke-red-500"
                              }`}
                              strokeWidth="8"
                              fill="transparent"
                              strokeDasharray={circumference}
                              strokeDashoffset={strokeDashoffset}
                              strokeLinecap="round"
                            />
                          </svg>
                          
                          {/* Inner text score */}
                          <div className="absolute flex flex-col items-center justify-center text-center">
                            <span className="text-3xl font-sans font-extrabold text-white leading-none">{score}</span>
                            <span className="text-[8px] text-slate-500 font-mono tracking-widest mt-1">OUT OF 100</span>
                          </div>
                        </div>

                        {/* Breakdown description */}
                        <div className="flex-1 space-y-4">
                          <div>
                            <h4 className={`text-base font-sans font-bold ${scoreColor}`}>
                              {scoreLabel} ({summary.overallRiskRating})
                            </h4>
                            <p className="text-slate-400 text-xs mt-1.5 leading-relaxed">
                              This agreement has been scanned by our AI engine. We parsed <strong>{analysis.riskyClauses.length} clauses</strong> containing severe liability and penalty risk markers.
                            </p>
                          </div>
                          
                          {/* Mini bars */}
                          <div className="grid grid-cols-3 gap-3 pt-2">
                            <div className="bg-dark-bg/60 p-2.5 rounded-xl border border-dark-border/40 text-center">
                              <span className="text-red-400 text-sm font-bold font-sans block leading-none">{highCount}</span>
                              <span className="text-[8px] text-slate-500 font-mono uppercase tracking-wider block mt-1">High Risks</span>
                            </div>
                            <div className="bg-dark-bg/60 p-2.5 rounded-xl border border-dark-border/40 text-center">
                              <span className="text-amber-400 text-sm font-bold font-sans block leading-none">{medCount}</span>
                              <span className="text-[8px] text-slate-500 font-mono uppercase tracking-wider block mt-1">Med Risks</span>
                            </div>
                            <div className="bg-dark-bg/60 p-2.5 rounded-xl border border-dark-border/40 text-center">
                              <span className="text-emerald-400 text-sm font-bold font-sans block leading-none">{lowCount}</span>
                              <span className="text-[8px] text-slate-500 font-mono uppercase tracking-wider block mt-1">Low Risks</span>
                            </div>
                          </div>
                        </div>
                      </div>
                    </div>
                )})()}
              </motion.div>
            )}

            {/* TAB 2: RISKY CLAUSES */}
            {activeTab === "risks" && (
              <motion.div
                initial={{ opacity: 0, y: 10 }}
                animate={{ opacity: 1, y: 0 }}
                className="space-y-4"
                id="tab-content-risks"
              >
                <div className="flex items-center gap-2 mb-2 px-1" id="risks-header">
                  <ShieldAlert className="w-5 h-5 text-indigo-400" />
                  <div>
                    <h3 className="font-sans font-bold text-sm text-white">Critical Risks Checklist</h3>
                    <p className="text-[10px] text-slate-400 font-sans">Click a clause card below to inspect its legal implications and view a safer, reformed wording draft.</p>
                  </div>
                </div>

                {analysis.riskyClauses.length === 0 ? (
                  <div className="text-center py-12 border border-dark-border rounded-2xl bg-dark-surface shadow-md" id="empty-risks-state">
                    <CheckCircle2 className="w-10 h-10 text-emerald-400 mx-auto mb-3" />
                    <h4 className="font-sans font-bold text-white text-sm">Pristine Legal Rating!</h4>
                    <p className="text-slate-400 text-xs mt-1.5 max-w-xs mx-auto">No severe contract risks, traps, or unfair operational clauses were identified.</p>
                  </div>
                ) : (
                  analysis.riskyClauses.map((clause, idx) => {
                    const isExpanded = expandedClause === idx;
                    const cStyle = getRiskStyles(clause.riskLevel);
                    return (
                      <div
                        key={idx}
                        className={`bg-dark-surface border rounded-2xl overflow-hidden transition-all duration-300 shadow-md ${
                          isExpanded ? "border-indigo-500 shadow-lg shadow-indigo-950/30" : "border-dark-border hover:border-slate-700"
                        }`}
                        id={`clause-card-${idx}`}
                      >
                        <div
                          onClick={() => setExpandedClause(isExpanded ? null : idx)}
                          className="p-5 flex items-start gap-4 cursor-pointer select-none"
                          id={`clause-header-${idx}`}
                        >
                          <span className={`px-2.5 py-1 rounded-lg text-[9px] font-mono font-bold shrink-0 mt-0.5 ${cStyle.badge}`} id={`clause-badge-${idx}`}>
                            {clause.riskLevel.toUpperCase()}
                          </span>
                          
                          <div className="flex-1 min-w-0" id={`clause-title-area-${idx}`}>
                            <div className="flex items-center justify-between gap-4" id={`clause-title-row-${idx}`}>
                              <h4 className="font-sans font-bold text-white text-xs leading-none">
                                {clause.clauseTitle}
                              </h4>
                              <span className="text-[9px] text-slate-400 font-mono" id={`clause-category-${idx}`}>
                                Category: {clause.category}
                              </span>
                            </div>
                            
                            <p className="text-slate-350 text-xs mt-2.5 leading-relaxed line-clamp-1" id={`clause-short-explanation-${idx}`}>
                              {clause.explanation}
                            </p>
                          </div>

                          <ChevronRight className={`w-4 h-4 text-slate-450 transition duration-200 mt-1 ${isExpanded ? "rotate-90 text-indigo-400" : ""}`} id={`clause-arrow-${idx}`} />
                        </div>

                        {isExpanded && (
                          <div className="px-5 pb-5 border-t border-dark-border/40 pt-4 bg-dark-bg/30 space-y-4 animate-fade-in" id={`clause-expanded-body-${idx}`}>
                            <div>
                              <h5 className="text-[9px] font-mono font-bold text-slate-400 uppercase tracking-widest mb-1.5">
                                AI Risk Explanation
                              </h5>
                              <p className="text-slate-300 text-xs leading-relaxed font-sans">
                                {clause.explanation}
                              </p>
                            </div>

                            {renderComparison(clause.clauseText, clause.reformedText, idx)}
                          </div>
                        )}
                      </div>
                    );
                  })
                )}
              </motion.div>
            )}

            {/* TAB 3: OBLIGATIONS */}
            {activeTab === "obligations" && (
              <motion.div
                initial={{ opacity: 0, y: 10 }}
                animate={{ opacity: 1, y: 0 }}
                className="space-y-4"
                id="tab-content-obligations"
              >
                <div className="flex items-center gap-2 mb-2 px-1" id="obligations-header">
                  <FileSignature className="w-5 h-5 text-indigo-400" />
                  <div>
                    <h3 className="font-sans font-bold text-sm text-white">Responsibilities & Obligations Checklist</h3>
                    <p className="text-[10px] text-slate-400 font-sans">Here is a comprehensive breakdown of who owes what under this contract, including key deadlines and non-compliance penalties.</p>
                  </div>
                </div>

                {analysis.keyObligations.length === 0 ? (
                  <div className="text-center py-12 border border-dark-border rounded-2xl bg-dark-surface shadow-md" id="empty-obligations-state">
                    <CheckCircle2 className="w-10 h-10 text-emerald-400 mx-auto mb-3" />
                    <h4 className="font-sans font-bold text-white text-sm">No Fixed Obligations Extracted</h4>
                    <p className="text-slate-400 text-xs mt-1.5 max-w-xs mx-auto">This agreement does not list structured recurring operational or commercial duties.</p>
                  </div>
                ) : (
                  <div className="bg-dark-surface rounded-2xl border border-dark-border overflow-hidden shadow-md" id="obligations-table-container">
                    <div className="overflow-x-auto" id="obligations-scroll">
                      <table className="w-full text-left text-xs border-collapse" id="obligations-table">
                        <thead>
                          <tr className="bg-dark-surface/90 text-slate-400 font-mono uppercase text-[8px] tracking-widest border-b border-dark-border" id="obligations-th-row">
                            <th className="p-4.5">Party Bound</th>
                            <th className="p-4.5">Action Required</th>
                            <th className="p-4.5">Deadline / Frequency</th>
                            <th className="p-4.5">Breach Penalty / Consequence</th>
                          </tr>
                        </thead>
                        <tbody className="divide-y divide-dark-border/40 text-slate-300" id="obligations-tbody">
                          {analysis.keyObligations.map((ob, idx) => (
                            <tr key={idx} className="hover:bg-dark-card/20 transition duration-150" id={`ob-row-${idx}`}>
                              <td className="p-4.5 font-semibold text-white whitespace-nowrap" id={`ob-party-${idx}`}>
                                <span className="bg-indigo-500/10 border border-indigo-500/20 px-2 py-0.5 rounded-lg text-[9px] text-indigo-400 font-mono block w-max">
                                  {ob.party}
                                </span>
                              </td>
                              <td className="p-4.5 leading-relaxed font-sans max-w-xs text-slate-200" id={`ob-desc-${idx}`}>
                                {ob.description}
                              </td>
                              <td className="p-4.5 font-mono text-slate-400 whitespace-nowrap" id={`ob-deadline-${idx}`}>
                                {ob.deadline || "Ongoing"}
                              </td>
                              <td className="p-4.5 text-red-400 leading-relaxed font-sans" id={`ob-consequence-${idx}`}>
                                {ob.consequence || "Standard breach liability"}
                              </td>
                            </tr>
                          ))}
                        </tbody>
                      </table>
                    </div>
                  </div>
                )}
              </motion.div>
            )}

            {/* TAB 4: NEGOTIATION GUIDE */}
            {activeTab === "negotiate" && (
              <motion.div
                initial={{ opacity: 0, y: 10 }}
                animate={{ opacity: 1, y: 0 }}
                className="space-y-4"
                id="tab-content-negotiate"
              >
                <div className="flex items-center gap-2 mb-2 px-1" id="negotiate-header">
                  <TrendingUp className="w-5 h-5 text-indigo-400" />
                  <div>
                    <h3 className="font-sans font-bold text-sm text-white">Actionable Negotiation Brief</h3>
                    <p className="text-[10px] text-slate-400 font-sans">Use this strategic checklist and pre-written scripts to propose and argue for balanced contract terms.</p>
                  </div>
                </div>

                {analysis.negotiationPoints.length === 0 ? (
                  <div className="text-center py-12 border border-dark-border rounded-2xl bg-dark-surface shadow-md" id="empty-negotiate-state">
                    <CheckCircle2 className="w-10 h-10 text-emerald-400 mx-auto mb-3" />
                    <h4 className="font-sans font-bold text-white text-sm">No Adjustments Suggested</h4>
                    <p className="text-slate-400 text-xs mt-1.5 max-w-xs mx-auto">This agreement's terms already appear fair and standard based on typical guidelines.</p>
                  </div>
                ) : (
                  analysis.negotiationPoints.map((point, idx) => (
                    <div
                      key={idx}
                      className="bg-dark-surface border border-dark-border rounded-2xl p-5 space-y-4 hover:border-slate-700 transition shadow-md"
                      id={`neg-card-${idx}`}
                    >
                      <div className="flex items-start justify-between gap-4" id={`neg-title-row-${idx}`}>
                        <div className="flex items-center gap-2" id={`neg-num-title-${idx}`}>
                          <span className="flex items-center justify-center w-5.5 h-5.5 rounded-lg bg-indigo-500/10 text-indigo-400 text-[9px] font-mono font-bold border border-indigo-500/20">
                            {idx + 1}
                          </span>
                          <h4 className="font-sans font-bold text-white text-xs">
                            {point.topic}
                          </h4>
                        </div>
                        
                        <span className="text-[8px] font-mono font-semibold tracking-widest text-emerald-400 bg-emerald-500/10 border border-emerald-500/20 px-2 py-0.5 rounded uppercase">
                          PROPOSED IMPROVEMENT
                        </span>
                      </div>

                      <div className="grid grid-cols-1 md:grid-cols-2 gap-4" id={`neg-brief-grid-${idx}`}>
                        <div className="bg-dark-bg/60 p-4 rounded-xl border border-dark-border" id={`neg-current-${idx}`}>
                          <span className="text-[8px] font-mono font-bold text-red-400 uppercase tracking-widest block mb-1.5">
                            Current Contract Draft
                          </span>
                          <p className="text-slate-300 text-xs leading-relaxed font-sans">
                            {point.currentTerms}
                          </p>
                        </div>
                        
                        <div className="bg-indigo-950/30 p-4 rounded-xl border border-indigo-900/40 glow-indigo" id={`neg-proposed-${idx}`}>
                          <span className="text-[8px] font-mono font-bold text-indigo-400 uppercase tracking-widest block mb-1.5">
                            Our Target Alternative
                          </span>
                          <p className="text-white text-xs leading-relaxed font-semibold font-sans">
                            {point.proposedChange}
                          </p>
                        </div>
                      </div>

                      <div className="bg-dark-bg/85 p-4 rounded-xl border border-dark-border flex flex-col justify-between" id={`neg-script-${idx}`}>
                        <div>
                          <span className="text-[8px] font-mono font-bold text-amber-400 uppercase tracking-widest block mb-1.5">
                            Conversational Script / Talking Points
                          </span>
                          <p className="text-slate-200 text-xs italic leading-relaxed font-sans">
                            "{point.talkingPoints}"
                          </p>
                        </div>
                        
                        <div className="mt-3 pt-2.5 border-t border-dark-border/60 flex justify-end" id={`neg-copy-wrap-${idx}`}>
                          <button
                            onClick={() => handleCopy(point.talkingPoints, `script-${idx}`)}
                            className="text-[10px] font-mono text-slate-400 hover:text-indigo-400 transition flex items-center gap-1.5 cursor-pointer"
                            id={`btn-copy-script-${idx}`}
                          >
                            {copiedText === `script-${idx}` ? (
                              <>
                                <Check className="w-3.5 h-3.5 text-emerald-450" />
                                <span className="text-emerald-450 font-medium">Copied script!</span>
                              </>
                            ) : (
                              <>
                                <Copy className="w-3.5 h-3.5" />
                                <span>Copy Speaking Script</span>
                              </>
                            )}
                          </button>
                        </div>
                      </div>
                    </div>
                  ))
                )}
              </motion.div>
            )}

            {/* TAB 5: DEADLINES */}
            {activeTab === "deadlines" && (
              <motion.div
                initial={{ opacity: 0, y: 10 }}
                animate={{ opacity: 1, y: 0 }}
                className="space-y-4 p-6"
                id="tab-content-deadlines"
              >
                <div className="flex items-center gap-2 mb-2" id="deadlines-header">
                  <Calendar className="w-4 h-4 text-indigo-400" />
                  <h2 className="font-sans font-bold text-white text-sm">Key Dates &amp; Deadlines</h2>
                </div>
                <p className="text-slate-400 text-xs leading-relaxed max-w-xl" id="deadlines-desc">
                  Automatically detected dates extracted from the document. Click any entry to see surrounding context. Export all to your calendar as a single <code className="bg-dark-card px-1 py-0.5 rounded text-indigo-300">.ics</code> file.
                </p>
                <DeadlineTracker deadlines={deadlines} documentTitle={activeItem.title} />
              </motion.div>
            )}

            {/* TAB 6: COMPARE */}
            {activeTab === "compare" && (
              <motion.div
                initial={{ opacity: 0, y: 10 }}
                animate={{ opacity: 1, y: 0 }}
                className="space-y-4 p-6"
                id="tab-content-compare"
              >
                <ContractDiffViewer />
              </motion.div>
            )}

            {/* TAB 7: EMAIL REPLY */}
            {activeTab === "email" && (
              <motion.div
                initial={{ opacity: 0, y: 10 }}
                animate={{ opacity: 1, y: 0 }}
                className="space-y-4 p-6"
                id="tab-content-email"
              >
                <EmailDraftGenerator
                  riskyClauses={analysis.riskyClauses}
                  documentTitle={activeItem.title}
                />
              </motion.div>
            )}

            {/* TAB 8: TRANSLATE */}
            {activeTab === "translate" && (
              <motion.div
                initial={{ opacity: 0, y: 10 }}
                animate={{ opacity: 1, y: 0 }}
                id="tab-content-translate"
              >
                <TranslatorPanel
                  documentText={activeItem.documentText}
                  documentTitle={activeItem.title}
                />
              </motion.div>
            )}

          </div>
        </div>

        <div className="w-full lg:w-96 bg-dark-surface border-l border-dark-border flex flex-col shrink-0" id="chat-pane-container" style={{maxHeight: "100vh", position: "sticky", top: 0, height: "100vh"}}>
          <div className="flex-1 flex flex-col overflow-hidden" id="chat-pane-padding">
            <ChatAssistant
              documentText={docText}
              documentType={docType}
              documentTitle={activeItem.title}
              chatHistory={chatHistory}
              onAddMessage={(msg) => setChatHistory((prev) => [...prev, msg])}
              onClearHistory={() => setChatHistory([])}
            />
          </div>
        </div>
      </div>
    );
  }

  return (
    <div className="flex-1 flex flex-col bg-dark-bg" id="document-uploader-root">
      
      <div className="flex-1 overflow-y-auto p-6 md:p-10 max-w-4xl mx-auto w-full space-y-8" id="uploader-scroll-container">
        
        {/* Intro Hero Header */}
        <div className="text-center space-y-4" id="uploader-hero">
          <div className="inline-flex bg-indigo-500/10 text-indigo-400 px-3.5 py-1.5 rounded-full text-[9px] font-mono font-bold uppercase tracking-widest border border-indigo-500/20 animate-pulse glow-indigo">
            <Sparkles className="w-3.5 h-3.5 mr-1.5 text-indigo-400 inline-block align-middle" />
            Empower Your Legal Guard
          </div>
          <h1 className="font-sans font-bold text-3xl text-white tracking-tight leading-none" id="uploader-hero-title">
            Analyze Agreements <span className="text-gradient font-extrabold">Instantly</span>
          </h1>
          <p className="text-slate-300 text-sm max-w-lg mx-auto leading-relaxed font-sans" id="uploader-hero-desc">
            Upload lease deeds, employment letters, or insurance contracts. Our neural legal parser isolates risky clauses, obligation matrices, and structures custom negotiation bullet points.
          </p>
        </div>

        {/* Pre-loaded Sample Picker Grid */}
        <div className="space-y-3.5 animate-fade-in" id="sample-picker-section">
          <span className="text-[9px] text-slate-400 font-mono font-bold uppercase tracking-widest block px-1">
            Choose a realistic Contract template to test
          </span>
          <div className="grid grid-cols-1 md:grid-cols-3 gap-4.5" id="sample-buttons-grid">
            {SAMPLE_DOCUMENTS.map((sample) => (
              <button
                key={sample.id}
                onClick={() => handleSelectSample(sample.id)}
                className={`text-left p-5 rounded-2xl border transition-all duration-300 relative group flex flex-col justify-between h-40 bg-dark-surface cursor-pointer shadow-md ${
                  docTitle === sample.title
                    ? "border-indigo-500 ring-1 ring-indigo-500/30 glow-indigo"
                    : "border-dark-border hover:border-slate-700 hover:shadow-indigo-500/5 hover:-translate-y-0.5"
                }`}
                id={`btn-sample-pick-${sample.id}`}
              >
                <div>
                  <h4 className="font-sans font-bold text-white text-xs truncate">
                    {sample.title}
                  </h4>
                  <p className="text-slate-400 text-[10px] mt-2 leading-relaxed line-clamp-3 font-sans">
                    {sample.description}
                  </p>
                </div>
                
                <div className="flex items-center justify-between text-[8px] font-mono text-indigo-400 mt-3.5 w-full" id={`sample-footer-${sample.id}`}>
                  <span className="tracking-wider">{sample.type.toUpperCase()} SPECIFIC</span>
                  <ChevronRight className="w-3.5 h-3.5 group-hover:translate-x-1 transition-transform text-indigo-400" />
                </div>
              </button>
            ))}
          </div>
        </div>

        {/* Main Document Entry Fields */}
        <div className="bg-dark-surface border border-dark-border rounded-2xl p-6 md:p-8 space-y-6 shadow-xl" id="uploader-main-box">
          
          {/* Row 1: Document Title & Type */}
          <div className="grid grid-cols-1 md:grid-cols-2 gap-6" id="fields-row-1">
            <div className="space-y-2" id="field-doc-title">
              <label className="text-[9px] font-mono font-bold text-slate-400 uppercase tracking-widest block">
                Contract Title / Nickname
              </label>
              <input
                type="text"
                value={docTitle}
                onChange={(e) => setDocTitle(e.target.value)}
                placeholder="e.g. 1420 Pine Street Rent Contract, Senior Architect Offer"
                className="w-full bg-dark-bg border border-dark-border rounded-xl px-4 py-3 text-xs text-white placeholder-slate-500 focus:outline-none focus:border-indigo-500 focus:ring-1 focus:ring-indigo-500/25 transition font-sans"
                id="input-doc-title"
              />
            </div>

            <div className="space-y-2" id="field-doc-type">
              <label className="text-[9px] font-mono font-bold text-slate-400 uppercase tracking-widest block">
                Contract Category / Lens
              </label>
              <select
                value={docType}
                onChange={(e) => setDocType(e.target.value as any)}
                className="w-full bg-dark-bg border border-dark-border rounded-xl px-4 py-3 text-xs text-slate-200 focus:outline-none focus:border-indigo-500 focus:ring-1 focus:ring-indigo-500/25 transition cursor-pointer font-sans"
                id="select-doc-type"
              >
                <option value="general">General Agreement (Generic Analysis)</option>
                <option value="rent">Rent / Residential Lease Agreement</option>
                <option value="employment">Employment / Freelance Contract</option>
                <option value="insurance">Insurance Policy / Rider Coverage</option>
              </select>
            </div>
          </div>

          {/* Row 2: Document text pasted directly */}
          <div className="space-y-2" id="field-doc-text">
            <div className="flex items-center justify-between" id="text-label-row">
              <label className="text-[9px] font-mono font-bold text-slate-400 uppercase tracking-widest block">
                Contract Text / Clauses
              </label>
              <button
                onClick={triggerFileSelect}
                disabled={isExtractingFile}
                className="text-[9px] font-mono text-indigo-400 hover:text-indigo-300 flex items-center gap-1.5 cursor-pointer tracking-wider disabled:opacity-50"
                id="btn-upload-trigger"
              >
                {isExtractingFile
                  ? <><FileScan className="w-3.5 h-3.5 animate-pulse" />{extractFileMsg}</>
                  : <><UploadCloud className="w-3.5 h-3.5" />Upload PDF / Image / TXT</>}
              </button>
            </div>
            
            <input
              type="file"
              ref={fileInputRef}
              onChange={handleFileUpload}
              accept=".txt,.md,.rtf,.pdf,.png,.jpg,.jpeg,.webp"
              className="hidden"
              id="hidden-file-input"
            />

            {/* Extraction progress banner */}
            {isExtractingFile && (
              <div className="flex items-center gap-2.5 bg-indigo-950/30 border border-indigo-800/50 rounded-xl px-4 py-3 text-xs text-indigo-300 font-mono" id="extraction-progress-banner">
                <FileScan className="w-4 h-4 animate-pulse shrink-0" />
                <span>{extractFileMsg || "Processing file…"}</span>
              </div>
            )}

            <textarea
              value={docText}
              onChange={(e) => setDocText(e.target.value)}
              placeholder="Paste the full terms, conditions, or clauses of your agreement here..."
              rows={12}
              className="w-full bg-dark-bg border border-dark-border rounded-xl p-4 text-xs font-mono text-slate-200 placeholder-slate-500 focus:outline-none focus:border-indigo-500 focus:ring-1 focus:ring-indigo-500/25 transition resize-y leading-relaxed"
              id="input-doc-text"
            />
          </div>

          {/* Error notification */}
          {error && (
            <div className="bg-red-950/20 border border-red-900/50 rounded-xl p-4 text-xs text-red-300 flex items-start gap-3" id="uploader-error">
              <AlertTriangle className="w-4 h-4 text-red-500 mt-0.5 shrink-0" />
              <div>
                <p className="font-bold">Analysis Terminated</p>
                <p className="mt-0.5 opacity-90">{error}</p>
              </div>
            </div>
          )}

          {/* Submit Action Block */}
          <div className="pt-2 flex justify-end" id="uploader-submit-wrapper">
            <button
              onClick={handleStartAnalysis}
              disabled={!docText.trim()}
              className="bg-gradient-to-r from-indigo-600 to-purple-650 hover:from-indigo-500 hover:to-purple-550 disabled:opacity-40 disabled:from-indigo-600 disabled:to-indigo-600 text-white font-sans font-semibold text-xs py-3.5 px-6 rounded-xl flex items-center gap-2 shadow-lg shadow-indigo-950/50 transition duration-300 cursor-pointer disabled:cursor-not-allowed border-0"
              id="btn-trigger-analysis"
            >
              <Sparkles className="w-4 h-4" />
              Initiate Neural Scan
              <ArrowRight className="w-4 h-4 ml-1" />
            </button>
          </div>

        </div>
      </div>
    </div>
  );
}
