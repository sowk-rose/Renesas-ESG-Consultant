export type SignalSeverity = "watch" | "priority" | "critical";

export interface RegulatorySignal {
  id: string;
  title: string;
  source: string;
  region: string;
  theme: string;
  severity: SignalSeverity;
  summary: string;
  suggestedActions: string[];
  updated: string;
}

/** Seed items — wire to RSS / News API / internal tracker in production. */
export const REGULATORY_SIGNALS: RegulatorySignal[] = [
  {
    id: "csrd-2026",
    title: "CSRD assurance & EU value-chain data requests",
    source: "EU CSRD / ESRS",
    region: "EU",
    theme: "Disclosure & assurance",
    severity: "priority",
    summary:
      "Peer semiconductor issuers are strengthening double materiality narratives and supplier data loops ahead of assurance cycles.",
    suggestedActions: [
      "Confirm FY reporting boundary vs. upstream critical suppliers",
      "Align HR / Legal / Procurement on human capital & governance datapoints",
    ],
    updated: "2025-03-20",
  },
  {
    id: "sec-climate",
    title: "Climate-related disclosure expectations (investor & regulator)",
    source: "SEC / institutional investors",
    region: "US",
    theme: "Climate",
    severity: "watch",
    summary:
      "US-listed peers continue refining scenario analysis and CapEx alignment narratives; comparability across fabs and foundry partners remains a focus.",
    suggestedActions: [
      "Stress-test TCFD narrative against latest peer 10-K / CR language",
    ],
    updated: "2025-03-18",
  },
  {
    id: "due-diligence-chains",
    title: "Forced labour / supply-chain due diligence laws",
    source: "Multiple jurisdictions",
    region: "Global",
    theme: "Human rights / supply chain",
    severity: "critical",
    summary:
      "Cross-border due diligence expectations are converging; early alignment with Procurement and Legal reduces reactive remediation.",
    suggestedActions: [
      "Map high-risk commodities and geographies to internal due diligence playbooks",
      "Schedule HRWG / Procurement joint review of contractor standards",
    ],
    updated: "2025-03-15",
  },
];
