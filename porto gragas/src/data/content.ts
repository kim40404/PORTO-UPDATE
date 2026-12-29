import { assets } from "./assets";

export type VisualKind =
  | "auditor"
  | "pillars"
  | "dataset"
  | "embedding"
  | "funnel"
  | "mlops"
  | "shap"
  | "precision"
  | "histogram"
  | "chunks"
  | "sensor"
  | "growth"
  | "clusters"
  | "dendrogram"
  | "radar"
  | "validation"
  | "matchgraph"
  | "dream"
  | "rag"
  | "heatmap"
  | "layers";

export type ProjectGroup = "Agent Infra" | "Creative & DevRel" | "AI & LLM" | "MLOps" | "Data" | "Product" | "IoT";

export interface Shot {
  src: string;
  caption: string;
}

export interface Figure {
  kind: VisualKind;
  caption: string;
}

export interface Project {
  index: string;
  id: string;
  title: string;
  subtitle: string;
  year: string;
  group: ProjectGroup;
  category: string;
  /** one-sentence summary, shown first */
  summary: string;
  /** how it actually works, from the repo */
  detail: string;
  /** concrete facts pulled from the README */
  facts: { k: string; v: string }[];
  stack: string[];
  figures: Figure[];
  shots?: Shot[];
  href?: string;
  linkLabel?: string;
  demo?: string;
  demoLabel?: string;
  note?: string;
  metric: { value: string; label: string };
}

export interface WritingArticle {
  id: string;
  number: string;
  title: string;
  date: string;
  read: string;
  category: string;
  description: string;
  premise: string;
  metrics: { value: string; label: string }[];
  visual: { image: string; caption: string };
  sections: { title: string; body: string }[];
  sources: { label: string; href: string }[];
}

export const profile = {
  name: "Kimsang Silalahi",
  first: "Kimsang",
  last: "Silalahi",
  monogram: "KS",
  role: "Applied AI · DevRel · Creative Tech",
  location: "Medan, Indonesia",
  timezone: "Asia/Jakarta",
  tzLabel: "WIB",
  email: "kimsilalahi@gmail.com",
  phone: "+62 812-4689-4985",
  whatsapp: "https://wa.me/6281246894985",
  github: "https://github.com/kim40404",
  huggingface: "https://huggingface.co/Kimsang766",
  linkedin: "https://www.linkedin.com/in/kimsang-silalahi-3a8b13308/",
  tiktok: "https://www.tiktok.com/@fable6_",
  cvUrl: assets.cvPdf,
  portfolioPdfUrl: assets.portfolioPdf,
  availability: "Open to Applied AI, DevRel & Creative Tech roles",
};

export const heroHighlights = [
  { value: "3× P@50", label: "~79M Search Rows" },
  { value: "5 OSS", label: "npm & MCP CLIs" },
  { value: "~860K+", label: "Organic Video Views" },
  { value: "3.78", label: "CS Cum Laude · 18/18" },
];

export interface SpecialistPortal {
  id: string;
  index: string;
  shortTag: string;
  shortTitle: string;
  eyebrow: string;
  title: string;
  domain: string;
  href: string;
  preview: string;
  dotColor: string;
  summary: string;
  metrics: { value: string; label: string }[];
}

export const specialistPortals: SpecialistPortal[] = [
  {
    id: "applied-ai",
    index: "01",
    shortTag: "Systems & ML",
    shortTitle: "Applied AI Engineer",
    eyebrow: "Agents · MCP Guardrails · Search ML & MLOps",
    title: "Applied AI Engineer",
    domain: "kimsang-applied-ai.vercel.app",
    href: "https://kimsang-applied-ai.vercel.app",
    preview: assets.portalAppliedAi,
    dotColor: "#3B82F6",
    summary:
      "Deterministic 0.06 ms MCP firewalls, git-worktree A/B evaluation harnesses, resilient FastAPI/Llama apps, and ~79M-row DuckDB ranking pipelines.",
    metrics: [
      { value: "0.24→0.74", label: "Precision@50 (~79M rows)" },
      { value: "0.06 ms", label: "Runtime MCP Firewall" },
    ],
  },
  {
    id: "devrel",
    index: "02",
    shortTag: "Education & DX",
    shortTitle: "AI Developer Advocate",
    eyebrow: "Open-Source DX · Voiced Tutorials · Workshops",
    title: "AI Developer Advocate",
    domain: "kimsang-devrel.vercel.app",
    href: "https://kimsang-devrel.vercel.app",
    preview: assets.portalDevrel,
    dotColor: "#2DD4BF",
    summary:
      "5 zero-dependency npm/MCP packages with 4-path 30-second onboarding, 2,100+ HF dataset downloads, and technical tutorials watched ~860,000+ times.",
    metrics: [
      { value: "265.4K", label: "Claude Code Walkthrough" },
      { value: "5 OSS", label: "npm CLIs & Glama MCPs" },
    ],
  },
  {
    id: "creative-tech",
    index: "03",
    shortTag: "Motion & Media",
    shortTitle: "AI Creative Technologist",
    eyebrow: "60fps Code Motion · Content OS · 3D Worlds",
    title: "AI Creative Technologist",
    domain: "kimsang-creative-tech.vercel.app",
    href: "https://kimsang-creative-tech.vercel.app",
    preview: assets.portalCreativeTech,
    dotColor: "#EE5A18",
    summary:
      "Programmatic 60fps Playwright/Remotion cinema studio with word-synced ElevenLabs voice, 10-platform Telegram-gated Content OS, and 1,000+ DAU 3D worlds.",
    metrics: [
      { value: "~860K+", label: "Organic @fable6_ Views" },
      { value: "10 Ch.", label: "Content OS + HITL Gate" },
    ],
  },
];

export const manifesto =
  "I build AI agents, open-source MCP developer tools and 60fps programmatic media systems that move beyond *demos* — shipped with the benchmarks and audience reach to prove they hold.";

export const stats = [
  { value: "16", suffix: "", label: "Shipped AI systems & npm/MCP packages" },
  { value: "79M", suffix: "", label: "Search rows ranked via DuckDB (3× lift)" },
  { value: "860K", suffix: "+", label: "Organic views via 60fps code studio" },
  { value: "18", suffix: "/18", label: "Anthropic Academy official courses" },
];

export const groups: ("All" | ProjectGroup)[] = ["All", "Agent Infra", "Creative & DevRel", "AI & LLM", "MLOps", "Data", "Product", "IoT"];

export const projects: Project[] = [
  {
    index: "01",
    id: "agentwall",
    title: "agentwall",
    subtitle: "Runtime firewall for AI coding agents & MCP",
    year: "2026",
    group: "Agent Infra",
    category: "npm: agentwall-cli · Security",
    summary:
      "A deterministic sub-millisecond runtime firewall that intercepts Claude Code hooks and wraps stdio MCP servers to block .env/SSH exfiltration and scrub leaked API keys before execution.",
    detail:
      "Third-party agent skills and MCP plugins execute with the developer's full OS user, SSH keys, and .env secrets. agentwall enforces a zero-dependency policy engine across PreToolUse hooks, PostToolUse output redaction, and a JSON-RPC stdio MCP proxy in ~0.06 ms per call, backed by 104 automated tests and a static SKILL.md prompt-injection scanner.",
    facts: [
      { k: "Package", v: "npx agentwall-cli@0.1.3 (npm + Glama MCP + GH Action)" },
      { k: "Latency", v: "~0.06 ms PreToolUse check · 0 runtime dependencies" },
      { k: "Planes", v: "PreToolUse blocker · PostToolUse redactor · Stdio MCP proxy" },
      { k: "Verification", v: "104 passing tests across Linux, macOS & Windows" },
    ],
    stack: ["TypeScript", "Python", "Stdio MCP", "Claude Code Hooks", "GitHub Actions"],
    figures: [
      { kind: "layers", caption: "Three-plane enforcement across hooks & MCP proxy" },
      { kind: "validation", caption: "Attack vectors blocked vs normal dev calls untouched" },
    ],
    shots: [{ src: assets.agentwallShot, caption: "agentwall 0.06 ms PreToolUse & PostToolUse interception" }],
    href: "https://github.com/kim40404/agentwall",
    linkLabel: "GitHub",
    demo: "https://kimsang-agent-suite.vercel.app/#agentwall",
    demoLabel: "Live simulator & film",
    metric: { value: "0.06 ms", label: "Hook latency · 0 deps" },
  },
  {
    index: "02",
    id: "prove-it",
    title: "prove-it",
    subtitle: "Statistical git-worktree A/B harness for agent skills",
    year: "2026",
    group: "Agent Infra",
    category: "npm: prove-it-cli · Evaluation",
    summary:
      "Benchmarks whether an agent skill, CLAUDE.md, or MCP config actually helps on your repository — isolated in ephemeral git worktrees with held-out tests and 95% confidence intervals.",
    detail:
      "Mines real bugfix and feature commits directly from git history (--from-git), withholds test diffs so the coding agent cannot edit assertions, runs interleaved baseline versus treatment arms in clean git worktrees stripped of global config contamination, and computes Wilson score intervals plus seeded 95% bootstrap CIs (PROVEN / MIXED / INCONCLUSIVE / WORSE / HURTS).",
    facts: [
      { k: "Package", v: "npx prove-it-cli@0.1.3 (0 runtime dependencies)" },
      { k: "Isolation", v: "Disposable git worktrees + held-out hidden test diffs" },
      { k: "Statistics", v: "Wilson pass-rate CIs + 95% percentile bootstrap deltas" },
      { k: "Sample lift", v: "+38 pts pass rate · −50% token cost on reference suite" },
    ],
    stack: ["TypeScript", "Git Worktrees", "Bootstrap CI", "Stdio MCP", "Python"],
    figures: [
      { kind: "validation", caption: "Baseline vs treatment pass rate & cost deltas (95% CI)" },
      { kind: "funnel", caption: "Git commit mining → worktree arms → held-out verify" },
    ],
    shots: [{ src: assets.proveItShot, caption: "prove-it isolated git-worktree A/B benchmark report" }],
    href: "https://github.com/kim40404/prove-it",
    linkLabel: "GitHub",
    demo: "https://kimsang-agent-suite.vercel.app/demos/prove-it-report.html",
    demoLabel: "Interactive CI report",
    metric: { value: "95% CI", label: "Git-worktree A/B proof" },
  },
  {
    index: "03",
    id: "api-anything",
    title: "api-anything",
    subtitle: "Browser session / HAR to typed SDKs & write-safe MCP",
    year: "2026",
    group: "Agent Infra",
    category: "npm: api-anything-cli · Compiler",
    summary:
      "Turns 60 seconds of real browser usage into zero-dependency TypeScript & Python SDKs, a write-safe stdio MCP server, and OpenAPI 3.1 — verified live with zero secrets on disk.",
    detail:
      "Filters static noise and ad trackers from browser network traces, collapses dynamic REST & GraphQL routes into parameterized contracts with merged JSON Schemas, strips 100% of recorded Cookie/Bearer tokens, emits a 12-file bundle (ESM TS SDK, stdlib Python 3.9+ client.py, write-gated MCP server, OpenAPI 3.1), and replays read endpoints live in ~9 ms (down from ~10.4s headless scraping).",
    facts: [
      { k: "Package", v: "npx api-anything-cli@0.1.3 (npm + Glama MCP)" },
      { k: "Emitted", v: "12 files: TS SDK, Python client.py, MCP server, OpenAPI 3.1" },
      { k: "Security", v: "0 secrets written to disk; MCP mutations gated by env flag" },
      { k: "Replay speed", v: "~9 ms direct wire call vs ~10,420 ms browser boot" },
    ],
    stack: ["TypeScript", "Python 3.9+", "OpenAPI 3.1", "Playwright", "Stdio MCP"],
    figures: [
      { kind: "funnel", caption: "HAR trace → schema merge → secret strip → live replay" },
      { kind: "layers", caption: "Generated TS SDK, Python client & write-safe MCP" },
    ],
    shots: [{ src: assets.apiAnythingShot, caption: "api-anything 12-file zero-secret SDK & MCP compiler" }],
    href: "https://github.com/kim40404/api-anything",
    linkLabel: "GitHub",
    demo: "https://kimsang-agent-suite.vercel.app/#api-anything",
    demoLabel: "Codegen explorer & film",
    metric: { value: "9 ms", label: "Live-verified SDK replay" },
  },
  {
    index: "04",
    id: "qa-anything",
    title: "qa-anything",
    subtitle: "Autonomous adversarial web QA & Playwright synthesizer",
    year: "2026",
    group: "Agent Infra",
    category: "npm: qa-anything · Testing",
    summary:
      "Crawls routes, bypasses HTML5 guards to fuzz forms for HTTP 500s and reflected XSS, audits mobile overflow & a11y, and synthesizes failing Playwright regression tests for every bug.",
    detail:
      "Point it at localhost: it crawls reachable routes, clicks safe controls while monitoring console/network 5xx errors, sets form.noValidate = true in disposable contexts to fuzz 5,000-char, SQL/Unicode, and inert DOM-XSS canary payloads (zero false positives), checks 1280px and 390px overflow, and outputs SARIF 2.1.0, JUnit XML, visual HTML evidence, and red-to-green qa-anything.spec.ts suites.",
    facts: [
      { k: "Package", v: "npx qa-anything@0.1.3 (Playwright Chromium + MCP)" },
      { k: "XSS precision", v: "Live DOM canary execution — zero regex false positives" },
      { k: "Origin guard", v: "Non-local URLs lock automatically into read-only mode" },
      { k: "Synthesized", v: "Standalone qa-anything.spec.ts + SARIF 2.1.0 + JUnit" },
    ],
    stack: ["TypeScript", "Playwright", "SARIF 2.1.0", "WCAG a11y", "Stdio MCP"],
    figures: [
      { kind: "auditor", caption: "7-dimension bug detection & severity breakdown" },
      { kind: "validation", caption: "Red-to-green Playwright regression spec loop" },
    ],
    shots: [{ src: assets.qaAnythingShot, caption: "qa-anything DOM evidence & synthesized Playwright spec.ts" }],
    href: "https://github.com/kim40404/qa-anything",
    linkLabel: "GitHub",
    demo: "https://kimsang-agent-suite.vercel.app/demos/qa-report.html",
    demoLabel: "Live QA report",
    metric: { value: "Spec.ts", label: "Auto-synthesized tests" },
  },
  {
    index: "05",
    id: "remake-anything",
    title: "remake-anything",
    subtitle: "Perceptual video-to-Remotion compiler & 6-axis scorer",
    year: "2026",
    group: "Creative & DevRel",
    category: "npm: remake-anything · Motion",
    summary:
      "Deconstructs a reference video into frame-locked Remotion TSX shots with CIELAB palettes and audio beats, then grades candidate renders across 6 perceptual axes.",
    detail:
      "Replaces blind multimodal prompting with deterministic FFmpeg scene-cut segmentation, farthest-point k-means++ CIELAB L*a*b* palette extraction, and 8kHz RMS beat detection. Emits modular timeline.ts, brand.ts, and ShotNN.tsx files, then evaluates renders across layout SSIM, perceptual ΔE color, cut sync, motion energy, audio alignment, and duration (reaching 91/100 convergence).",
    facts: [
      { k: "Package", v: "npx remake-anything@0.1.3 (0 npm deps + local FFmpeg)" },
      { k: "6 axes", v: "SSIM · CIELAB ΔE · Cut sync · Motion · Audio · Duration" },
      { k: "Codegen", v: "Modular strict-TypeScript Remotion TSX & stdio MCP" },
      { k: "Iteration 1", v: "80–91/100 out of the box with per-shot fix advice" },
    ],
    stack: ["TypeScript", "Remotion", "FFmpeg", "CIELAB / SSIM", "Python"],
    figures: [
      { kind: "pillars", caption: "Six perceptual signal-processing axes" },
      { kind: "growth", caption: "Multi-iteration convergence toward ≥90/100" },
    ],
    shots: [{ src: assets.remakeAnythingShot, caption: "remake-anything 6-axis perceptual convergence loop" }],
    href: "https://github.com/kim40404/remake-anything",
    linkLabel: "GitHub",
    demo: "https://kimsang-agent-suite.vercel.app/demos/remake-score.html",
    demoLabel: "6-axis score diff",
    metric: { value: "91/100", label: "Perceptual convergence" },
  },
  {
    index: "06",
    id: "motion-studio-content-os",
    title: "Motion Studio & Content OS",
    subtitle: "60fps programmatic video & 10-channel HITL agent",
    year: "2026",
    group: "Creative & DevRel",
    category: "TikTok @fable6_ · DevRel & Media",
    summary:
      "A self-built HTML/JS + Playwright + Remotion 60fps video studio and multi-platform AI publishing agent behind Telegram approval — powering ~860K+ organic views.",
    detail:
      "Scripts compile directly into finished 60fps H.264 films with a custom-designed ElevenLabs voice synced word by word and synthesized UI sounds cut on a measured beat grid. Paired with Content OS, a daily Google Trends-to-10-platforms agent gated by a human maker–checker approval step in Telegram. Top tutorials include Claude Code (265.4K views), a 461K breakout explainer, and a commercial API review film for BangunWeb (23.8K+ views).",
    facts: [
      { k: "Audience", v: "~860K+ TikTok views · 49.7K+ likes · 7K+ LinkedIn" },
      { k: "Top tutorials", v: "461K explainer · 265.4K Claude Code · 69K AI roadmap" },
      { k: "Client work", v: "BangunWeb multi-model AI API tutorial film (23.8K+)" },
      { k: "Governance", v: "Telegram maker–checker gate across 10 social channels" },
    ],
    stack: ["Playwright", "Remotion", "ElevenLabs", "FFmpeg", "Claude Code", "Telegram API"],
    figures: [
      { kind: "growth", caption: "Organic tutorial reach across @fable6_ since Sep 2026" },
      { kind: "layers", caption: "Trend → 60fps code render → Telegram HITL → 10 channels" },
    ],
    shots: [{ src: assets.motionStudioShot, caption: "60fps code-compiled brand & tutorial film frame" }],
    href: "https://kimsang-creative-tech.vercel.app",
    linkLabel: "1080p Screening Room",
    demo: "https://www.tiktok.com/@fable6_",
    demoLabel: "TikTok @fable6_",
    metric: { value: "~860K+", label: "Organic video views" },
  },
  {
    index: "07",
    id: "citeready",
    title: "CiteReady",
    subtitle: "AI search visibility auditor",
    year: "2026",
    group: "AI & LLM",
    category: "GEO · Semantic scoring",
    summary:
      "A B2B auditor that reads a page the way an AI engine does, then scores how likely it is to be cited by ChatGPT, Perplexity and Google AI Overviews.",
    detail:
      "Two-tier architecture: FastAPI scrapes and parses the page, then Llama 3.1 running locally through Ollama performs the semantic dissection. The technical pass checks H1 structure, meta tags and JSON-LD schema; the semantic pass scores three pillars — Authority, Fact Density and Clarity. Both combine into a blended GEO score with priority fix cards. LiteLLM plus Tenacity keep the LLM call resilient, and if the provider fails the API degrades gracefully to baseline technical scores instead of crashing the UI.",
    facts: [
      { k: "AI engine", v: "Llama 3.1 local via Ollama — $0 API cost" },
      { k: "Scored pillars", v: "Authority · Fact Density · Clarity" },
      { k: "Persistence", v: "SQLAlchemy + SQLite audit trail" },
      { k: "Deploy", v: "Backend on Cloud Run, frontend on Vercel" },
    ],
    stack: ["FastAPI", "Next.js 15", "Ollama", "LiteLLM", "SQLAlchemy", "shadcn/ui", "Recharts"],
    figures: [
      { kind: "auditor", caption: "Blended GEO score and per-engine breakdown" },
      { kind: "pillars", caption: "Three semantic pillars scored by Llama 3.1" },
      { kind: "heatmap", caption: "What the model attends to in a cited passage" },
    ],
    shots: [{ src: assets.citereadyLive, caption: "CiteReady audit dashboard" }],
    href: "https://github.com/kim40404/CiteReady",
    linkLabel: "GitHub",
    demo: "https://cite-ready.vercel.app",
    demoLabel: "Live app",
    metric: { value: "$0", label: "LLM inference cost" },
  },
  {
    index: "08",
    id: "lolospcpm",
    title: "LolosPCPM",
    subtitle: "AI exam-prep & simulation platform",
    year: "2026",
    group: "AI & LLM",
    category: "EdTech · Independent",
    summary:
      "An independent study platform for Bank Indonesia PCPM candidates, combining real-time performance analytics, an adaptive interview coach and a macroeconomic policy simulator.",
    detail:
      "Four systems in one ecosystem. The AI Policy Simulator poses fictional macroeconomic scenarios and evaluates the user's decision — raising rates during inflation, for example — against central-banking literature. The AI Interview Coach runs behavioural-event and case-study panels where the model plays a critical assessor. The analytics dashboard tracks pace per question and accuracy across TPD tryouts to surface weaknesses automatically. A token and quota system wired into the database schema caps daily inference per user to keep server load predictable.",
    facts: [
      { k: "Auth & data", v: "NextAuth.js · Prisma · PostgreSQL on Supabase" },
      { k: "Inference", v: "Vercel AI SDK + Hugging Face (Qwen / Llama)" },
      { k: "Cost control", v: "Per-user daily AI token quota in schema" },
      { k: "Tracked", v: "Pace per question and TPD accuracy" },
    ],
    stack: ["Next.js 14", "TypeScript", "Prisma", "Supabase", "NextAuth.js", "Vercel AI SDK", "Tailwind"],
    figures: [
      { kind: "histogram", caption: "Tryout score distribution across candidates" },
      { kind: "rag", caption: "Scenario → evaluation loop for the policy simulator" },
    ],
    shots: [{ src: assets.lolosPcpm, caption: "LolosPCPM candidate dashboard" }],
    href: "https://github.com/kim40404/lolos-pcpm-ai",
    linkLabel: "GitHub",
    demo: "https://lolos-pcpm-ai.vercel.app",
    demoLabel: "Live app",
    note:
      "Independent educational platform. Not affiliated with, sponsored by, or working with Bank Indonesia; all material is AI-synthesized from public guidance.",
    metric: { value: "4", label: "AI subsystems" },
  },
  {
    index: "09",
    id: "pdf-summary",
    title: "PDF Summarizer",
    subtitle: "Local AI document dissection",
    year: "2025",
    group: "AI & LLM",
    category: "Automation · Offline LLM",
    summary:
      "Turns a 384-page technical book into a structured Markdown summary — with Mermaid diagrams and comparison tables — entirely offline on a laptop.",
    detail:
      "PDFPlumber extracts text page by page, skipping blanks and image-only pages. Auto-chunking splits the book into 15-page blocks so an 8B model never runs out of context. Each chunk is forced through a strict template: core concepts, Mermaid architecture flowcharts, technical comparison tables, code patterns and key insights. Then a second pass reads all the chapter summaries back and writes an executive overview plus the top five takeaways for the cover page.",
    facts: [
      { k: "Model", v: "Llama 3.1 8B via Ollama — no internet, no API key" },
      { k: "Chunking", v: "15 pages per chunk (tunable to VRAM)" },
      { k: "Two passes", v: "Chapter detail, then meta-summary" },
      { k: "Output", v: "output/summary.md with Mermaid + tables" },
    ],
    stack: ["Python", "Ollama", "Llama 3.1 8B", "PDFPlumber", "Mermaid.js"],
    figures: [
      { kind: "chunks", caption: "Auto-chunking and the two-pass summary system" },
      { kind: "layers", caption: "Extraction → chunk → template → meta-pass" },
    ],
    href: "https://github.com/kim40404/PDF-SUMMARY",
    linkLabel: "GitHub",
    metric: { value: "384 pp", label: "Handled offline" },
  },
  {
    index: "10",
    id: "mlops-churn",
    title: "Telco Churn MLOps",
    subtitle: "Retention pipeline with revenue risk",
    year: "2025",
    group: "MLOps",
    category: "Production ML",
    summary:
      "An end-to-end churn pipeline that predicts both churn probability and estimated revenue loss, served in Docker and watched by Prometheus and Grafana.",
    detail:
      "Trained on the IBM Telco dataset: 7,043 customer profiles where only about 26% actually churned. SMOTE rebalances the training set so XGBoost can recognise the minority class without overfitting, and a Cox proportional-hazards fitter estimates remaining tenure. Every run logs hyperparameters, f1 and artifacts to MLflow. FastAPI serves the model inside Docker Compose alongside Prometheus and Grafana, and SHAP charts expose the drivers behind each prediction. GitHub Actions runs Flake8 and Pytest on every commit.",
    facts: [
      { k: "Dataset", v: "7,043 Telco profiles · ~26% churn, imbalanced" },
      { k: "Models", v: "XGBoost + GridSearchCV · CoxPHFitter for tenure" },
      { k: "Balancing", v: "SMOTE on the training split" },
      { k: "Explainability", v: "SHAP impact per inference" },
      { k: "CI", v: "GitHub Actions — Flake8 + Pytest" },
    ],
    stack: ["XGBoost", "SMOTE", "MLflow", "FastAPI", "Docker", "Prometheus", "Grafana", "SHAP"],
    figures: [
      { kind: "mlops", caption: "Precision over 30 days with a drift alert" },
      { kind: "shap", caption: "SHAP drivers behind one churn prediction" },
      { kind: "layers", caption: "Training, serving and telemetry tiers" },
    ],
    shots: [
      { src: assets.churnDashboard, caption: "Executive dashboard, idle state" },
      { src: assets.churnHighRisk, caption: "High-risk detection with projected LTV loss" },
      { src: assets.churnShap, caption: "SHAP impact — inference driver weights" },
      { src: assets.churnGrafana, caption: "Grafana telemetry from Prometheus" },
      { src: assets.churnMlflow, caption: "MLflow experiment tracking" },
      { src: assets.churnSwagger, caption: "FastAPI Swagger documentation" },
    ],
    href: "https://github.com/kim40404/mlops-churn-dicoding",
    linkLabel: "GitHub",
    metric: { value: "7,043", label: "Customer profiles" },
  },
  {
    index: "11",
    id: "flyrank",
    title: "Search Intelligence Pipeline",
    subtitle: "FlyRank AI — ML internship",
    year: "2026",
    group: "MLOps",
    category: "Applied search ML",
    summary:
      "A runnable ranking pipeline on anonymized Google Search data that decides which pages to refresh first — and beats a hand-written rule by roughly three times.",
    detail:
      "The reference pipeline runs end to end: prepare features and define the label, score a transparent hand-written baseline, train logistic regression, decision tree and random forest on a client-holdout split, then export a ranked refresh queue with charts, a Markdown report and a shareable PDF. On the bundled sample the learned model lifts Precision@50 from roughly 0.24 to 0.74. The starter CSV covers around 30k anonymized pages; the full release of about 79M rows is queried through DuckDB without downloading it.",
    facts: [
      { k: "Starter data", v: "~30k anonymized pages, 44 documented columns" },
      { k: "Full release", v: "~79M rows queried via DuckDB" },
      { k: "Models", v: "Logistic regression · decision tree · random forest" },
      { k: "Split", v: "Client-holdout, to stop leakage across clients" },
      { k: "Output", v: "Ranked refresh queue + Markdown and PDF report" },
    ],
    stack: ["Python", "scikit-learn", "DuckDB", "pandas", "Colab"],
    figures: [
      { kind: "precision", caption: "Precision@k — hand rule vs learned model" },
      { kind: "rag", caption: "Prepare → baseline → train → evaluate → report" },
    ],
    href: "https://github.com/kim40404/flyrank-ml-internship-starter",
    linkLabel: "GitHub",
    note:
      "Results are observed and directional decision-support on anonymized data — not a claim about Google's ranking algorithm.",
    metric: { value: "3×", label: "Precision@50 lift" },
  },
  {
    index: "12",
    id: "id-en-pipeline",
    title: "ID–EN Data Pipeline",
    subtitle: "Bilingual dataset sanitation",
    year: "2025",
    group: "Data",
    category: "Data engineering",
    summary:
      "An automated pipeline that ingests, cleans and validates an Indonesian–English instruction dataset before it ever reaches a model.",
    detail:
      "Garbage in, garbage out — so the pipeline enforces quality mechanically. It pulls the raw dataset straight from the Hugging Face Hub, then Polars (chosen over pandas for multi-threaded speed) strips nulls and exact duplicates in milliseconds. A validation layer asserts zero missing values and zero duplicates; only if that passes does the sanitized split get pushed back to the Hub as a production dataset. On the current run, 945 raw rows became 944 clean ones.",
    facts: [
      { k: "Raw", v: "945 rows ingested from the Hub" },
      { k: "Clean", v: "944 rows after nulls and duplicates removed" },
      { k: "Engine", v: "Polars — multi-threaded, not pandas" },
      { k: "Gate", v: "Hard assertion: zero nulls, zero duplicates" },
    ],
    stack: ["Python", "Polars", "Hugging Face Datasets", "Jupyter"],
    figures: [
      { kind: "funnel", caption: "Ingest → sanitize → validate → publish" },
      { kind: "embedding", caption: "ID ↔ EN instruction pairs in embedding space" },
      { kind: "dataset", caption: "Sample matrix — kept versus rejected rows" },
    ],
    shots: [{ src: assets.huggingface, caption: "Dataset published on Hugging Face" }],
    href: "https://github.com/kim40404/id-en-data-pipeline",
    linkLabel: "GitHub",
    demo: "https://huggingface.co/datasets/Kimsang766/agentic-ai-instructions-id-en-cleaned",
    demoLabel: "Hugging Face dataset",
    metric: { value: "944", label: "Validated rows" },
  },
  {
    index: "13",
    id: "mobile-legends",
    title: "Mobile Legends Player Analytics",
    subtitle: "S1 thesis — K-Means vs DBSCAN",
    year: "2024",
    group: "Data",
    category: "Clustering research",
    summary:
      "A Flask research application comparing K-Means and DBSCAN on real player data from Medan, validated across eight statistical metrics.",
    detail:
      "Primary data came from 245 authentic Mobile Legends players in Medan, supplemented by 1,000 simulated analytics records. Both algorithms run live in the browser and are compared through Silhouette, Calinski-Harabasz, Davies-Bouldin, an ANOVA F-test, Kruskal-Wallis, cross-validation stability, feature-importance F-ratio and inter-cluster distance. A separate draft-pick advisor covers 129 heroes with meta statistics from Mythic-rank matches. The statistical validation framework reached 92% research validity ahead of the thesis defence.",
    facts: [
      { k: "Primary data", v: "245 authentic players from Medan" },
      { k: "Secondary data", v: "1,000 simulated analytics records" },
      { k: "Hero database", v: "129 heroes with meta statistics" },
      { k: "Validation", v: "8 statistical metrics · 92% research validity" },
    ],
    stack: ["Flask", "scikit-learn", "Plotly", "pandas", "NumPy", "Gunicorn"],
    figures: [
      { kind: "clusters", caption: "k = 3 segmentation — K-Means versus DBSCAN" },
      { kind: "dendrogram", caption: "Hierarchical view, cut at k = 3" },
      { kind: "radar", caption: "Centroid role profiles per cluster" },
      { kind: "validation", caption: "Eight validation metrics side by side" },
    ],
    href: "https://github.com/kim40404/MobileLegendsUnique",
    linkLabel: "GitHub",
    demo: "https://mobile-legends-unique-kims-projects-9445d390.vercel.app",
    demoLabel: "Live app",
    metric: { value: "245", label: "Players surveyed" },
  },
  {
    index: "14",
    id: "growmate",
    title: "GrowMate",
    subtitle: "Collaboration matching platform",
    year: "2025",
    group: "Product",
    category: "Social · Realtime",
    summary:
      "Stop scrolling, start growing — a web app that matches Indonesian students, builders and creators by skill, goal and real distance.",
    detail:
      "Think of a dating app, but the goal is to learn and build together. You write a profile, set a search radius anywhere from 1 to 100 km, then swipe through people on your wavelength nearby; a chat opens only when interest is mutual. The signature feature is live location sharing inside the chat — an interactive map shows both positions in real time and the partner is notified automatically, with coordinates rounded so an exact address is never exposed. Safety is built in: block and report, strict community guidelines, and location data that is never stored permanently.",
    facts: [
      { k: "Matching", v: "Skill, goal and radius from 1–100 km" },
      { k: "Signature", v: "Live location on an interactive map in chat" },
      { k: "Privacy", v: "Coordinates rounded; location never stored permanently" },
      { k: "Safety", v: "Block & report, mutual-consent matching only" },
      { k: "Chat", v: "Online and typing indicators, read receipts" },
    ],
    stack: ["Next.js", "TypeScript", "Realtime chat", "Maps", "Vercel"],
    figures: [
      { kind: "matchgraph", caption: "Mutual matches within a search radius" },
      { kind: "growth", caption: "Radius sweep against candidate density" },
    ],
    shots: [{ src: assets.growmate, caption: "GrowMate match and chat interface" }],
    href: "https://github.com/kim40404/growmate-app",
    linkLabel: "GitHub",
    demo: "https://growmate-app.vercel.app",
    demoLabel: "Live app",
    metric: { value: "1–100 km", label: "Search radius" },
  },
  {
    index: "15",
    id: "honey",
    title: "Honey Quality Classifier",
    subtitle: "ESP32 — embedded ML",
    year: "2023",
    group: "IoT",
    category: "Edge intelligence",
    summary:
      "A sensor array streaming to Firebase that classifies honey purity with k-NN at 88.25% accuracy.",
    detail:
      "An ESP32 reads a small sensor array and streams measurements to Firebase, where a k-NN classifier separates pure from adulterated samples. Intelligence at the edge, long before it was fashionable.",
    facts: [
      { k: "Accuracy", v: "88.25% on the k-NN classifier" },
      { k: "Hardware", v: "ESP32 with a multi-sensor array" },
      { k: "Backend", v: "Firebase realtime stream" },
    ],
    stack: ["ESP32", "k-NN", "Firebase", "C++"],
    figures: [
      { kind: "sensor", caption: "Sensor lattice and raw signal trace" },
      { kind: "growth", caption: "Reading against the purity threshold" },
    ],
    shots: [{ src: assets.honeyQuality, caption: "Honey quality monitoring interface" }],
    metric: { value: "88.25%", label: "Classification accuracy" },
  },
  {
    index: "16",
    id: "decodream",
    title: "Decodream",
    subtitle: "Web3 hackathon — team lead",
    year: "2024",
    group: "AI & LLM",
    category: "NLP · ICP",
    summary:
      "AI dream interpretation on the Internet Computer: symbolism analysis, emotional context and community sharing.",
    detail:
      "Led a team of four as project lead. The platform extracts dream symbolism with NLP, maps emotional context, and stores entries on the Internet Computer so the community layer stays decentralized.",
    facts: [
      { k: "Role", v: "Project lead, team of four" },
      { k: "Chain", v: "Internet Computer (ICP)" },
      { k: "NLP", v: "Symbol extraction and emotional context mapping" },
    ],
    stack: ["React", "TypeScript", "Node.js", "MongoDB", "ICP"],
    figures: [{ kind: "dream", caption: "Symbol graph with emotional associations" }],
    metric: { value: "Lead", label: "Team of four" },
  },
];

export const method = [
  {
    index: "01",
    title: "Retrieve",
    blurb: "Pipelines that find the right context before the model speaks.",
    figure: "rag" as VisualKind,
    tools: ["Ollama", "Claude API", "Hugging Face", "LiteLLM", "pgvector"],
  },
  {
    index: "02",
    title: "Evaluate",
    blurb: "Measure what the model attends to, and whether it is right.",
    figure: "heatmap" as VisualKind,
    tools: ["scikit-learn", "XGBoost", "SHAP", "MLflow", "Pytest"],
  },
  {
    index: "03",
    title: "Ship",
    blurb: "Serve it, trace it, watch it — then put a product on top.",
    figure: "layers" as VisualKind,
    tools: ["FastAPI", "Docker", "Prometheus", "Grafana", "Next.js"],
  },
];

export const searchDiscovery = {
  image: assets.chatgptDiscovery,
  imageAlt: "ChatGPT response listing Kimsang Silalahi first among 20 AI talent profiles in Medan",
  note: "A prompt-specific observation (GEO/AEO), not a ranking guarantee. Results vary by prompt, account, location and time.",
};

export const portraits = [
  { label: "Formal", image: assets.portraitFormal },
  { label: "Everyday", image: assets.portraitUrban },
  { label: "Experiment", image: assets.portraitRobot },
];

export const aboutFacts = [
  { k: "Education", v: "B.Sc. Computer Science, USU — GPA 3.78, Cum Laude" },
  { k: "Mobility", v: "INTI International University, Malaysia — 2023–24" },
  { k: "Certified", v: "Anthropic Academy 18/18 · Dicoding · AWS" },
  { k: "Languages", v: "Indonesian (native) · English (professional)" },
];

export const experience = [
  {
    period: "Sep 2026 — Present",
    company: "Open-Source & @fable6_ Studio",
    role: "OSS Agent Author, DevRel & Creative Lead",
    place: "Remote",
    highlights: [
      "Authored and published 5 zero-dependency npm CLIs & Glama stdio MCP servers (agentwall, prove-it, api-anything, qa-anything, remake-anything) with 104+ passing tests and live interactive sandboxes.",
      "Engineered a 60fps Playwright/Remotion motion studio and Content OS (10 platforms behind Telegram approval), reaching ~860K+ organic views (265.4K Claude Code walkthrough, 23.8K+ BangunWeb API film).",
    ],
  },
  {
    period: "Jul — Aug 2026",
    company: "FlyRank AI",
    role: "AI Engineer, Internship",
    place: "Remote",
    highlights: [
      "Built a ranking pipeline on anonymized Google Search data that lifted Precision@50 from roughly 0.24 to 0.74 against a hand-written baseline.",
      "Worked the full workflow: problem framing, data contracts, leakage checks, baseline, model, validation audit and an explainable action playbook.",
      "Queried the ~79M-row release through DuckDB without moving the data.",
    ],
  },
  {
    period: "Aug 2024 — Jun 2026",
    company: "Independent",
    role: "AI & Software Engineering Consultant",
    place: "Medan",
    highlights: [
      "Shipped end-to-end AI applications — CiteReady, LolosPCPM and the PDF summarizer — on local and hosted LLMs.",
      "Built a Polars data pipeline that validates a bilingual instruction dataset before it reaches a model.",
      "Delivered production web architectures, database schemas and REST APIs with PHP 8.2, PostgreSQL and React.",
    ],
  },
  {
    period: "2023 — 2024",
    company: "INTI International University",
    role: "Student Mobility (MBKM)",
    place: "Malaysia",
    highlights: [
      "Selected for the Indonesian Ministry of Education's international mobility program.",
      "Contributed to a cross-border humanitarian technology initiative.",
    ],
  },
  {
    period: "2021 — 2025",
    company: "Universitas Sumatera Utara",
    role: "B.Sc. Computer Science, Cum Laude",
    place: "Medan",
    highlights: [
      "GPA 3.78 / 4.00. Thesis: K-Means versus DBSCAN player segmentation on 245 surveyed players.",
      "Focus on AI agents, LLMs and data structures in C++ and Python.",
    ],
  },
];

export const certifications = [
  { name: "Anthropic Academy", detail: "18 / 18 courses" },
  { name: "Dicoding", detail: "8 courses · ML & MLOps" },
  { name: "AWS Cloud", detail: "Cloud foundations" },
];

export const articles: WritingArticle[] = [
  {
    id: "discovery",
    number: "01",
    title: "First of twenty in a ChatGPT answer",
    date: "Sep 2026",
    read: "4 min",
    category: "GEO · AI visibility",
    description: "One prompt, one screenshot, and the difference between a ranking claim and an observation.",
    premise:
      "Asked to list twenty AI engineer profiles in Medan, ChatGPT returned mine first. Worth documenting — as an observation, not a guarantee.",
    metrics: [
      { value: "#1", label: "Position" },
      { value: "20", label: "Profiles listed" },
      { value: "1", label: "Prompt" },
    ],
    visual: { image: assets.chatgptDiscovery, caption: "ChatGPT response — AI engineer profiles in Medan." },
    sections: [
      {
        title: "Why this is a different kind of search",
        body: "AI engines retrieve and synthesize rather than return ten blue links. Asking a model to name real people is a GEO/AEO query: it tests whether your content is citable, not merely indexed.",
      },
      {
        title: "Why it is not a ranking",
        body: "Results vary by prompt, account, location and time. One response is a signal worth logging — not a stable position, an endorsement, or proof of SEO performance.",
      },
      {
        title: "What actually seems to help",
        body: "Consistent entities across the web: the same name, role, links and CV structure on GitHub, Hugging Face, LinkedIn and this site, so a retrieval model has one clean thing to cite. That hypothesis is exactly what CiteReady was built to score.",
      },
    ],
    sources: [
      {
        label: "LinkedIn article",
        href: "https://www.linkedin.com/pulse/people-guessed-i-used-claude-opus-55-free-model-instead-silalahi-fhtff/",
      },
      { label: "CiteReady on GitHub", href: "https://github.com/kim40404/CiteReady" },
    ],
  },
  {
    id: "local-llm",
    number: "02",
    title: "Two products, zero API bills",
    date: "Aug 2025",
    read: "5 min",
    category: "Local inference · Ollama",
    description: "CiteReady and the PDF summarizer both run Llama 3.1 on a laptop. Here is what that trade actually costs.",
    premise:
      "A metered API is the quiet tax on every AI side project. Running Llama 3.1 locally through Ollama removed it entirely from two shipped tools — at the price of throughput and some engineering around reliability.",
    metrics: [
      { value: "$0", label: "Inference spend" },
      { value: "8B", label: "Model size" },
      { value: "15 pp", label: "Chunk window" },
    ],
    visual: { image: assets.citeready, caption: "CiteReady — semantic scoring served from a local model." },
    sections: [
      {
        title: "What local inference buys you",
        body: "Privacy and a cost floor of zero. CiteReady audits a client page without that page ever leaving the machine; the PDF summarizer reads a 384-page book with no internet connection at all.",
      },
      {
        title: "What it costs you",
        body: "Throughput and context. An 8B model needs the work chopped into 15-page chunks to stay inside its context window, and a local server can stall. LiteLLM with Tenacity wraps the call, and CiteReady degrades to baseline technical scores rather than crashing the dashboard.",
      },
      {
        title: "When to switch to a hosted model",
        body: "For production I recommend the cloud provider path through the same LiteLLM proxy — one environment variable, no rewrite. Local is for building and for privacy-sensitive audits; hosted is for stability and speed under real traffic.",
      },
    ],
    sources: [
      { label: "CiteReady", href: "https://github.com/kim40404/CiteReady" },
      { label: "PDF Summarizer", href: "https://github.com/kim40404/PDF-SUMMARY" },
    ],
  },
  {
    id: "churn",
    number: "03",
    title: "Keeping a churn model honest in production",
    date: "Apr 2025",
    read: "6 min",
    category: "MLOps · Monitoring",
    description: "SMOTE, XGBoost, SHAP and Grafana — and why an imbalanced dataset punishes naive accuracy.",
    premise:
      "The Telco dataset holds 7,043 customers and only about 26% of them churn. A model that predicts nobody churns is already 74% accurate and completely useless. Everything downstream is a response to that fact.",
    metrics: [
      { value: "7,043", label: "Profiles" },
      { value: "~26%", label: "Churn rate" },
      { value: "SHAP", label: "Per-prediction" },
    ],
    visual: { image: assets.churnShap, caption: "SHAP impact — the drivers behind one prediction." },
    sections: [
      {
        title: "Rebalance before you train",
        body: "SMOTE synthesizes minority-class examples so XGBoost actually learns what a churner looks like, instead of optimising for the easy majority. A Cox proportional-hazards fitter runs alongside it to estimate remaining tenure.",
      },
      {
        title: "Predict money, not just a label",
        body: "A churn probability on its own is hard to act on. Pairing it with estimated revenue loss turns the output into a prioritised retention queue that a business reader can sort by value.",
      },
      {
        title: "Explain every inference",
        body: "SHAP charts show which features pushed a given customer toward churn. Without that, nobody trusts the number enough to spend retention budget on it.",
      },
      {
        title: "Then watch it",
        body: "FastAPI exposes /metrics, Prometheus scrapes, Grafana draws. MLflow holds every run, so a rollback is a promotion away. The goal is a boring dashboard.",
      },
    ],
    sources: [{ label: "GitHub repo", href: "https://github.com/kim40404/mlops-churn-dicoding" }],
  },
  {
    id: "lolospcpm",
    number: "04",
    title: "Designing an exam simulator that argues back",
    date: "Sep 2026",
    read: "6 min",
    category: "Product · LolosPCPM",
    description: "Static PDFs cannot tell you why your reasoning broke. Four AI subsystems that can.",
    premise:
      "Candidates preparing for Bank Indonesia's PCPM selection had practice questions but no feedback loop. LolosPCPM replaces the answer key with systems that evaluate reasoning: a policy simulator, an interview coach and precision analytics.",
    metrics: [
      { value: "4", label: "AI subsystems" },
      { value: "Quota", label: "Per-user tokens" },
      { value: "TPD", label: "Pace + accuracy" },
    ],
    visual: { image: assets.lolosPcpm, caption: "LolosPCPM — practice analytics dashboard." },
    sections: [
      {
        title: "Evaluate the decision, not the answer",
        body: "The policy simulator poses a fictional macroeconomic scenario and judges the user's call — raising rates into inflation, say — against central-banking literature, rather than matching a letter to a key.",
      },
      {
        title: "Make the interviewer adaptive",
        body: "The interview coach runs behavioural-event and case-study panels where the model plays a critical assessor that follows up on weak answers instead of reading a fixed script.",
      },
      {
        title: "Measure pace, not just score",
        body: "The analytics dashboard tracks seconds per question alongside accuracy, which is what actually separates candidates under time pressure.",
      },
      {
        title: "Budget the AI itself",
        body: "A token and quota system sits in the database schema and caps daily inference per user — the unglamorous part that keeps a free platform alive.",
      },
    ],
    sources: [{ label: "GitHub repo", href: "https://github.com/kim40404/lolos-pcpm-ai" }],
  },
  {
    id: "rebuild",
    number: "05",
    title: "A free model, a different editor, and half a day",
    date: "29 Sep 2026",
    read: "5 min",
    category: "Design · AI-assisted build",
    description: "Which model wrote the code matters less than what a visitor should do next.",
    premise:
      "Some guessed a frontier model built this portfolio. It was a free model and a different editor, in about half a day. The useful story is what that time went into: making the site easier to navigate, evaluate and act on.",
    metrics: [
      { value: "Free", label: "Model" },
      { value: "≈½ day", label: "Rebuild" },
      { value: "05", label: "Notes" },
    ],
    visual: { image: assets.workflow, caption: "AI generates options; human review decides what ships." },
    sections: [
      {
        title: "The tool is the hook, not the method",
        body: "AI helped me iterate faster. It did not decide what to show, which links mattered, or when the experience was clear enough to ship.",
      },
      {
        title: "Design the page like a map, not a poster",
        body: "Each section is a decision point: explore projects, verify the CV, or get in touch — never a polished dead end.",
      },
      {
        title: "Treat AI visibility as an observation",
        body: "One ChatGPT response listing my profile first is worth documenting — not a stable ranking or SEO proof.",
      },
    ],
    sources: [
      {
        label: "LinkedIn article",
        href: "https://www.linkedin.com/pulse/people-guessed-i-used-claude-opus-55-free-model-instead-silalahi-fhtff/",
      },
      { label: "Live site", href: "https://kimsilalahi.vercel.app/" },
    ],
  },
];

export const tickerItems = [
  "0.06 ms Agent & MCP Guardrails",
  "~79M-Row DuckDB Search Ranking (3×)",
  "5 Zero-Dep npm & Stdio MCP Packages",
  "60fps Code Motion (~860K+ Views)",
  "10-Channel Content OS + Telegram HITL",
  "Anthropic Academy 18 / 18",
];
