import { AnalysisResult } from "../types";

export const MOCK_ANALYSES: Record<string, AnalysisResult> = {
  rent_agreement: {
    documentSummary: {
      documentType: "Residential Lease Agreement",
      parties: "Apex Property Management (Landlord) & Alex Rivera (Tenant)",
      effectiveDate: "January 1, 2026",
      overallRiskRating: "High Risk",
      briefSummaryText: "A standard residential lease for an apartment in Seattle. It contains several highly landlord-favorable clauses regarding automatic renewal rent hikes, immediate daily late fees, complete tenant repair liabilities, and unilateral landlord termination convenience."
    },
    riskyClauses: [
      {
        clauseTitle: "Automatic Rent Hike & 90-Day Notice",
        clauseText: "Upon expiration, this lease shall automatically renew for successive 1-year terms at a mandatory increased rent rate of 12% per annum, unless either party provides 90 days written notice of non-renewal.",
        riskLevel: "High",
        category: "Termination & Renewal",
        explanation: "A 12% automatic annual hike is significantly higher than typical inflation or market caps. Additionally, requiring 90 days (3 months) notice for non-renewal traps tenants who might not plan that far in advance.",
        reformedText: "Upon expiration, this lease shall automatically renew on a month-to-month basis. Any rent increase upon renewal shall not exceed 4% per annum and requires at least 60 days written notice. The non-renewal notice period shall be 60 days for both parties."
      },
      {
        clauseTitle: "Aggressive Late Fees & No Grace Period",
        clauseText: "Rent is due on the 1st day of each month. There is no grace period. If rent is not received by 11:59 PM on the 1st, a daily late fee of $75.00 shall accumulate starting on the 2nd day, up to a maximum of $1,000.00 per month.",
        riskLevel: "High",
        category: "Payment Terms",
        explanation: "No grace period coupled with a massive $75/day penalty is highly punitive and may violate local state laws governing tenant late fees.",
        reformedText: "Rent is due on the 1st. If rent is not received by the 5th day of the month (providing a 5-day grace period), a one-time late fee of $50.00 may be assessed. No daily compounding late fees shall apply."
      },
      {
        clauseTitle: "Unrestricted Entry & Inspection Rights",
        clauseText: "Landlord and Landlord's agents reserve the right to enter the premises at any time, with or without prior notice, to inspect the property, perform maintenance, or show the apartment...",
        riskLevel: "High",
        category: "Access & Privacy",
        explanation: "Entering 'at any time, with or without notice' violates the tenant's covenant of quiet enjoyment and standard legal protections requiring 24-48 hours notice for non-emergencies.",
        reformedText: "Landlord or Landlord's agents may enter the premises only for inspection or repairs during normal business hours, and must provide at least 24 hours prior written notice to Tenant, except in case of active emergencies."
      },
      {
        clauseTitle: "Complete Maintenance and Repair Transfer",
        clauseText: "Tenant is responsible for all repairs, maintenance, and upkeep of the premises and its appliances... regardless of whether damage was caused by Tenant negligence or natural wear-and-tear.",
        riskLevel: "High",
        category: "Maintenance & Operations",
        explanation: "Shifting structural maintenance and normal wear-and-tear repairs to the tenant is extremely rare in residential leases and violates the landlord's implied warranty of habitability.",
        reformedText: "Landlord shall maintain the structural elements, plumbing, electrical, HVAC systems, and supplied appliances in good working order. Tenant shall be responsible only for repairs necessitated by their own negligence or misuse."
      },
      {
        clauseTitle: "Unilateral Landlord Termination Convenience",
        clauseText: "Landlord may terminate this lease for convenience at any time upon fifteen (15) days written notice to Tenant. Tenant is strictly prohibited from terminating this lease prior to the end of the term.",
        riskLevel: "High",
        category: "Termination & Renewal",
        explanation: "This is a severe double-standard. The landlord can evict the tenant with 15 days notice for no reason, while the tenant is locked into a 12-month commitment.",
        reformedText: "Neither party may terminate this lease for convenience during the active term. In the event of a material breach, standard state-mandated cure notices and eviction procedures shall be followed."
      }
    ],
    keyObligations: [
      {
        party: "Tenant",
        description: "Pay monthly rent of $2,200.00",
        deadline: "Due on the 1st of each month",
        consequence: "Daily late fee of $75.00 accumulating up to $1,000.00"
      },
      {
        party: "Tenant",
        description: "Provide security deposit of $4,400.00",
        deadline: "Paid at lease signing",
        consequence: "Lease invalidation or breach of contract"
      },
      {
        party: "Tenant",
        description: "Maintain, repair, and upkeep all systems (plumbing, HVAC, appliances)",
        deadline: "Ongoing / within 48 hours of notification",
        consequence: "Landlord repairs system and bills Tenant at 150% markup"
      },
      {
        party: "Landlord",
        description: "Return security deposit",
        deadline: "Within 90 days of lease termination",
        consequence: "Potential legal dispute for delayed return"
      }
    ],
    negotiationPoints: [
      {
        topic: "Grace Period & Late Fee Cap",
        currentTerms: "No grace period. $75/day late fees up to $1,000/month.",
        proposedChange: "5-day grace period. One-time flat fee of $50.",
        talkingPoints: "A standard 5-day grace period accommodates banking cycles and payroll timing, preventing accidental penalties for reliable tenants."
      },
      {
        topic: "Structural Maintenance",
        currentTerms: "Tenant pays for structural repairs, plumbing, HVAC, and natural wear-and-tear.",
        proposedChange: "Landlord is responsible for structural elements, HVAC, and natural wear.",
        talkingPoints: "Landlords are legally obligated to maintain habitability. I am happy to pay for repairs if I cause the damage, but system wear should be covered by the owner."
      },
      {
        topic: "Privacy & Entry Notice",
        currentTerms: "Landlord can enter at any time without notice.",
        proposedChange: "24-hour notice required for all non-emergency entry.",
        talkingPoints: "Providing 24-hour notice respects tenant privacy and ensures we can prepare the space for visits, which is also standard local landlord-tenant law."
      }
    ]
  },
  employment_contract: {
    documentSummary: {
      documentType: "Software Engineer Employment Agreement",
      parties: "Quantum Software Solutions Inc. (Company) & Jordan Patel (Employee)",
      effectiveDate: "February 15, 2026",
      overallRiskRating: "High Risk",
      briefSummaryText: "An employment agreement for a Senior Software Engineer containing aggressive intellectual property assignment, a broad 3-year global non-compete clause, and immediate termination provisions with vacation forfeiture."
    },
    riskyClauses: [
      {
        clauseTitle: "Uncompensated Required Overtime",
        clauseText: "Employee agrees to work any additional overtime hours, including weekends, as demanded by the Company with no additional compensation or overtime pay.",
        riskLevel: "Medium",
        category: "Compensation & Hours",
        explanation: "Uncapped mandatory overtime without compensation can lead to burnout and exploitation, depending on local labor laws regarding exempt employee classification.",
        reformedText: "The standard work week is 40 hours. If exceptional business circumstances require occasional overtime or weekend hours, compensatory time off or overtime bonuses shall be negotiated."
      },
      {
        clauseTitle: "Universal Intellectual Property Assignment",
        clauseText: "Employee agrees that all ideas, inventions... conceived, written... during the entire term of employment—whether created during normal working hours or on weekends... and whether related to Company business or not—shall be the property of the Company.",
        riskLevel: "High",
        category: "Intellectual Property",
        explanation: "This clause claims ownership of personal hobby projects, weekend code, and unrelated ideas created entirely on personal time and resources.",
        reformedText: "Intellectual Property created by the Employee during the course of their employment and using Company assets or directly related to Company's business lines shall belong to the Company. IP created on personal time, using personal resources, and unrelated to the Company's business remains sole property of the Employee."
      },
      {
        clauseTitle: "3-Year Worldwide Non-Compete Covenant",
        clauseText: "For a period of three (3) years following the termination... Employee shall not... assist any business or entity anywhere in the world that competes, or plans to compete...",
        riskLevel: "High",
        category: "Covenant Not to Compete",
        explanation: "A 3-year global ban on working for any competitor is excessively broad and practically prevents the engineer from earning a living in their field.",
        reformedText: "For a period of six (6) months following termination, Employee shall not work for direct competitors of the Company within the specific metropolitan areas in which the Company operates."
      },
      {
        clauseTitle: "Unbalanced Termination & Vacation Forfeiture",
        clauseText: "If Employee fails to provide full 60 days notice, Employee shall forfeit all accrued unpaid salary, bonuses, and vacation days.",
        riskLevel: "High",
        category: "Termination & Compensation",
        explanation: "Forfeiting accrued unpaid salary and earned vacation days for failing to meet notice terms is punitive and highly illegal in many labor jurisdictions.",
        reformedText: "Employee may terminate employment upon 30 days written notice. Upon termination, all accrued earned vacation days and unpaid standard salary shall be paid out in full as required by law."
      },
      {
        clauseTitle: "Personal Professional Indemnification",
        clauseText: "Employee agrees to indemnify, defend, and hold harmless the Company... from any claims, damages... arising from any software bugs, defects, delays, or code issues in the deliverables...",
        riskLevel: "High",
        category: "Indemnification & Liability",
        explanation: "Holding a salaried employee personally liable for software bugs and system issues is an extreme liability risk that should be borne by corporate insurance.",
        reformedText: "The Company agrees to cover and indemnify the Employee for all professional liabilities arising from their work performed in good faith for the Company."
      }
    ],
    keyObligations: [
      {
        party: "Employee",
        description: "Dedicate full-time professional energy and work overtime as demanded",
        deadline: "Ongoing / as demanded",
        consequence: "Potential termination for cause without notice"
      },
      {
        party: "Employee",
        description: "Assign all intellectual property rights to the Company",
        deadline: "Perpetual / ongoing",
        consequence: "Loss of rights to all personal and professional code contributions"
      },
      {
        party: "Employee",
        description: "Provide 60 days prior written notice before resignation",
        deadline: "Prior to resignation",
        consequence: "Forfeiture of all accrued unpaid salary, bonuses, and vacation days"
      }
    ],
    negotiationPoints: [
      {
        topic: "Weekend Hobby Projects / IP Scope",
        currentTerms: "All IP created on personal time and unrelated to business belongs to the company.",
        proposedChange: "Exclude IP created on personal time without company assets.",
        talkingPoints: "Excluding personal, unrelated projects created on weekends ensures I can maintain hobby programming projects, which actually improves my technical skills."
      },
      {
        topic: "Non-Compete Duration & Geography",
        currentTerms: "3-year worldwide ban on joining any software competitor.",
        proposedChange: "6-month non-compete restricted to direct competitors in our region.",
        talkingPoints: "A 3-year global ban is overly restrictive. A 6-month geographic restriction protects company trade secrets while allowing me to continue my career."
      },
      {
        topic: "Resignation Notice & Pay Payouts",
        currentTerms: "60-day notice or forfeit all accrued wages and vacation.",
        proposedChange: "30-day notice. Full payout of earned wages and vacation.",
        talkingPoints: "Forfeiting earned wages is problematic. I'd like a standard 30-day notice period with the standard payout of accrued vacation."
      }
    ]
  },
  insurance_policy: {
    documentSummary: {
      documentType: "Health & Auto Insurance Policy Rider",
      parties: "SafeHarbor Mutual Underwriters (Insurer) & Taylor Morgan (Insured)",
      effectiveDate: "Not Specified",
      overallRiskRating: "High Risk",
      briefSummaryText: "An insurance rider featuring high deductibles, a lifetime pre-existing condition definition that permits 20-year reviews, restricted auto accident road conditions, retroactive voidance rights, and binding arbitration in Delaware at the insured's expense."
    },
    riskyClauses: [
      {
        clauseTitle: "Excessive Pre-Existing Conditions Window",
        clauseText: "Any physical or mental illness... discussed with a medical professional at any point during the Insured's entire lifetime... Insurer reserves the sole right to retroactively review medical history up to 20 years to invalidate claims.",
        riskLevel: "High",
        category: "Exclusions",
        explanation: "A lifetime lookback window allows the insurer to deny health claims based on minor unrelated symptoms or childhood issues from decades ago.",
        reformedText: "Pre-existing condition exclusions shall be restricted to conditions diagnosed or actively treated within the 2 years prior to the policy effective date, subject to state law caps."
      },
      {
        clauseTitle: "Severe Auto Collision Exclusions",
        clauseText: "The Insurer shall not pay any claims... if the accident occurred on a wet road, during nighttime (6:00 PM to 6:00 AM), or while operating the vehicle on any road other than a state-paved highway.",
        riskLevel: "High",
        category: "Coverage Scope",
        explanation: "Excluding accidents during night hours, wet weather, or on gravel roads invalidates the primary purpose of auto insurance, leaving the driver exposed during common driving scenarios.",
        reformedText: "Standard collision coverage applies to all public roads and standard weather/time conditions, subject only to exclusions for illegal operation or drag racing."
      },
      {
        clauseTitle: "Retroactive Voidance for Minor Clerical Typos",
        clauseText: "If any statement, address, age, spelling, or medical history detail in the original 50-page application... is found to be incomplete, slightly inaccurate, or misspelled... Insurer reserves the right to retroactively cancel this policy...",
        riskLevel: "High",
        category: "Cancellation Rules",
        explanation: "Allows the insurer to cancel the policy and refuse to pay claims because of a simple spelling error or minor accidental typo, while keeping all premiums.",
        reformedText: "The policy may not be rescinded or voided except in cases of proven intentional material fraud. Non-intentional clerical errors shall be corrected with premium adjustments if necessary."
      },
      {
        clauseTitle: "Restrictive Binding Arbitration & Venue",
        clauseText: "All disputes must be settled through binding individual arbitration... exclusively in Dover, Delaware... Insured is solely responsible for paying 100% of the arbitration fees, travel expenses, and filing fees in advance...",
        riskLevel: "High",
        category: "Dispute Resolution",
        explanation: "Forces the insured to travel to Delaware and pay 100% of upfront arbitration fees, which are often thousands of dollars, effectively blocking any legitimate claims disputes.",
        reformedText: "Disputes shall be arbitrated in the Insured's home county and state. The cost of arbitration shall be split equally between the parties, and the Insurer shall advance the Insured's share if financial hardship is shown."
      }
    ],
    keyObligations: [
      {
        party: "Insured",
        description: "Meet annual deductibles ($8,500 health, $2,500 auto)",
        deadline: "Prior to any claim payouts",
        consequence: "Insurer will not pay any initial medical or vehicle expenses"
      },
      {
        party: "Insured",
        description: "Provide absolutely 100% error-free personal and medical history statements",
        deadline: "At policy application",
        consequence: "Retroactive cancellation of policy, loss of premium, and denial of all claims"
      },
      {
        party: "Insured",
        description: "Pay 100% of arbitration and travel fees in advance to dispute claims",
        deadline: "Prior to arbitration filing",
        consequence: "Forfeiture of right to dispute rejected claims"
      }
    ],
    negotiationPoints: [
      {
        topic: "Pre-existing Conditions Lookback Limit",
        currentTerms: "Lifetime medical history lookback (up to 20 years).",
        proposedChange: "Limit lookback period to 2 years.",
        talkingPoints: "Limiting the pre-existing conditions lookback makes the coverage fair and aligned with standard insurance practices, protecting me from claims denials over old, resolved issues."
      },
      {
        topic: "Auto Accident Conditions Exclusion",
        currentTerms: "No coverage at night, in wet conditions, or on unpaved roads.",
        proposedChange: "Standard 24/7 collision coverage on all public roads.",
        talkingPoints: "An auto policy that excludes nighttime or wet road accidents does not provide real security, as these are normal and frequent driving conditions."
      },
      {
        topic: "Arbitration Costs & Local Venue",
        currentTerms: "Arbitrate in Dover, Delaware, with Insured paying 100% upfront fees.",
        proposedChange: "Arbitrate in home state, with shared fees.",
        talkingPoints: "Mandating arbitration in Delaware and requiring me to pay 100% of the cost beforehand is financially prohibitive. A local venue and split costs make resolution fair."
      }
    ]
  }
};

export function generateMockAnalysis(text: string, type: string): AnalysisResult {
  const cleanType = type || "general";
  const lowerText = (text || "").toLowerCase();

  // Dynamic risk check based on text markers
  const hasHighRiskMarkers =
    lowerText.includes("forfeit") ||
    lowerText.includes("unilateral") ||
    lowerText.includes("without notice") ||
    lowerText.includes("non-compete") ||
    lowerText.includes("arbitration") ||
    lowerText.includes("worldwide") ||
    lowerText.includes("lifetime") ||
    lowerText.includes("uncapped") ||
    lowerText.includes("penalty") ||
    lowerText.includes("exclusively");

  // If document is clean/less risky, return a Low Risk template
  if (!hasHighRiskMarkers) {
    return {
      documentSummary: {
        documentType: `${cleanType.toUpperCase()} Agreement (Verified Safe)`,
        parties: "Contracting Parties (Parsed)",
        effectiveDate: new Date().toLocaleDateString(),
        overallRiskRating: "Low Risk",
        briefSummaryText: "This agreement is evaluated as highly balanced and safe. No aggressive penalty clauses, lifetime liability transfers, or binding arbitration waivers were detected."
      },
      riskyClauses: [],
      keyObligations: [
        {
          party: "Both Parties",
          description: "Perform designated contractual obligations",
          deadline: "As specified in contract",
          consequence: "Standard dissolution of contract terms"
        }
      ],
      negotiationPoints: []
    };
  }
  
  if (cleanType === "rent" || lowerText.includes("rent") || lowerText.includes("lease") || lowerText.includes("tenant")) {
    return {
      documentSummary: {
        documentType: "Residential Lease Agreement (Simulated)",
        parties: "Apex Property Management & Tenant (Simulated)",
        effectiveDate: new Date().toLocaleDateString(),
        overallRiskRating: "High Risk",
        briefSummaryText: "A simulated residential lease agreement. The analysis highlights common rental pain points such as maintenance responsibilities, security deposits, and landlord entry covenants."
      },
      riskyClauses: [
        {
          clauseTitle: "Standard Security Deposit Retainment",
          clauseText: "Landlord reserves the right to retain the security deposit for up to 90 days to evaluate damages.",
          riskLevel: "Medium",
          category: "Security Deposit",
          explanation: "In many states, deposits must be returned within 14 to 30 days. 90 days is excessively long.",
          reformedText: "Landlord shall return the security deposit within 21 days after tenant vacancy, accompanied by an itemized list of deductions."
        },
        {
          clauseTitle: "Notice of Entry",
          clauseText: "Landlord may enter the premises to perform inspections with reasonable verbal notice.",
          riskLevel: "High",
          category: "Access Rights",
          explanation: "Verbal notice can lead to disputes. Standard lease terms require at least 24 hours written notice.",
          reformedText: "Landlord shall provide at least 24 hours prior written notice before entering, except in cases of emergency."
        }
      ],
      keyObligations: [
        {
          party: "Tenant",
          description: "Maintain the interior in a clean and sanitary condition",
          deadline: "Ongoing",
          consequence: "Deduction from security deposit"
        }
      ],
      negotiationPoints: [
        {
          topic: "Written Notice for Entry",
          currentTerms: "Reasonable verbal notice.",
          proposedChange: "24-hour written notice.",
          talkingPoints: "Written notice prevents misunderstandings and aligns with standard residential tenant laws."
        }
      ]
    };
  }
  
  if (cleanType === "employment" || lowerText.includes("employ") || lowerText.includes("work") || lowerText.includes("engineer")) {
    return {
      documentSummary: {
        documentType: "Employment Agreement (Simulated)",
        parties: "Quantum Solutions & Employee (Simulated)",
        effectiveDate: new Date().toLocaleDateString(),
        overallRiskRating: "High Risk",
        briefSummaryText: "A simulated employment contract. The analysis isolates potential intellectual property assignment details and non-compete terms."
      },
      riskyClauses: [
        {
          clauseTitle: "Broad IP Assignment",
          clauseText: "All inventions and creations developed during employment belong to the Employer.",
          riskLevel: "High",
          category: "Intellectual Property",
          explanation: "Does not distinguish between company work and personal creations on personal time.",
          reformedText: "IP created using company hours or equipment belongs to the Employer; personal hobby projects remain employee property."
        }
      ],
      keyObligations: [
        {
          party: "Employee",
          description: "Perform designated professional duties exclusively",
          deadline: "During employment hours",
          consequence: "Termination"
        }
      ],
      negotiationPoints: [
        {
          topic: "Hobby Project IP Exclusion",
          currentTerms: "All IP belongs to company.",
          proposedChange: "Exclude personal weekend creations.",
          talkingPoints: "Excluding personal side projects encourages engineering creativity and is standard policy at progressive firms."
        }
      ]
    };
  }

  // General fallback
  return {
    documentSummary: {
      documentType: "General Contract (Simulated)",
      parties: "Contracting Parties (Simulated)",
      effectiveDate: new Date().toLocaleDateString(),
      overallRiskRating: "Medium Risk",
      briefSummaryText: "A simulated legal agreement. Standard indicators were reviewed to evaluate governance, liability limits, and dispute resolutions."
    },
    riskyClauses: [
      {
        clauseTitle: "Uncapped Liability Limit",
        clauseText: "Neither party restricts their overall liability for direct damages under this agreement.",
        riskLevel: "Medium",
        category: "Liability Limit",
        explanation: "Uncapped liability poses major financial risks in commercial partnerships.",
        reformedText: "Total liability for direct damages shall be capped at the fees paid under this agreement in the prior 12 months."
      }
    ],
    keyObligations: [
      {
        party: "Both Parties",
        description: "Comply with standard confidentiality terms",
        deadline: "Ongoing during and after contract term",
        consequence: "Breach of contract litigation"
      }
    ],
    negotiationPoints: [
      {
        topic: "Liability Cap Integration",
        currentTerms: "No liability caps defined.",
        proposedChange: "Cap liability to 12 months fees.",
        talkingPoints: "Limiting liability ensures business risk remains predictable and commercially manageable for both sides."
      }
    ]
  };
}
