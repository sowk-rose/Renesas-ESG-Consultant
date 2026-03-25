/** Peer semiconductor companies for ESG / disclosure benchmarking (editable source data). */

export type BenchmarkCompanyId =
  | "renesas"
  | "ti"
  | "stmicro"
  | "nxp"
  | "onsemi"
  | "microchip"
  | "infineon"
  | "adi";

export type BenchmarkDimension =
  | "tcfd"
  | "cdp"
  | "sbti"
  | "csrd_scope"
  | "human_rights_program"
  | "supply_chain_due_diligence";

export type Maturity = "none" | "limited" | "developing" | "leading" | "unknown";

export interface BenchmarkCompany {
  id: BenchmarkCompanyId;
  name: string;
  shortName: string;
  hq: string;
  isFocus: boolean;
}

export const BENCHMARK_COMPANIES: BenchmarkCompany[] = [
  {
    id: "renesas",
    name: "Renesas Electronics",
    shortName: "Renesas",
    hq: "Japan",
    isFocus: true,
  },
  {
    id: "ti",
    name: "Texas Instruments",
    shortName: "TI",
    hq: "United States",
    isFocus: false,
  },
  {
    id: "stmicro",
    name: "STMicroelectronics",
    shortName: "ST",
    hq: "Switzerland / Italy / France",
    isFocus: false,
  },
  {
    id: "nxp",
    name: "NXP Semiconductors",
    shortName: "NXP",
    hq: "Netherlands",
    isFocus: false,
  },
  {
    id: "onsemi",
    name: "ON Semiconductor (onsemi)",
    shortName: "onsemi",
    hq: "United States",
    isFocus: false,
  },
  {
    id: "microchip",
    name: "Microchip Technology",
    shortName: "Microchip",
    hq: "United States",
    isFocus: false,
  },
  {
    id: "infineon",
    name: "Infineon Technologies",
    shortName: "Infineon",
    hq: "Germany",
    isFocus: false,
  },
  {
    id: "adi",
    name: "Analog Devices (ADI)",
    shortName: "ADI",
    hq: "United States",
    isFocus: false,
  },
];

export const BENCHMARK_DIMENSION_LABELS: Record<BenchmarkDimension, string> = {
  tcfd: "Climate disclosure (TCFD-style)",
  cdp: "CDP (Climate / Water / Forests)",
  sbti: "Science-based targets (SBTi)",
  csrd_scope: "EU CSRD / ESRS exposure (incl. value chain)",
  human_rights_program: "Human rights policy & grievance",
  supply_chain_due_diligence: "Responsible sourcing / conflict minerals",
};

/**
 * Illustrative maturity only — replace with verified annual report / rating data.
 */
export const BENCHMARK_MATRIX: Record<BenchmarkDimension, Record<BenchmarkCompanyId, Maturity>> = {
  tcfd: {
    renesas: "developing",
    ti: "leading",
    stmicro: "leading",
    nxp: "leading",
    onsemi: "leading",
    microchip: "limited",
    infineon: "leading",
    adi: "leading",
  },
  cdp: {
    renesas: "developing",
    ti: "leading",
    stmicro: "leading",
    nxp: "developing",
    onsemi: "leading",
    microchip: "limited",
    infineon: "leading",
    adi: "leading",
  },
  sbti: {
    renesas: "developing",
    ti: "leading",
    stmicro: "leading",
    nxp: "leading",
    onsemi: "leading",
    microchip: "limited",
    infineon: "leading",
    adi: "leading",
  },
  csrd_scope: {
    renesas: "developing",
    ti: "developing",
    stmicro: "leading",
    nxp: "leading",
    onsemi: "developing",
    microchip: "limited",
    infineon: "leading",
    adi: "developing",
  },
  human_rights_program: {
    renesas: "developing",
    ti: "leading",
    stmicro: "leading",
    nxp: "developing",
    onsemi: "leading",
    microchip: "limited",
    infineon: "leading",
    adi: "leading",
  },
  supply_chain_due_diligence: {
    renesas: "developing",
    ti: "leading",
    stmicro: "leading",
    nxp: "developing",
    onsemi: "leading",
    microchip: "developing",
    infineon: "leading",
    adi: "leading",
  },
};

export function maturityLabel(m: Maturity): string {
  switch (m) {
    case "none":
      return "Not observed";
    case "limited":
      return "Limited";
    case "developing":
      return "Developing";
    case "leading":
      return "Leading";
    case "unknown":
      return "Unknown";
    default:
      return m;
  }
}

export const MATURITY_ORDER: Maturity[] = [
  "none",
  "limited",
  "developing",
  "leading",
  "unknown",
];
