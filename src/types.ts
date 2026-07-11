export interface DocumentSummary {
  documentType: string;
  parties: string;
  effectiveDate: string;
  overallRiskRating: "Low Risk" | "Medium Risk" | "High Risk" | string;
  briefSummaryText: string;
}

export interface RiskyClause {
  clauseTitle: string;
  clauseText: string;
  riskLevel: "High" | "Medium" | "Low" | string;
  category: string;
  explanation: string;
  reformedText: string;
}

export interface KeyObligation {
  party: string;
  description: string;
  deadline: string;
  consequence: string;
}

export interface NegotiationPoint {
  topic: string;
  currentTerms: string;
  proposedChange: string;
  talkingPoints: string;
}

export interface ExtractedDeadline {
  label: string;
  date: string;
  daysUntil: number | null;
  urgency: "overdue" | "critical" | "upcoming" | "future";
  category: string;
  rawText: string;
}

export interface AnalysisResult {
  documentSummary: DocumentSummary;
  riskyClauses: RiskyClause[];
  keyObligations: KeyObligation[];
  negotiationPoints: NegotiationPoint[];
  deadlines?: ExtractedDeadline[];
}

export interface ChatMessage {
  id: string;
  role: "user" | "model";
  text: string;
  timestamp: string;
}

export interface HistoryItem {
  id: string;
  title: string;
  documentText: string;
  documentType: "rent" | "employment" | "insurance" | "general";
  timestamp: string;
  analysis: AnalysisResult;
}
