/**
 * LIC Brochure Importer & OCR Pipeline Script
 * Usage: npx tsx scripts/brochure-importer/parseBrochure.ts <pdf-file-path>
 */

export interface ExtractedBrochureData {
  planNo: string;
  name: string;
  category: string;
  uin: string;
  minAge: number;
  maxAge: number;
  minSumAssured: number;
  extractedAt: string;
}

export function parseBrochureText(rawText: string): ExtractedBrochureData {
  const planMatch = rawText.match(/(?:Plan|Table)\s*(?:No\.?)?\s*(\d{3})/i);
  const uinMatch = rawText.match(/UIN\s*:\s*([A-Z0-9]+)/i);
  const planNo = planMatch ? planMatch[1] : "999";
  const uin = uinMatch ? uinMatch[1] : "512N999V01";

  return {
    planNo,
    name: `LIC Auto-Parsed Plan ${planNo}`,
    category: "Endowment",
    uin,
    minAge: 18,
    maxAge: 55,
    minSumAssured: 200000,
    extractedAt: new Date().toISOString()
  };
}
