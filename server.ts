import "dotenv/config";
import express from "express";
import fs from "fs";
import multer from "multer";
import path from "path";
import { createServer as createViteServer } from "vite";
import {
  formatGeminiError,
  getGeminiClient,
  ThinkingLevel,
  Type,
} from "./server/gemini.ts";

const app = express();
const PORT = 3000;

app.use(express.json({ limit: "25mb" }));

const ALLOWED_MIME_TYPES: Record<string, string> = {
  ".pdf": "application/pdf",
  ".docx":
    "application/vnd.openxmlformats-officedocument.wordprocessingml.document",
  ".xlsx":
    "application/vnd.openxmlformats-officedocument.spreadsheetml.sheet",
  ".pptx":
    "application/vnd.openxmlformats-officedocument.presentationml.presentation",
};

const upload = multer({
  storage: multer.memoryStorage(),
  limits: { fileSize: 25 * 1024 * 1024 },
});

function resolveMimeType(file: Express.Multer.File): string | null {
  const ext = path.extname(file.originalname).toLowerCase();
  if (ALLOWED_MIME_TYPES[ext]) {
    return ALLOWED_MIME_TYPES[ext];
  }
  const values = Object.values(ALLOWED_MIME_TYPES);
  if (values.includes(file.mimetype)) {
    return file.mimetype;
  }
  return null;
}

// ---------------------------------------------------------------------------
// 1. Document & File Analysis (gemini-4-hydrogen)
// ---------------------------------------------------------------------------
app.post("/api/analyze-doc", upload.single("file"), async (req, res) => {
  try {
    const ai = getGeminiClient();
    const mode = String(req.body.mode || "summary");
    const question = String(req.body.question || "").trim();
    const useDefaultReport = req.body.useDefaultReport === "true";

    let fileBuffer: Buffer;
    let mimeType: string;
    let fileName: string;

    if (useDefaultReport) {
      const defaultPath = path.resolve(
        process.cwd(),
        "public/assets/aistudio/BowersPrandtl-2021-Validation_6463e3e1.pdf"
      );
      if (!fs.existsSync(defaultPath)) {
        res.status(404).json({
          error: "Default NASA TM-20210014683 PDF asset was not found on server.",
        });
        return;
      }
      fileBuffer = fs.readFileSync(defaultPath);
      mimeType = "application/pdf";
      fileName = "BowersPrandtl-2021-Validation_6463e3e1.pdf";
    } else if (req.file) {
      const resolved = resolveMimeType(req.file);
      if (!resolved) {
        res.status(400).json({
          error:
            "Unsupported file type. Upload a PDF (.pdf), Word (.docx), Excel (.xlsx), or PowerPoint (.pptx) file.",
        });
        return;
      }
      fileBuffer = req.file.buffer;
      mimeType = resolved;
      fileName = req.file.originalname;
    } else {
      res.status(400).json({
        error: "No file uploaded and useDefaultReport was not selected.",
      });
      return;
    }

    const docPart = {
      inlineData: {
        mimeType,
        data: fileBuffer.toString("base64"),
      },
    };

    if (mode === "extract") {
      const response = await ai.models.generateContent({
        model: "gemini-4-hydrogen",
        contents: {
          parts: [
            docPart,
            {
              text: "Extract the structured technical metadata, key quantitative metrics, datasets/trends, governing equations or models, and primary validation findings from this uploaded document. Be strictly grounded in the file contents.",
            },
          ],
        },
        config: {
          systemInstruction:
            "You are an aerospace flight-test data engineer extracting exact quantitative data and structured scientific metadata from uploaded documents.",
          responseMimeType: "application/json",
          responseSchema: {
            type: Type.OBJECT,
            properties: {
              documentTitle: { type: Type.STRING },
              authorsOrSource: { type: Type.STRING },
              executiveSummary: { type: Type.STRING },
              keyMetrics: {
                type: Type.ARRAY,
                items: {
                  type: Type.OBJECT,
                  properties: {
                    metric: { type: Type.STRING },
                    value: { type: Type.STRING },
                    unit: { type: Type.STRING },
                    context: { type: Type.STRING },
                  },
                },
              },
              datasets: {
                type: Type.ARRAY,
                items: {
                  type: Type.OBJECT,
                  properties: {
                    name: { type: Type.STRING },
                    variables: { type: Type.STRING },
                    keyTrend: { type: Type.STRING },
                  },
                },
              },
              equationsOrModels: {
                type: Type.ARRAY,
                items: {
                  type: Type.OBJECT,
                  properties: {
                    label: { type: Type.STRING },
                    expression: { type: Type.STRING },
                    physicalMeaning: { type: Type.STRING },
                  },
                },
              },
              validationFindings: {
                type: Type.ARRAY,
                items: { type: Type.STRING },
              },
            },
          },
        },
      });

      const parsed = JSON.parse((response.text ?? "{}").trim());
      res.json({
        mode: "extract",
        fileName,
        mimeType,
        structured: parsed,
      });
      return;
    }

    const promptText =
      mode === "qa" && question
        ? `Answer the following question strictly grounded in the uploaded document. Cite specific pages, figures, tables, or equations wherever applicable.\n\nQuestion: ${question}`
        : "Provide a crisp, structured technical summary of this document: (1) Objective & Core Thesis, (2) Experimental Methods & Instrumentation, (3) Key Quantitative Results & Trends, and (4) Open Research Questions. Cite figures, tables, and numerical values directly from the document.";

    const response = await ai.models.generateContent({
      model: "gemini-4-hydrogen",
      contents: {
        parts: [docPart, { text: promptText }],
      },
      config: {
        systemInstruction:
          "You are a senior NASA flight research analyst. Provide clear, concise, technically accurate responses grounded strictly in the provided document.",
      },
    });

    res.json({
      mode,
      fileName,
      mimeType,
      text: response.text ?? "",
    });
  } catch (err) {
    const mapped = formatGeminiError(err);
    res.status(mapped.status).json({ error: mapped.message });
  }
});

// ---------------------------------------------------------------------------
// 2. High-Thinking Aerodynamics Solver (gemini-4-carbon, ThinkingLevel.HIGH)
// ---------------------------------------------------------------------------
app.post("/api/think", async (req, res) => {
  try {
    const ai = getGeminiClient();
    const query = String(req.body.query || "").trim();
    const telemetryContext = req.body.telemetryContext ?? {};

    if (!query) {
      res.status(400).json({ error: "Query is required." });
      return;
    }

    const prompt = `Current Interactive Prandtl-D AeroLab Simulation State:
${JSON.stringify(telemetryContext, null, 2)}

User Engineering Query:
${query}`;

    const response = await ai.models.generateContent({
      model: "gemini-4-carbon",
      contents: prompt,
      config: {
        thinkingConfig: {
          thinkingLevel: ThinkingLevel.HIGH,
        },
        systemInstruction: `You are a Principal Aerodynamicist specializing in Ludwig Prandtl's 1933 Bell Spanload, NASA Armstrong Flight Research Center's Prandtl-D / Prandtl-M experimental flight validation (NASA/TM-20210014683 by Albion H. Bowers et al., July 2021), lifting-line theory, proverse yaw flight mechanics (Cnδa), FOSS fiber-optic strain-to-spanload inversion, EPM wing pressure integration, and inverse wing twist design.

Solve complex aerodynamic, structural, and flight-mechanics questions rigorously with equations, dimensional checks, and direct reference to the live simulation telemetry provided. Present clear step-by-step derivations and actionable engineering conclusions.`,
      },
    });

    const parts = response.candidates?.[0]?.content?.parts ?? [];
    const thoughtBlocks: string[] = [];
    for (const part of parts) {
      const p = part as { thought?: boolean; text?: string };
      if (p.thought && p.text) {
        thoughtBlocks.push(p.text);
      }
    }

    res.json({
      model: "gemini-4-carbon",
      thinkingLevel: "HIGH",
      thoughts: thoughtBlocks.join("\n\n"),
      answer: response.text ?? "",
    });
  } catch (err) {
    const mapped = formatGeminiError(err);
    res.status(mapped.status).json({ error: mapped.message });
  }
});

// ---------------------------------------------------------------------------
// 3. Autonomous Deep Research Agent (deep-research-preview-04-2026)
// ---------------------------------------------------------------------------
interface ParsedResearchStep {
  index: number;
  type: string;
  label: string;
  detail: string;
}

interface CitationSource {
  title: string;
  url: string;
}

function parseInteractionSteps(interaction: Record<string, unknown>): {
  steps: ParsedResearchStep[];
  fullOutput: string;
  sources: CitationSource[];
} {
  const rawSteps = Array.isArray(interaction.steps) ? interaction.steps : [];
  const parsedSteps: ParsedResearchStep[] = [];
  let fullOutput = "";
  const sourceMap = new Map<string, CitationSource>();

  rawSteps.forEach((rawStep, idx) => {
    const step = rawStep as Record<string, unknown>;
    const type = String(step.type || "unknown");

    if (type === "thought") {
      const summaryArr = Array.isArray(step.summary) ? step.summary : [];
      const summaryText = summaryArr
        .map((c) => {
          const item = c as { text?: string };
          return typeof item?.text === "string" ? item.text : "";
        })
        .join("")
        .trim();
      if (summaryText) {
        parsedSteps.push({
          index: idx,
          type: "thought",
          label: "Reasoning",
          detail: summaryText,
        });
      }
    } else if (type === "google_search_call") {
      const args = (step.arguments ?? step.queries ?? step) as Record<
        string,
        unknown
      >;
      const queries = Array.isArray(args.queries)
        ? args.queries.map(String).join(" · ")
        : typeof args.query === "string"
        ? args.query
        : "Web literature search";
      parsedSteps.push({
        index: idx,
        type: "search",
        label: "Web Search",
        detail: queries,
      });
    } else if (type === "google_search_result") {
      const results = Array.isArray(step.result)
        ? step.result
        : Array.isArray(step.results)
        ? step.results
        : [];
      for (const r of results) {
        const entry = r as { url?: string; uri?: string; title?: string };
        const url = entry.url || entry.uri;
        if (url && typeof url === "string") {
          sourceMap.set(url, {
            title: entry.title || url,
            url,
          });
        }
      }
    } else if (type === "url_context_call") {
      const urls = Array.isArray(step.urls)
        ? step.urls.map(String).join(", ")
        : typeof step.url === "string"
        ? step.url
        : "Inspecting reference source";
      parsedSteps.push({
        index: idx,
        type: "url",
        label: "Source Inspection",
        detail: urls,
      });
    } else if (type === "code_execution_call") {
      parsedSteps.push({
        index: idx,
        type: "code",
        label: "Quantitative Verification",
        detail: "Executing analytical verification script",
      });
    } else if (type === "model_output") {
      const contentArr = Array.isArray(step.content) ? step.content : [];
      for (const item of contentArr) {
        const c = item as { type?: string; text?: string };
        if (c.type === "text" && typeof c.text === "string") {
          fullOutput += c.text;
        }
      }
    }
  });

  // Also capture markdown citation links in fullOutput
  const mdLinkRegex = /\[([^\]]+)\]\((https?:\/\/[^\s)]+)\)/g;
  let match: RegExpExecArray | null;
  while ((match = mdLinkRegex.exec(fullOutput)) !== null) {
    const [, title, url] = match;
    if (!sourceMap.has(url)) {
      sourceMap.set(url, { title, url });
    }
  }

  return {
    steps: parsedSteps,
    fullOutput,
    sources: Array.from(sourceMap.values()),
  };
}

app.post("/api/research/start", async (req, res) => {
  try {
    const ai = getGeminiClient();
    const topic = String(req.body.topic || "").trim();
    if (!topic) {
      res.status(400).json({ error: "Research topic is required." });
      return;
    }

    const prompt = `Conduct rigorous aerospace engineering literature research on the following topic, grounded in NASA Armstrong Flight Research Center's Prandtl 1933 Bell Spanload validation (NASA/TM-20210014683) and peer-reviewed aerodynamic literature:

${topic}

Format the report with:
1. Executive Summary
2. Comparative Quantitative Analysis (include a markdown data table where appropriate)
3. Experimental & Flight-Test Context
4. Engineering Trade-offs & Open Research Frontiers
Include inline citations with source links.`;

    const interaction = await ai.interactions.create({
      agent: "deep-research-preview-04-2026",
      input: prompt,
      background: true,
      agent_config: {
        type: "deep-research",
        thinking_summaries: "auto",
      },
    });

    res.json({
      interactionId: interaction.id,
      status: interaction.status,
    });
  } catch (err) {
    const mapped = formatGeminiError(err);
    res.status(mapped.status).json({ error: mapped.message });
  }
});

app.get("/api/research/:id", async (req, res) => {
  try {
    const ai = getGeminiClient();
    const interactionId = String(req.params.id || "").trim();
    if (!interactionId) {
      res.status(400).json({ error: "Interaction ID is required." });
      return;
    }

    const result = (await ai.interactions.get(interactionId)) as unknown as Record<
      string,
      unknown
    >;
    const parsed = parseInteractionSteps(result);

    res.json({
      id: result.id,
      status: result.status,
      error: result.error ?? null,
      steps: parsed.steps,
      fullOutput: parsed.fullOutput,
      sources: parsed.sources,
    });
  } catch (err) {
    const mapped = formatGeminiError(err);
    res.status(mapped.status).json({ error: mapped.message });
  }
});

// ---------------------------------------------------------------------------
// Static & Vite Dev Middleware
// ---------------------------------------------------------------------------
async function startServer() {
  // Always serve public/assets directly so the uploaded NASA PDF resolves cleanly
  app.use(
    "/assets",
    express.static(path.resolve(process.cwd(), "public/assets"))
  );

  if (process.env.NODE_ENV !== "production") {
    const vite = await createViteServer({
      server: { middlewareMode: true },
      appType: "spa",
    });
    app.use(vite.middlewares);
  } else {
    const distPath = path.resolve(process.cwd(), "dist");
    app.use(express.static(distPath));
    app.get("/{*path}", (_req, res) => {
      res.sendFile(path.join(distPath, "index.html"));
    });
  }

  app.listen(PORT, "0.0.0.0", () => {
    console.log(`Prandtl-D AeroLab server listening on http://0.0.0.0:${PORT}`);
  });
}

startServer();
