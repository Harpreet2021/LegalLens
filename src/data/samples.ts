export interface SampleDocument {
  id: string;
  title: string;
  type: "rent" | "employment" | "insurance";
  description: string;
  text: string;
}

export const SAMPLE_DOCUMENTS: SampleDocument[] = [
  {
    id: "rent_agreement",
    title: "Standard Residential Lease Agreement",
    type: "rent",
    description: "A residential lease with typical traps regarding security deposits, entry rights, maintenance, and automatic rent hikes.",
    text: `RESIDENTIAL LEASE AGREEMENT

This Agreement is entered into on January 1, 2026, by and between:
LANDLORD: Apex Property Management (hereinafter "Landlord")
TENANT: Alex Rivera (hereinafter "Tenant")

1. PROPERTY:
Landlord agrees to rent to Tenant the apartment located at 1420 Pine Street, Apt 3B, Seattle, WA.

2. TERM:
The lease shall begin on February 1, 2026, and terminate on January 31, 2027. Upon expiration, this lease shall automatically renew for successive 1-year terms at a mandatory increased rent rate of 12% per annum, unless either party provides 90 days written notice of non-renewal.

3. RENT:
Tenant shall pay monthly rent of $2,200.00. Rent is due on the 1st day of each month. There is no grace period. If rent is not received by 11:59 PM on the 1st, a daily late fee of $75.00 shall accumulate starting on the 2nd day, up to a maximum of $1,000.00 per month.

4. SECURITY DEPOSIT:
Tenant shall deposit the sum of $4,400.00 as security. Landlord shall retain this deposit and is entitled to return it to Tenant within ninety (90) days after Tenant moves out. Landlord may deduct any amounts for cleaning, repairs, or administrative fees at Landlord's sole and absolute discretion.

5. ENTRY & INSPECTIONS:
Landlord and Landlord's agents reserve the right to enter the premises at any time, with or without prior notice, to inspect the property, perform maintenance, or show the apartment to prospective tenants or buyers. Tenant shall not install additional locks or restrict entry.

6. REPAIRS & MAINTENANCE:
Tenant is responsible for all repairs, maintenance, and upkeep of the premises and its appliances. This includes, but is not limited to, plumbing blockages, electrical malfunctions, HVAC filter replacements, and structural cracks, regardless of whether damage was caused by Tenant negligence or natural wear-and-tear. If Tenant fails to complete any repair within 48 hours of notification, Landlord may hire a contractor and bill Tenant at a 150% markup.

7. TERMINATION:
Landlord may terminate this lease for convenience at any time upon fifteen (15) days written notice to Tenant. Tenant is strictly prohibited from terminating this lease prior to the end of the term. If Tenant abandons or terminates early, Tenant remains fully liable for all rent payments due for the remainder of the full lease term.`
  },
  {
    id: "employment_contract",
    title: "Software Engineer Employment Agreement",
    type: "employment",
    description: "An employment agreement containing aggressive non-compete terms, complete IP forfeiture, and unilateral termination provisions.",
    text: `EMPLOYMENT AGREEMENT

This Agreement is made effective as of February 15, 2026, by and between:
COMPANY: Quantum Software Solutions Inc. (hereinafter the "Company")
EMPLOYEE: Jordan Patel (hereinafter the "Employee")

1. POSITION & DUTIES:
The Employee is hired as a Senior Software Engineer. Employee is expected to dedicate their full time, professional energy, and exclusive attention to the Company. The standard workweek is 40 hours; however, Employee agrees to work any additional overtime hours, including weekends, as demanded by the Company with no additional compensation or overtime pay.

2. INTELLECTUAL PROPERTY ASSIGNMENT:
Employee agrees that all ideas, inventions, patents, source code, designs, algorithms, and business concepts conceived, written, developed, or reduced to practice by Employee during the entire term of employment—whether created during normal working hours or on weekends, whether on Company computers or personal computers, and whether related to Company business or not—shall be the sole and exclusive property of the Company. Employee hereby waives all moral rights and assigns all global intellectual property rights to the Company in perpetuity.

3. COVENANT NOT TO COMPETE (NON-COMPETE):
During the term of employment and for a period of three (3) years following the termination of employment for any reason, Employee shall not, directly or indirectly, engage in, perform services for, consult for, invest in, or assist any business or entity anywhere in the world that competes, or plans to compete, with the current or anticipated software, products, or services of the Company.

4. TERMINATION:
The Company may terminate Employee's employment "For Cause" immediately and without notice. The Company may also terminate Employee's employment "Without Cause" (for convenience) at any time, effective immediately, with zero severance pay or notice.
Employee may terminate their employment only upon giving sixty (60) days prior written notice. If Employee fails to provide full 60 days notice, Employee shall forfeit all accrued unpaid salary, bonuses, and vacation days.

5. INDEMNIFICATION:
Employee agrees to indemnify, defend, and hold harmless the Company, its directors, and officers from and against any and all claims, damages, liabilities, losses, or expenses (including legal fees) arising from any software bugs, defects, delays, or code issues in the deliverables produced by the Employee. Employee is personally liable for any damages resulting from their technical contributions.`
  },
  {
    id: "insurance_policy",
    title: "Comprehensive Auto & Health Coverage Policy",
    type: "insurance",
    description: "An insurance policy with extremely broad exclusions, pre-existing condition definitions, and binding arbitration in a remote venue.",
    text: `HEALTH & AUTO INSURANCE POLICY RIDER

This Policy Rider is issued by:
INSURER: SafeHarbor Mutual Underwriters (hereinafter "Insurer")
INSURED: Taylor Morgan (hereinafter "Insured")

1. DEDUCTIBLES & OUT-OF-POCKET EXCLUSIONS:
This policy carries a mandatory annual deductible of $8,500.00 for health coverage and $2,500.00 for auto damage claims. The Insurer shall not cover any expenses until these deductibles are fully met and verified by Insurer. No claims under $500.00 will be processed or eligible for reimbursement.

2. PRE-EXISTING CONDITIONS:
Any physical or mental illness, injury, or symptom which has manifested, been diagnosed, or been discussed with a medical professional at any point during the Insured's entire lifetime prior to the effective date of this policy shall be categorized as a "Pre-Existing Condition." The Insurer is strictly excluded from paying any claims, procedures, consultations, or medications directly or indirectly related to a Pre-Existing Condition. The Insurer reserves the sole right to retroactively review medical history up to 20 years to invalidate claims.

3. AUTO ACCIDENT COVERAGE EXCLUSIONS:
The Insurer shall not pay any claims for vehicle collision or damage if the accident occurred on a wet road, during nighttime (defined as 6:00 PM to 6:00 AM), or while the Insured was operating the vehicle on any road other than a state-paved highway. Furthermore, if the other driver in an accident is uninsured, Insured's coverage is completely voided, and Insured assumes full personal liability.

4. INACCURATE REPRESENTATION & VOIDANCE:
If any statement, address, age, spelling, or medical history detail in the original 50-page application form is found to be incomplete, slightly inaccurate, or misspelled (even if clerical or accidental), the Insurer reserves the absolute, unilateral right to retroactively cancel this policy to its inception date. In such a case, all premiums paid by the Insured are non-refundable, and all claims are voided.

5. DISPUTE RESOLUTION & BINDING ARBITRATION:
In the event of any dispute, disagreement, or rejected claim, the Insured waives all rights to file a lawsuit in any state or federal court, and waives the right to a jury trial. All disputes must be settled through binding individual arbitration. The arbitration shall take place exclusively in Dover, Delaware, and shall be governed by Delaware law. The Insured is solely responsible for paying 100% of the arbitration fees, travel expenses, and filing fees in advance before any hearing can proceed.`
  }
];
