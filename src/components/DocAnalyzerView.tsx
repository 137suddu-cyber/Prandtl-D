import React, { useRef, useState } from "react";
import { FileText, Loader2, Send, Table2, Upload } from "lucide-react";
import ReactMarkdown from "react-markdown";
import remarkGfm from "remark-gfm";

interface StructuredExtraction {
  documentTitle?: string;
  authorsOrSource?: string;
  executiveSummary?: string;
  keyMetrics?: Array<{ metric: string; value: string; unit: string; context: string }>;
  datasets?: Array<{ name: string; variables: string; keyTrend: string }>;
  equationsOrModels?: Array<{ label: string; expression: string; physicalMeaning: string }>;
  validationFindings?: string[];
}

type AnalysisMode = "summary" | "extract" | "qa";

const SAMPLE_QUESTIONS = [
  "How does the Prandtl 1933 bell spanload eliminate adverse yaw compared to the 1921 elliptical spanload?",
  "Summarize the FOSS calibration proof test and explain why filtering was required before differentiating strain data.",
  "What were the exact noise and flow-velocity measurements from the 5-blade 3D-printed box fan experiment?",
  "Why does classical geometric Mean Aerodynamic Chord (MAC) fail for the Prandtl-D3 bell wing, and what did Table A1 find?",
];

export const DocAnalyzerView: React.FC = () => {
  const fileInputRef = useRef<HTMLInputElement | null>(null);
  const [useDefaultReport, setUseDefaultReport] = useState(true);
  const [selectedFile, setSelectedFile] = useState<File | null>(null);
  const [mode, setMode] = useState<AnalysisMode>("extract");
  const [question, setQuestion] = useState(SAMPLE_QUESTIONS[0]);
  const [loading, setLoading] = useState(false);
  const [error, setError] = useState<string | null>(null);
  const [markdownOutput, setMarkdownOutput] = useState<string | null>(null);
  const [structuredOutput, setStructuredOutput] = useState<StructuredExtraction | null>(null);
  const [analyzedFileName, setAnalyzedFileName] = useState<string | null>(null);

  const handleFileChange = (e: React.ChangeEvent<HTMLInputElement>) => {
    const file = e.target.files?.[0];
    if (file) {
      setSelectedFile(file);
      setUseDefaultReport(false);
      setError(null);
    }
  };

  const runAnalysis = async (overrideMode?: AnalysisMode, overrideQuestion?: string) => {
    const activeMode = overrideMode ?? mode;
    const activeQuestion = overrideQuestion ?? question;

    if (!useDefaultReport && !selectedFile) {
      setError("Select the NASA report or upload a .pdf, .docx, .xlsx, or .pptx file first.");
      return;
    }
    if (activeMode === "qa" && !activeQuestion.trim()) {
      setError("Enter a question grounded in the selected document.");
      return;
    }

    setLoading(true);
    setError(null);

    try {
      const formData = new FormData();
      formData.append("mode", activeMode);
      if (activeMode === "qa") {
        formData.append("question", activeQuestion.trim());
      }
      if (useDefaultReport) {
        formData.append("useDefaultReport", "true");
      } else if (selectedFile) {
        formData.append("file", selectedFile);
      }

      const response = await fetch("/api/analyze-doc", {
        method: "POST",
        body: formData,
      });
      const data = await response.json();
      if (!response.ok) {
        throw new Error(data.error || `Document analysis failed (${response.status}).`);
      }

      setAnalyzedFileName(data.fileName || "Document");
      if (data.mode === "extract") {
        setStructuredOutput(data.structured ?? null);
        setMarkdownOutput(null);
      } else {
        setMarkdownOutput(data.text || "");
        setStructuredOutput(null);
      }
    } catch (err) {
      setError(err instanceof Error ? err.message : "Failed to analyze document.");
    } finally {
      setLoading(false);
    }
  };

  return (
    <div className="grid grid-cols-1 lg:grid-cols-[340px_1fr] gap-6 items-start">
      {/* Left Document Source & Mode Rail */}
      <aside className="bg-white border border-slate-200 rounded-md p-5 space-y-5">
        <div>
          <h2 className="text-sm font-semibold text-slate-900">
            Document & File Analyzer
          </h2>
          <p className="text-xs text-slate-500 mt-1">
            Analyze the NASA Prandtl-D report or upload your own PDF, Word, Excel, or PowerPoint files.
          </p>
        </div>

        {/* Source Selection */}
        <div className="space-y-2.5">
          <div className="text-xs font-medium text-slate-700">Active Document</div>
          <button
            type="button"
            onClick={() => {
              setUseDefaultReport(true);
              setError(null);
            }}
            className={`w-full text-left p-3 rounded-sm border transition-colors cursor-pointer ${
              useDefaultReport
                ? "border-blue-700 bg-blue-50/70"
                : "border-slate-200 bg-white hover:bg-slate-50"
            }`}
          >
            <div className="flex items-center gap-2 text-xs font-medium text-slate-900">
              <FileText className="w-4 h-4 text-blue-700 shrink-0" />
              <span className="truncate">NASA/TM-20210014683 (Uploaded PDF)</span>
            </div>
            <div className="text-[11px] text-slate-500 mt-1 pl-6">
              Bowers et al., July 2021 · 34 pages
            </div>
          </button>

          <input
            ref={fileInputRef}
            type="file"
            accept=".pdf,.docx,.xlsx,.pptx,application/pdf,application/vnd.openxmlformats-officedocument.wordprocessingml.document,application/vnd.openxmlformats-officedocument.spreadsheetml.sheet,application/vnd.openxmlformats-officedocument.presentationml.presentation"
            onChange={handleFileChange}
            className="hidden"
          />

          <button
            type="button"
            onClick={() => fileInputRef.current?.click()}
            className={`w-full text-left p-3 rounded-sm border border-dashed transition-colors cursor-pointer ${
              !useDefaultReport && selectedFile
                ? "border-blue-700 bg-blue-50/70"
                : "border-slate-300 bg-slate-50 hover:bg-slate-100"
            }`}
          >
            <div className="flex items-center gap-2 text-xs font-medium text-slate-800">
              <Upload className="w-4 h-4 text-slate-600 shrink-0" />
              <span className="truncate">
                {selectedFile ? selectedFile.name : "Upload .pdf, .docx, .xlsx, or .pptx"}
              </span>
            </div>
            <div className="text-[11px] text-slate-500 mt-1 pl-6">
              {selectedFile
                ? `${(selectedFile.size / 1024).toFixed(1)} KB · Click to replace`
                : "Up to 25 MB · Sent directly to server"}
            </div>
          </button>
        </div>

        <hr className="border-slate-200" />

        {/* Mode Segmented Buttons */}
        <div className="space-y-2">
          <div className="text-xs font-medium text-slate-700">Analysis Mode</div>
          <div className="flex items-center gap-1 p-1 bg-slate-100 rounded-sm">
            {[
              { id: "extract" as const, label: "Extract Data" },
              { id: "summary" as const, label: "Summary" },
              { id: "qa" as const, label: "Ask Q&A" },
            ].map((item) => (
              <button
                key={item.id}
                type="button"
                onClick={() => setMode(item.id)}
                className={`flex-1 py-1.5 px-2 text-xs font-medium rounded-xs transition-colors whitespace-nowrap cursor-pointer ${
                  mode === item.id
                    ? "bg-white text-slate-900 shadow-xs"
                    : "text-slate-600 hover:text-slate-900"
                }`}
              >
                {item.label}
              </button>
            ))}
          </div>
        </div>

        {mode === "qa" && (
          <div className="space-y-2.5">
            <label htmlFor="doc-qa-input" className="block text-xs font-medium text-slate-700">
              Question Grounded in Document
            </label>
            <textarea
              id="doc-qa-input"
              rows={3}
              value={question}
              onChange={(e) => setQuestion(e.target.value)}
              placeholder="Ask about figures, equations, flight measurements, or tables..."
              className="w-full px-3 py-2 text-xs text-slate-900 bg-white border border-slate-300 rounded-sm focus:outline-none focus:border-blue-700"
            />
            <div className="space-y-1">
              <div className="text-[11px] text-slate-500">Suggested technical questions:</div>
              {SAMPLE_QUESTIONS.map((q) => (
                <button
                  key={q}
                  type="button"
                  onClick={() => setQuestion(q)}
                  className="w-full text-left text-[11px] text-slate-600 hover:text-blue-700 py-1 border-b border-slate-100 last:border-b-0 cursor-pointer"
                >
                  {q}
                </button>
              ))}
            </div>
          </div>
        )}

        <button
          type="button"
          disabled={loading}
          onClick={() => runAnalysis()}
          className="w-full inline-flex items-center justify-center gap-2 px-4 py-2.5 text-xs font-medium text-white bg-blue-700 hover:bg-blue-800 disabled:opacity-50 rounded-sm transition-colors cursor-pointer"
        >
          {loading ? (
            <>
              <Loader2 className="w-4 h-4 animate-spin" />
              Analyzing Document...
            </>
          ) : mode === "extract" ? (
            <>
              <Table2 className="w-4 h-4" />
              Extract Structured Data
            </>
          ) : mode === "qa" ? (
            <>
              <Send className="w-4 h-4" />
              Answer Question
            </>
          ) : (
            <>
              <FileText className="w-4 h-4" />
              Summarize Document
            </>
          )}
        </button>
      </aside>

      {/* Right Output Panel */}
      <div className="bg-white border border-slate-200 rounded-md min-h-[520px] flex flex-col">
        <div className="px-5 py-3.5 border-b border-slate-200 flex items-center justify-between gap-3">
          <div>
            <h3 className="text-sm font-semibold text-slate-900">
              {analyzedFileName
                ? `Analysis Output · ${analyzedFileName}`
                : "Grounded Document Analysis Output"}
            </h3>
            <p className="text-xs text-slate-500 mt-0.5">
              Powered server-side by Gemini 4 Hydrogen multimodal file understanding
            </p>
          </div>
        </div>

        <div className="p-6 flex-1">
          {error && (
            <div className="p-4 bg-rose-50 border border-rose-200 rounded-sm text-xs text-rose-800">
              <strong className="font-semibold">Error:</strong> {error}
            </div>
          )}

          {loading && (
            <div className="py-16 flex flex-col items-center justify-center text-center gap-3 text-slate-500">
              <Loader2 className="w-6 h-6 animate-spin text-blue-700" />
              <div className="text-sm font-medium text-slate-800">
                Parsing document pages, figures, and tables...
              </div>
              <p className="text-xs max-w-md">
                Inspecting full document contents directly on the server.
              </p>
            </div>
          )}

          {!loading && !error && !markdownOutput && !structuredOutput && (
            <div className="py-16 text-center max-w-md mx-auto space-y-3">
              <FileText className="w-8 h-8 text-slate-300 mx-auto" />
              <h4 className="text-sm font-semibold text-slate-800">
                Ready to Analyze Document
              </h4>
              <p className="text-xs text-slate-500 leading-relaxed">
                Run structured data extraction, executive summarization, or grounded technical Q&A on the uploaded NASA Prandtl-D report or any PDF, Word, Excel, or PowerPoint file.
              </p>
            </div>
          )}

          {!loading && structuredOutput && (
            <div className="space-y-6">
              <div className="pb-4 border-b border-slate-200">
                <h4 className="text-base font-semibold text-slate-900">
                  {structuredOutput.documentTitle || "Extracted Document Report"}
                </h4>
                {structuredOutput.authorsOrSource && (
                  <p className="text-xs text-slate-500 mt-1">
                    {structuredOutput.authorsOrSource}
                  </p>
                )}
                {structuredOutput.executiveSummary && (
                  <p className="text-sm text-slate-700 mt-3 leading-relaxed">
                    {structuredOutput.executiveSummary}
                  </p>
                )}
              </div>

              {structuredOutput.keyMetrics && structuredOutput.keyMetrics.length > 0 && (
                <div className="space-y-2.5">
                  <h5 className="text-xs font-semibold text-slate-700">
                    Extracted Quantitative Metrics
                  </h5>
                  <div className="overflow-x-auto border border-slate-200 rounded-sm">
                    <table className="w-full text-left text-xs border-collapse">
                      <thead>
                        <tr className="border-b border-slate-200 bg-slate-50 text-slate-600">
                          <th className="py-2 px-3 font-medium">Metric</th>
                          <th className="py-2 px-3 font-mono font-medium text-right">Value</th>
                          <th className="py-2 px-3 font-mono font-medium">Unit</th>
                          <th className="py-2 px-3 font-medium">Experimental Context</th>
                        </tr>
                      </thead>
                      <tbody className="divide-y divide-slate-100">
                        {structuredOutput.keyMetrics.map((m, i) => (
                          <tr key={i} className="hover:bg-slate-50">
                            <td className="py-2 px-3 font-medium text-slate-900">{m.metric}</td>
                            <td className="py-2 px-3 font-mono tabular-nums text-right font-semibold text-blue-700">
                              {m.value}
                            </td>
                            <td className="py-2 px-3 font-mono text-slate-500">{m.unit}</td>
                            <td className="py-2 px-3 text-slate-600">{m.context}</td>
                          </tr>
                        ))}
                      </tbody>
                    </table>
                  </div>
                </div>
              )}

              {structuredOutput.datasets && structuredOutput.datasets.length > 0 && (
                <div className="space-y-2.5">
                  <h5 className="text-xs font-semibold text-slate-700">
                    Extracted Datasets & Observed Trends
                  </h5>
                  <div className="divide-y divide-slate-200 border border-slate-200 rounded-sm">
                    {structuredOutput.datasets.map((ds, i) => (
                      <div key={i} className="p-3.5 text-xs space-y-1">
                        <div className="font-semibold text-slate-900">{ds.name}</div>
                        <div className="font-mono text-slate-500">Variables: {ds.variables}</div>
                        <div className="text-slate-700">{ds.keyTrend}</div>
                      </div>
                    ))}
                  </div>
                </div>
              )}

              {structuredOutput.equationsOrModels &&
                structuredOutput.equationsOrModels.length > 0 && (
                  <div className="space-y-2.5">
                    <h5 className="text-xs font-semibold text-slate-700">
                      Governing Equations & Analytical Models
                    </h5>
                    <div className="divide-y divide-slate-200 border border-slate-200 rounded-sm">
                      {structuredOutput.equationsOrModels.map((eq, i) => (
                        <div key={i} className="p-3.5 text-xs space-y-1">
                          <div className="font-semibold text-slate-900">{eq.label}</div>
                          <div className="font-mono text-blue-800 bg-slate-50 px-2.5 py-1.5 rounded-xs">
                            {eq.expression}
                          </div>
                          <div className="text-slate-600">{eq.physicalMeaning}</div>
                        </div>
                      ))}
                    </div>
                  </div>
                )}

              {structuredOutput.validationFindings &&
                structuredOutput.validationFindings.length > 0 && (
                  <div className="space-y-2">
                    <h5 className="text-xs font-semibold text-slate-700">
                      Primary Validation Findings
                    </h5>
                    <ul className="list-disc pl-5 space-y-1.5 text-xs text-slate-700 leading-relaxed">
                      {structuredOutput.validationFindings.map((f, i) => (
                        <li key={i}>{f}</li>
                      ))}
                    </ul>
                  </div>
                )}
            </div>
          )}

          {!loading && markdownOutput && (
            <div className="prose prose-sm prose-slate max-w-none text-slate-800 leading-relaxed">
              <ReactMarkdown remarkPlugins={[remarkGfm]}>{markdownOutput}</ReactMarkdown>
            </div>
          )}
        </div>
      </div>
    </div>
  );
};
