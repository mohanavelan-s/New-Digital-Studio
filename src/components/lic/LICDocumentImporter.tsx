import React, { useState } from "react";
import { 
  Upload, 
  FileText, 
  CheckCircle, 
  AlertCircle, 
  Sparkles, 
  ArrowRight, 
  Layers, 
  BookOpen 
} from "lucide-react";
import { LICPlan } from "../../modules/lic/types";

interface LICDocumentImporterProps {
  onPlanImported: (plan: LICPlan) => void;
}

export const LICDocumentImporter: React.FC<LICDocumentImporterProps> = ({
  onPlanImported
}) => {
  const [fileName, setFileName] = useState("");
  const [sourceType, setSourceType] = useState<"brochure" | "circular" | "ananda">("brochure");
  const [isUploading, setIsUploading] = useState(false);
  const [importedPlan, setImportedPlan] = useState<LICPlan | null>(null);

  const handleSimulateUpload = async (e: React.FormEvent) => {
    e.preventDefault();
    setIsUploading(true);

    try {
      const res = await fetch("/api/lic/importer/upload", {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({
          fileName: fileName || "LIC_Official_Circular_2026.pdf",
          sourceType
        })
      });

      const data = await res.json();
      if (data.extractedPlan) {
        setImportedPlan(data.extractedPlan);
        onPlanImported(data.extractedPlan);
      }
    } catch (err) {
      console.error(err);
    } finally {
      setIsUploading(false);
    }
  };

  return (
    <div className="space-y-6">
      <div className="bg-white dark:bg-slate-900 rounded-2xl border border-slate-200 dark:border-slate-800 p-6 shadow-sm space-y-4">
        <div>
          <span className="text-xs font-bold text-blue-600 uppercase tracking-wider">Automated Actuarial OCR & NLP Pipeline</span>
          <h2 className="text-xl font-bold text-slate-900 dark:text-white mt-1">
            Import Official LIC Plan Circular / Brochure
          </h2>
          <p className="text-slate-500 text-xs mt-1 max-w-2xl">
            Upload PDF circulars, official LIC brochures, or ANANDA e-policy document scans. The parser extracts tabular premium rates, age eligibility, and benefit rules into the live Knowledge Base.
          </p>
        </div>

        <form onSubmit={handleSimulateUpload} className="space-y-4 max-w-xl text-xs">
          <div>
            <label className="block text-slate-700 dark:text-slate-300 font-semibold mb-1">Document Type</label>
            <select
              value={sourceType}
              onChange={(e) => setSourceType(e.target.value as any)}
              className="w-full px-3 py-2 bg-slate-50 dark:bg-slate-800 border border-slate-200 dark:border-slate-700 rounded-lg text-slate-900 dark:text-white font-medium"
            >
              <option value="brochure">Official Sales Brochure PDF</option>
              <option value="circular">Actuarial Rate Circular / Circular PDF</option>
              <option value="ananda">ANANDA Digital Proposal Form Scan</option>
            </select>
          </div>

          <div>
            <label className="block text-slate-700 dark:text-slate-300 font-semibold mb-1">Document File Name / Path</label>
            <div className="flex gap-2">
              <input
                type="text"
                placeholder="e.g. LIC_Plan_900_Circular_2026.pdf"
                value={fileName}
                onChange={(e) => setFileName(e.target.value)}
                className="flex-1 px-3 py-2 bg-slate-50 dark:bg-slate-800 border border-slate-200 dark:border-slate-700 rounded-lg text-slate-900 dark:text-white font-mono"
              />
              <button
                type="submit"
                disabled={isUploading}
                className="bg-blue-600 hover:bg-blue-500 text-white font-bold px-4 py-2 rounded-lg transition flex items-center gap-2 cursor-pointer"
              >
                <Upload className="w-4 h-4" />
                {isUploading ? "Extracting Rules..." : "Parse & Index"}
              </button>
            </div>
          </div>
        </form>
      </div>

      {/* Imported Result */}
      {importedPlan && (
        <div className="bg-emerald-50 dark:bg-emerald-950/30 rounded-xl border border-emerald-200 dark:border-emerald-900/40 p-5 space-y-3 animate-in fade-in duration-300 text-xs">
          <div className="flex items-center justify-between">
            <span className="font-bold text-emerald-800 dark:text-emerald-300 flex items-center gap-2 text-sm">
              <CheckCircle className="w-5 h-5 text-emerald-600" />
              Document Successfully Indexed into Knowledge Base
            </span>
            <span className="bg-emerald-100 text-emerald-800 font-bold px-2.5 py-0.5 rounded text-[10px]">
              Plan No: {importedPlan.planNo}
            </span>
          </div>

          <p className="text-emerald-900 dark:text-emerald-200 font-medium">
            <strong>Name:</strong> {importedPlan.name} | <strong>UIN:</strong> {importedPlan.uin}
          </p>

          <div className="bg-white/80 dark:bg-slate-900/80 p-3 rounded-lg border border-emerald-100 dark:border-slate-800 space-y-1 text-slate-700 dark:text-slate-300">
            <div>Summary: {importedPlan.summary}</div>
            <div>Maturity: {importedPlan.benefits.maturityBenefit}</div>
            <div>Death Cover: {importedPlan.benefits.deathBenefit}</div>
          </div>
        </div>
      )}
    </div>
  );
};
