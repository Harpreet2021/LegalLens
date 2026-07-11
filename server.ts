import express from "express";
import path from "path";
import { GoogleGenAI, Type } from "@google/genai";
import { createServer as createViteServer } from "vite";
import dotenv from "dotenv";

dotenv.config();

const app = express();
const PORT = parseInt(process.env.PORT || "3000", 10);

app.use(express.json());

// Prevent server crashes from unhandled errors
process.on("uncaughtException", (err) => {
  console.error("[Server] Uncaught exception (server kept alive):", err.message);
});
process.on("unhandledRejection", (reason) => {
  console.error("[Server] Unhandled rejection (server kept alive):", reason);
});

// Lazy-initialized Gemini client
let aiClient: GoogleGenAI | null = null;

function getGeminiClient(): GoogleGenAI | null {
  if (!aiClient) {
    const apiKey = process.env.GEMINI_API_KEY;
    if (!apiKey) {
      console.warn("[Server] GEMINI_API_KEY not set — AI endpoints will return 503.");
      return null;
    }
    aiClient = new GoogleGenAI({
      apiKey,
      httpOptions: {
        headers: {
          "User-Agent": "aistudio-build",
        },
      },
    });
  }
  return aiClient;
}

// ─── File Upload Support ──────────────────────────────────────────────────────
import multer from "multer";
const upload = multer({ storage: multer.memoryStorage(), limits: { fileSize: 20 * 1024 * 1024 } });

// 0a. PDF Text Extraction Endpoint
app.post("/api/extract-pdf", upload.single("file"), async (req: any, res) => {
  try {
    if (!req.file) return res.status(400).json({ error: "No file uploaded." });
    // Load pdf-parse using createRequire to mock module.parent context and prevent debug mode
    const { createRequire } = await import("module");
    const requireCjs = createRequire(import.meta.url);
    const pdfParse = requireCjs("pdf-parse");
    const data = await pdfParse(req.file.buffer);
    res.json({ text: data.text, pages: data.numpages, info: data.info });
  } catch (err: any) {
    console.error("PDF extraction error:", err.message);
    res.status(500).json({ error: "Failed to extract PDF text: " + err.message });
  }
});

// 0b. OCR Image Extraction Endpoint
app.post("/api/extract-image", upload.single("file"), async (req: any, res) => {
  try {
    if (!req.file) return res.status(400).json({ error: "No file uploaded." });
    const TesseractModule = await import("tesseract.js");
    const Tesseract = TesseractModule.default || TesseractModule;
    const result = await Tesseract.recognize(req.file.buffer, "eng", {
      logger: () => {}
    });
    res.json({ text: result.data.text, confidence: result.data.confidence });
  } catch (err: any) {
    console.error("OCR error:", err.message);
    res.status(500).json({ error: "Failed to OCR image: " + err.message });
  }
});

// 0c. Deadline Extraction Endpoint (regex-based, no API key needed)
app.post("/api/extract-deadlines", async (req, res) => {
  try {
    const { documentText } = req.body;
    if (!documentText) return res.status(400).json({ error: "documentText is required." });

    const today = new Date();
    const deadlines: any[] = [];

    // Date patterns: "June 1, 2025", "01/06/2025", "2025-06-01", "by March 15"
    const datePatterns = [
      { regex: /\b(January|February|March|April|May|June|July|August|September|October|November|December)\s+\d{1,2},?\s+\d{4}\b/gi, fmt: "long" },
      { regex: /\b\d{1,2}\/\d{1,2}\/\d{2,4}\b/g, fmt: "slash" },
      { regex: /\b\d{4}-\d{2}-\d{2}\b/g, fmt: "iso" },
    ];

    const contextWindow = 120;
    const seen = new Set<string>();

    for (const { regex } of datePatterns) {
      let match;
      while ((match = regex.exec(documentText)) !== null) {
        const raw = match[0];
        if (seen.has(raw)) continue;
        seen.add(raw);

        const parsed = new Date(raw);
        if (isNaN(parsed.getTime())) continue;

        const diffMs = parsed.getTime() - today.getTime();
        const daysUntil = Math.round(diffMs / (1000 * 60 * 60 * 24));

        // Grab surrounding context to label the deadline
        const start = Math.max(0, match.index - contextWindow);
        const end = Math.min(documentText.length, match.index + raw.length + contextWindow);
        const ctx = documentText.slice(start, end).replace(/\s+/g, " ").trim();

        // Determine category from context
        let category = "General";
        const ctxLower = ctx.toLowerCase();
        if (/rent|payment|due|pay/.test(ctxLower)) category = "Payment";
        else if (/terminat|vacate|evict|end/.test(ctxLower)) category = "Termination";
        else if (/renew|extend|option/.test(ctxLower)) category = "Renewal";
        else if (/notice|notify|written/.test(ctxLower)) category = "Notice";
        else if (/review|inspect|audit/.test(ctxLower)) category = "Review";
        else if (/sign|execut|effective/.test(ctxLower)) category = "Effective Date";

        // Label: first 6 words of context before date
        const before = documentText.slice(start, match.index).trim().split(/\s+/).slice(-6).join(" ");
        const label = before || category;

        const urgency =
          daysUntil < 0 ? "overdue" :
          daysUntil <= 14 ? "critical" :
          daysUntil <= 60 ? "upcoming" : "future";

        const year = parsed.getFullYear();
        const month = String(parsed.getMonth() + 1).padStart(2, "0");
        const day = String(parsed.getDate()).padStart(2, "0");
        const localDate = `${year}-${month}-${day}`;

        deadlines.push({
          label: label.slice(0, 80),
          date: localDate,
          daysUntil,
          urgency,
          category,
          rawText: ctx.slice(0, 200)
        });
      }
    }

    // Sort by date ascending
    deadlines.sort((a, b) => new Date(a.date).getTime() - new Date(b.date).getTime());
    res.json({ deadlines: deadlines.slice(0, 20) });
  } catch (err: any) {
    res.status(500).json({ error: "Deadline extraction failed: " + err.message });
  }
});

// 1. Analyze Document Endpoint

app.post("/api/analyze", async (req, res) => {
  try {
    const { documentText, documentType } = req.body;

    if (!documentText || !documentText.trim()) {
      return res.status(400).json({ error: "Document text is required for analysis." });
    }

    const ai = getGeminiClient();
    if (!ai) {
      return res.status(503).json({ error: "AI service not configured. GEMINI_API_KEY is missing." });
    }

    // Truncate very long documents to avoid extreme timeouts
    const MAX_CHARS = 6000;
    const truncatedText = documentText.length > MAX_CHARS
      ? documentText.substring(0, MAX_CHARS) + "\n\n[Document truncated for analysis — first 6000 characters shown.]"
      : documentText;

    const systemInstruction = `You are a premier legal expert and contract analyst.
Analyze the provided legal document (Type: ${documentType || "general contract"}).
Your objective is to:
1. Identify high, medium, and low-risk clauses that could be unfavorable, unfair, or dangerous for the signing party.
2. Summarize key obligations (commitments, deadlines, payment details, rules of conduct).
3. Suggest concrete, professional negotiation points, including original phrasing, proposed wording changes, and persuasive talking points.
4. Extract metadata to form a clean summary of the contract.

CRITICAL INSTRUCTIONS FOR RISK RATING (overallRiskRating field must be strictly exactly one of 'Low Risk', 'Medium Risk', or 'High Risk'):
- 'High Risk': Document contains severe, one-sided clauses (e.g. uncapped liability, immediate termination without cause by only one party, or confiscatory IP terms).
- 'Medium Risk': Document contains moderately restrictive or unbalanced clauses (e.g. Net-90 day payment terms, unilateral right to reject work for any reason, broad non-solicitation, unbalanced termination rights).
- 'Low Risk': Document is generally balanced and standard (e.g. mutual limitations of liability, standard 30-day termination, standard payment terms).

Be concise. Return only the JSON schema — no markdown, no extra commentary.`;

    const prompt = `Analyze this legal document:

--- BEGIN DOCUMENT ---
${truncatedText}
--- END DOCUMENT ---`;

    // Helper: run Gemini with a hard timeout
    const callWithTimeout = async (timeoutMs: number) => {
      const timeoutPromise = new Promise<never>((_, reject) =>
        setTimeout(() => reject(new Error(`Gemini API timed out after ${timeoutMs / 1000}s`)), timeoutMs)
      );
      return Promise.race([
        ai.models.generateContent({
          model: "gemini-2.0-flash",
          contents: prompt,
          config: {
            systemInstruction,
            responseMimeType: "application/json",
            responseSchema: {
              type: Type.OBJECT,
              required: ["documentSummary", "riskyClauses", "keyObligations", "negotiationPoints"],
              properties: {
                documentSummary: {
                  type: Type.OBJECT,
                  required: ["documentType", "parties", "effectiveDate", "overallRiskRating", "briefSummaryText"],
                  properties: {
                    documentType: { type: Type.STRING, description: "Specific type of contract identified." },
                    parties: { type: Type.STRING, description: "Primary parties identified in the agreement." },
                    effectiveDate: { type: Type.STRING, description: "Date the document goes into effect or was signed." },
                    overallRiskRating: { type: Type.STRING, description: "Overall contract risk level: 'Low Risk', 'Medium Risk', or 'High Risk'." },
                    briefSummaryText: { type: Type.STRING, description: "A professional 2-3 sentence overview of the agreement." }
                  }
                },
                riskyClauses: {
                  type: Type.ARRAY,
                  description: "List of clauses that carry significant legal, financial, or operational risk.",
                  items: {
                    type: Type.OBJECT,
                    required: ["clauseTitle", "clauseText", "riskLevel", "category", "explanation", "reformedText"],
                    properties: {
                      clauseTitle: { type: Type.STRING, description: "Short descriptive name for the risky clause." },
                      clauseText: { type: Type.STRING, description: "Exact snippet or close quote of the clause as written in the text." },
                      riskLevel: { type: Type.STRING, description: "The risk severity: 'High', 'Medium', or 'Low'." },
                      category: { type: Type.STRING, description: "Clause category (e.g., Termination, Indemnification, Payment, IP Rights)." },
                      explanation: { type: Type.STRING, description: "A clear layperson explanation of why this clause is dangerous or risky." },
                      reformedText: { type: Type.STRING, description: "Suggested reformed contract wording that is balanced and fair." }
                    }
                  }
                },
                keyObligations: {
                  type: Type.ARRAY,
                  description: "Major duties, deadlines, payments, and commitments of the parties.",
                  items: {
                    type: Type.OBJECT,
                    required: ["party", "description", "deadline", "consequence"],
                    properties: {
                      party: { type: Type.STRING, description: "The party responsible for this obligation." },
                      description: { type: Type.STRING, description: "Clear summary of what they are obligated to do." },
                      deadline: { type: Type.STRING, description: "Applicable deadline, frequency, or timeline." },
                      consequence: { type: Type.STRING, description: "Consequence or penalty for failing to fulfill this obligation." }
                    }
                  }
                },
                negotiationPoints: {
                  type: Type.ARRAY,
                  description: "Actionable strategies for negotiations.",
                  items: {
                    type: Type.OBJECT,
                    required: ["topic", "currentTerms", "proposedChange", "talkingPoints"],
                    properties: {
                      topic: { type: Type.STRING, description: "The specific clause or condition to negotiate." },
                      currentTerms: { type: Type.STRING, description: "Brief description of the current terms in the contract." },
                      proposedChange: { type: Type.STRING, description: "Suggested counter-proposal or amendment." },
                      talkingPoints: { type: Type.STRING, description: "Persuasive talking points to help advocate for this change." }
                    }
                  }
                }
              }
            }
          }
        }),
        timeoutPromise
      ]);
    };

    let response;
    let retries = 1;
    while (retries >= 0) {
      try {
        response = await callWithTimeout(20000);
        break;
      } catch (err: any) {
        console.warn(`[Server] API Call Failed (${retries} retries left): ${err.message}`);
        if (retries === 0) throw err;
        retries--;
      }
    }

    if (!response) {
      throw new Error("Empty response received from Gemini model.");
    }
    const text = response.text;
    if (!text) {
      throw new Error("Empty text received from Gemini model.");
    }

    const parsedData = JSON.parse(text);
    return res.json(parsedData);
  } catch (error: any) {
    console.error("Analysis Error:", error);
    return res.status(500).json({
      error: error.message || "An error occurred during legal document analysis.",
      details: error.toString()
    });
  }
});

// 3. Translation Endpoint
app.post("/api/translate", async (req, res) => {
  try {
    const { documentText, targetLanguage, targetLanguageCode } = req.body;

    if (!documentText || !documentText.trim()) {
      return res.status(400).json({ error: "documentText is required." });
    }
    if (!targetLanguage) {
      return res.status(400).json({ error: "targetLanguage is required." });
    }

    const ai = getGeminiClient();
    if (!ai) {
      return res.status(503).json({ error: "AI service not configured. GEMINI_API_KEY is missing." });
    }

    // Chunk large documents (translate in 4000-char segments for accuracy)
    const CHUNK_SIZE = 4000;
    const chunks: string[] = [];
    for (let i = 0; i < documentText.length; i += CHUNK_SIZE) {
      chunks.push(documentText.substring(i, i + CHUNK_SIZE));
    }

    const translateChunk = async (chunk: string): Promise<string> => {
      const prompt = `You are a professional legal translator with expert knowledge of legal terminology.

Translate the following legal document text into ${targetLanguage} (${targetLanguageCode || targetLanguage}).

TRANSLATION RULES:
1. Preserve ALL legal terms with maximum precision — do not simplify them unless a direct equivalent exists in the target language.
2. Keep the same structure, numbering, headings, and paragraph formatting as the original.
3. For terms with no direct equivalent, use the best native legal phrasing AND include the original English term in parentheses immediately after.
4. Do NOT add any commentary, notes, or disclaimers. Output ONLY the translated text.
5. Names of parties, companies, and specific identifiers should remain unchanged.

--- ORIGINAL TEXT ---
${chunk}
--- END ORIGINAL TEXT ---

Translated text in ${targetLanguage}:`;

      // Try multiple models — fallback if one is overloaded
      const MODELS = ["gemini-2.0-flash", "gemini-1.5-flash", "gemini-1.5-flash-8b"];

      for (const model of MODELS) {
        let attempt = 0;
        while (attempt < 3) {
          try {
            const timeoutPromise = new Promise<never>((_, reject) =>
              setTimeout(() => reject(new Error("Translation timed out")), 28000)
            );
            const result = await Promise.race([
              ai.models.generateContent({
                model,
                contents: prompt,
                config: { temperature: 0.1 }
              }),
              timeoutPromise
            ]);
            const text = (result as any).text || "";
            if (text.trim()) {
              console.log(`[Translate] Success with model: ${model}`);
              return text;
            }
          } catch (err: any) {
            const is503 = err?.status === 503 || err?.message?.includes("503") || err?.message?.includes("UNAVAILABLE") || err?.message?.includes("high demand");
            attempt++;
            console.warn(`[Translate] Model ${model} attempt ${attempt} failed: ${err.message}`);
            if (!is503 || attempt >= 3) break; // try next model
            // Exponential backoff: 1s, 2s
            await new Promise(r => setTimeout(r, Math.pow(2, attempt - 1) * 1000));
          }
        }
      }

      throw new Error("All translation models are currently unavailable. Please try again in a moment.");
    };

    // Translate chunks sequentially to avoid rate limits
    const translatedChunks: string[] = [];
    for (const chunk of chunks) {
      const translated = await translateChunk(chunk);
      translatedChunks.push(translated);
    }
    const translatedText = translatedChunks.join("\n\n");

    return res.json({
      translatedText,
      targetLanguage,
      originalLength: documentText.length,
      translatedLength: translatedText.length
    });

  } catch (error: any) {
    console.error("Translation Error:", error);
    return res.status(500).json({
      error: error.message || "Translation failed.",
      details: error.toString()
    });
  }
});


app.post("/api/chat", async (req, res) => {
  try {
    const { documentText, history, message } = req.body;

    if (!documentText) {
      return res.status(400).json({ error: "Document text context is required for chat." });
    }
    if (!message) {
      return res.status(400).json({ error: "Message is required." });
    }

    const ai = getGeminiClient();
    if (!ai) {
      return res.status(503).json({ error: "AI service not configured. GEMINI_API_KEY is missing." });
    }

    const systemInstruction = `You are an expert AI legal assistant specializing in contract law.
You have been provided with a copy of a legal document. The user wants to ask follow-up questions, seek clarifications, or explore specific sections of this document.

Follow these strict rules:
1. Base your answers strictly on the document text provided, when possible. If a question is not covered in the document, explicitly state that.
2. Be professional, direct, clear, and translate legal terminology into simple, easy-to-understand terms.
3. Include a very brief disclaimer that you are an AI assistant and your answers do not constitute formal legal advice.
4. If appropriate, suggest practical steps or questions the user should ask a human attorney.
5. Do NOT make up any details.

Here is the document context:
--- BEGIN DOCUMENT ---
${documentText}
--- END DOCUMENT ---`;

    // Map history to the required parts format
    const formattedHistory = (history || []).map((msg: { role: string; text: string }) => ({
      role: msg.role === "user" ? "user" : "model",
      parts: [{ text: msg.text }]
    }));

    // Start chat with history
    const chat = ai.chats.create({
      model: "gemini-2.0-flash",
      config: {
        systemInstruction,
      },
      history: formattedHistory
    });

    const response = await chat.sendMessage({ message });
    return res.json({ text: response.text });
  } catch (error: any) {
    console.error("Chat Error:", error);
    return res.status(500).json({
      error: error.message || "An error occurred during follow-up chat.",
      details: error.toString()
    });
  }
});

// Vite Middleware & Static Assets
async function startServer() {
  if (process.env.NODE_ENV !== "production") {
    const vite = await createViteServer({
      server: { middlewareMode: true },
      appType: "spa",
    });
    app.use(vite.middlewares);
  } else {
    const distPath = path.join(process.cwd(), "dist");
    app.use(express.static(distPath));
    app.get("*", (req, res) => {
      res.sendFile(path.join(distPath, "index.html"));
    });
  }

  app.listen(PORT, "0.0.0.0", () => {
    console.log(`Server running on http://localhost:${PORT}`);
  });
}

startServer();
