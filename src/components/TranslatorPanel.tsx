import React, { useState, useEffect, useRef } from "react";
import { Languages, Copy, Check, Download, ChevronDown, Loader2, AlertTriangle, Search } from "lucide-react";
import { motion, AnimatePresence } from "framer-motion";

interface TranslatorPanelProps {
  documentText: string;
  documentTitle: string;
}

const LANGUAGES = [
  { name: "Punjabi", code: "pa", nativeName: "ਪੰਜਾਬੀ", flag: "🇮🇳" },
  { name: "Hindi", code: "hi", nativeName: "हिन्दी", flag: "🇮🇳" },
  { name: "Spanish", code: "es", nativeName: "Español", flag: "🇪🇸" },
  { name: "French", code: "fr", nativeName: "Français", flag: "🇫🇷" },
  { name: "Arabic", code: "ar", nativeName: "العربية", flag: "🇸🇦" },
  { name: "German", code: "de", nativeName: "Deutsch", flag: "🇩🇪" },
  { name: "Mandarin Chinese", code: "zh", nativeName: "中文", flag: "🇨🇳" },
  { name: "Portuguese", code: "pt", nativeName: "Português", flag: "🇧🇷" },
  { name: "Urdu", code: "ur", nativeName: "اردو", flag: "🇵🇰" },
  { name: "Bengali", code: "bn", nativeName: "বাংলা", flag: "🇧🇩" },
  { name: "Russian", code: "ru", nativeName: "Русский", flag: "🇷🇺" },
  { name: "Japanese", code: "ja", nativeName: "日本語", flag: "🇯🇵" },
  { name: "Korean", code: "ko", nativeName: "한국어", flag: "🇰🇷" },
  { name: "Italian", code: "it", nativeName: "Italiano", flag: "🇮🇹" },
  { name: "Turkish", code: "tr", nativeName: "Türkçe", flag: "🇹🇷" },
  { name: "Gujarati", code: "gu", nativeName: "ગુજરાતી", flag: "🇮🇳" },
  { name: "Tamil", code: "ta", nativeName: "தமிழ்", flag: "🇮🇳" },
  { name: "Marathi", code: "mr", nativeName: "मराठी", flag: "🇮🇳" },
];

const RTL_LANGS = ["ar", "ur", "he"];

export default function TranslatorPanel({ documentText, documentTitle }: TranslatorPanelProps) {
  const [selectedLang, setSelectedLang] = useState(LANGUAGES[0]);
  const [dropdownOpen, setDropdownOpen] = useState(false);
  const [translating, setTranslating] = useState(false);
  const [translatedText, setTranslatedText] = useState("");
  const [error, setError] = useState<string | null>(null);
  const [copied, setCopied] = useState(false);
  const [searchLang, setSearchLang] = useState("");
  const abortRef = useRef<AbortController | null>(null);

  const filteredLangs = LANGUAGES.filter(
    (l) =>
      l.name.toLowerCase().includes(searchLang.toLowerCase()) ||
      l.nativeName.includes(searchLang)
  );

  // Auto-translate whenever language changes
  useEffect(() => {
    if (!documentText.trim()) return;

    // Cancel any in-flight request
    if (abortRef.current) abortRef.current.abort();
    const controller = new AbortController();
    abortRef.current = controller;

    setTranslating(true);
    setError(null);
    setTranslatedText("");

    fetch("/api/translate", {
      method: "POST",
      headers: { "Content-Type": "application/json" },
      signal: controller.signal,
      body: JSON.stringify({
        documentText,
        targetLanguage: selectedLang.name,
        targetLanguageCode: selectedLang.code,
      }),
    })
      .then(async (res) => {
        if (!res.ok) {
          const errData = await res.json().catch(() => ({}));
          throw new Error(errData.error || "Translation request failed.");
        }
        return res.json();
      })
      .then((data) => {
        setTranslatedText(data.translatedText || "");
        setTranslating(false);
      })
      .catch((err) => {
        if (err.name === "AbortError") return; // cancelled — ignore
        setError(err.message || "Translation failed. Please try again.");
        setTranslating(false);
      });

    return () => controller.abort();
  }, [selectedLang, documentText]);

  const handleCopy = () => {
    navigator.clipboard.writeText(translatedText);
    setCopied(true);
    setTimeout(() => setCopied(false), 2000);
  };

  const handleDownload = () => {
    const blob = new Blob([translatedText], { type: "text/plain;charset=utf-8" });
    const url = URL.createObjectURL(blob);
    const a = document.createElement("a");
    a.href = url;
    a.download = `${documentTitle || "document"}_${selectedLang.code}.txt`;
    a.click();
    URL.revokeObjectURL(url);
  };

  const wordCount = translatedText.trim() ? translatedText.trim().split(/\s+/).length : 0;
  const isRTL = RTL_LANGS.includes(selectedLang.code);

  return (
    <div className="space-y-5 p-6" id="tab-content-translate">
      {/* Header */}
      <div className="flex items-center gap-2 mb-1" id="translator-header">
        <Languages className="w-4 h-4 text-indigo-400" />
        <h2 className="font-sans font-bold text-white text-sm">Document Translator</h2>
        <span className="ml-auto text-[9px] font-mono text-indigo-400 bg-indigo-500/10 border border-indigo-500/20 px-2 py-0.5 rounded-full uppercase tracking-widest">
          AI · Max Accuracy
        </span>
      </div>
      <p className="text-slate-400 text-xs leading-relaxed max-w-2xl">
        Select a language — the full document will translate automatically with legal-grade precision. Clause structure, numbering, and legal terms are preserved.
      </p>

      {/* Language Selector */}
      <div className="relative w-fit" id="language-selector">
        <button
          onClick={() => { setDropdownOpen(!dropdownOpen); setSearchLang(""); }}
          className="flex items-center gap-2.5 bg-dark-surface border border-dark-border hover:border-indigo-500/60 rounded-xl px-4 py-2.5 text-sm text-white font-medium transition cursor-pointer min-w-[240px]"
          id="lang-dropdown-btn"
        >
          <span className="text-lg leading-none">{selectedLang.flag}</span>
          <span>{selectedLang.name}</span>
          <span className="text-slate-500 text-xs font-mono ml-1">{selectedLang.nativeName}</span>
          <ChevronDown className={`w-3.5 h-3.5 text-slate-400 ml-auto transition-transform ${dropdownOpen ? "rotate-180" : ""}`} />
          {translating && <Loader2 className="w-3.5 h-3.5 text-indigo-400 animate-spin ml-1" />}
        </button>

        <AnimatePresence>
          {dropdownOpen && (
            <motion.div
              initial={{ opacity: 0, y: -6, scale: 0.97 }}
              animate={{ opacity: 1, y: 0, scale: 1 }}
              exit={{ opacity: 0, y: -6, scale: 0.97 }}
              transition={{ duration: 0.15 }}
              className="absolute top-full mt-2 left-0 bg-dark-card border border-dark-border rounded-2xl shadow-2xl z-30 w-80 overflow-hidden"
              id="lang-dropdown-menu"
            >
              {/* Search */}
              <div className="p-2 border-b border-dark-border flex items-center gap-2 px-3">
                <Search className="w-3.5 h-3.5 text-slate-500 shrink-0" />
                <input
                  type="text"
                  value={searchLang}
                  onChange={(e) => setSearchLang(e.target.value)}
                  placeholder="Search language..."
                  autoFocus
                  className="flex-1 bg-transparent text-xs text-white placeholder-slate-500 focus:outline-none py-1.5"
                  id="lang-search-input"
                />
              </div>
              <div className="max-h-64 overflow-y-auto">
                {filteredLangs.map((lang) => (
                  <button
                    key={lang.code}
                    onClick={() => {
                      setSelectedLang(lang);
                      setDropdownOpen(false);
                    }}
                    className={`w-full flex items-center gap-3 px-4 py-2.5 text-xs hover:bg-dark-surface transition cursor-pointer text-left ${
                      selectedLang.code === lang.code ? "bg-indigo-500/10 text-indigo-300" : "text-slate-300"
                    }`}
                    id={`lang-option-${lang.code}`}
                  >
                    <span className="text-base">{lang.flag}</span>
                    <span className="font-medium">{lang.name}</span>
                    <span className="text-slate-500 font-mono ml-auto">{lang.nativeName}</span>
                    {selectedLang.code === lang.code && (
                      <span className="w-1.5 h-1.5 rounded-full bg-indigo-400 shrink-0" />
                    )}
                  </button>
                ))}
                {filteredLangs.length === 0 && (
                  <div className="px-4 py-6 text-center text-slate-500 text-xs">No language found</div>
                )}
              </div>
            </motion.div>
          )}
        </AnimatePresence>
      </div>

      {/* Loading State */}
      {translating && (
        <motion.div
          initial={{ opacity: 0 }}
          animate={{ opacity: 1 }}
          className="bg-dark-surface border border-dark-border/60 rounded-2xl p-6 flex flex-col items-center gap-3"
          id="translate-loading"
        >
          <div className="relative w-12 h-12">
            <div className="absolute inset-0 rounded-full border border-indigo-500/20 animate-ping" />
            <div className="absolute inset-1 rounded-full border-2 border-slate-800 border-t-indigo-500 animate-spin" />
            <div className="absolute inset-3 bg-dark-card rounded-full flex items-center justify-center text-indigo-400">
              <Languages className="w-3.5 h-3.5" />
            </div>
          </div>
          <p className="text-indigo-400 font-mono text-xs font-semibold">
            Translating into {selectedLang.nativeName} ({selectedLang.name})...
          </p>
          <p className="text-slate-500 text-[10px]">Preserving clause structure and legal terminology</p>
        </motion.div>
      )}

      {/* Error */}
      {error && !translating && (
        <div className="bg-red-950/20 border border-red-900/50 rounded-xl p-4 text-xs text-red-300 flex items-start gap-3" id="translate-error">
          <AlertTriangle className="w-4 h-4 text-red-500 mt-0.5 shrink-0" />
          <div>
            <p className="font-bold">Translation Failed</p>
            <p className="mt-0.5 opacity-90">{error}</p>
          </div>
        </div>
      )}

      {/* Translated Output */}
      <AnimatePresence>
        {translatedText && !translating && (
          <motion.div
            initial={{ opacity: 0, y: 12 }}
            animate={{ opacity: 1, y: 0 }}
            transition={{ duration: 0.3 }}
            className="bg-dark-surface border border-dark-border rounded-2xl overflow-hidden"
            id="translate-result"
          >
            {/* Result header */}
            <div className="flex items-center justify-between px-5 py-3.5 border-b border-dark-border bg-dark-surface/60 flex-wrap gap-2">
              <div className="flex items-center gap-2.5">
                <span className="text-xl">{selectedLang.flag}</span>
                <div>
                  <p className="text-white text-xs font-bold font-sans">{selectedLang.name} Translation</p>
                  <p className="text-slate-500 text-[9px] font-mono mt-0.5">{wordCount.toLocaleString()} words · Legal accuracy mode</p>
                </div>
              </div>
              <div className="flex items-center gap-2">
                <button
                  onClick={handleCopy}
                  className="flex items-center gap-1.5 text-[10px] font-mono text-slate-400 hover:text-indigo-400 transition px-3 py-1.5 rounded-lg hover:bg-dark-card border border-dark-border/60 cursor-pointer"
                  id="btn-copy-translation"
                >
                  {copied ? <Check className="w-3 h-3 text-indigo-400" /> : <Copy className="w-3 h-3" />}
                  {copied ? "Copied!" : "Copy"}
                </button>
                <button
                  onClick={handleDownload}
                  className="flex items-center gap-1.5 text-[10px] font-mono text-slate-400 hover:text-emerald-400 transition px-3 py-1.5 rounded-lg hover:bg-dark-card border border-dark-border/60 cursor-pointer"
                  id="btn-download-translation"
                >
                  <Download className="w-3 h-3" />
                  Download .txt
                </button>
              </div>
            </div>

            {/* Translated text */}
            <div
              className="p-5 text-sm leading-relaxed text-slate-200 whitespace-pre-wrap max-h-[500px] overflow-y-auto font-sans select-text"
              dir={isRTL ? "rtl" : "ltr"}
              style={{ textAlign: isRTL ? "right" : "left" }}
              id="translated-text-output"
            >
              {translatedText}
            </div>

            {/* Footer note */}
            <div className="px-5 py-2.5 border-t border-dark-border/60 bg-dark-surface/30 text-[9px] text-slate-500 font-mono flex items-center gap-1.5">
              <Languages className="w-2.5 h-2.5" />
              AI translation via Gemini · Legal terms preserved · Verify with a certified translator for court submissions
            </div>
          </motion.div>
        )}
      </AnimatePresence>
    </div>
  );
}
