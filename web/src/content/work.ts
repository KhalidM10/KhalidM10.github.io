/**
 * Real, shipped and in-progress work. Copy is carried over from the previous
 * version of the portfolio — nothing here is invented.
 *
 * Inline markup in strings: **bold** and `code`.
 */

export type Preview = "continental" | "doc" | "med" | "water" | "safari";

export type Block =
  | { kind: "p"; text: string }
  | { kind: "list"; items: string[] }
  | { kind: "diagram"; label: string; text: string }
  | { kind: "table"; label: string; head: [string, string]; rows: { cells: [string, string]; best?: boolean }[] }
  | { kind: "figure"; src: string; alt: string; caption: string };

export type Section = { heading: string; blocks: Block[] };

export type Work = {
  slug: string;
  index: string;
  title: string;
  badge: string;
  status: "live" | "wip" | "default";
  categories: ("product" | "ai" | "systems")[];
  summary: string;
  stack: string[];
  preview: Preview;
  lede: string;
  meta: { k: string; v: string; href?: string }[];
  sections: Section[];
};

export const work: Work[] = [
  {
    slug: "continental",
    index: "01",
    title: "Continental Dry Cleaners",
    badge: "Live",
    status: "live",
    categories: ["product"],
    summary:
      "Mobile-first service and ordering for a real Nairobi business: transparent pricing, guided WhatsApp conversion, theming, and production QA.",
    stack: ["React 19", "TypeScript", "GSAP", "Vercel"],
    preview: "continental",
    lede: "A production website for a real Nairobi dry-cleaning business: collection and on-site cleaning across the city, explained clearly enough that a customer on a phone can go from “how much?” to a booked pickup in a few taps.",
    meta: [
      { k: "Role", v: "Design, front-end engineering, QA, deployment" },
      { k: "Type", v: "Client project · live in production" },
      { k: "Stack", v: "React 19 · TypeScript · GSAP · Vercel" },
      {
        k: "Link",
        v: "continental-dry-cleaners.vercel.app",
        href: "https://continental-dry-cleaners.vercel.app",
      },
    ],
    sections: [
      {
        heading: "Context",
        blocks: [
          {
            kind: "figure",
            src: "/media/work/continental.webp",
            alt: "Continental Dry Cleaners home page",
            caption: "The live home page.",
          },
          {
            kind: "p",
            text: "Continental is a working business, not a concept. Its customers arrive with practical questions: what do you clean, what does it cost, do you come to me, and how do I book? The site had to answer them clearly, then hand the customer straight to a conversation with the business.",
          },
        ],
      },
      {
        heading: "What I built",
        blocks: [
          {
            kind: "list",
            items: [
              "**A mobile-first service experience.** The layout is designed for phones first and scales up to desktop, because that is where customers arrive.",
              "**Transparent pricing.** Prices are shown up front, so customers can decide before they reach out. Not knowing the cost is one of the most common reasons people don’t enquire at all.",
              "**Guided WhatsApp conversion.** WhatsApp is where this business already talks to customers, so the site works with it instead of replacing it. The flow guides a visitor towards a WhatsApp conversation with the business, keeping the step from interest to enquiry short.",
              "**Collection and on-site cleaning.** Both ways of working with Continental across Nairobi are explained on the site.",
              "**Theme support.** Light and dark themes.",
              "**Considered motion.** GSAP animation adds polish without getting in the way of the content.",
            ],
          },
        ],
      },
      {
        heading: "Engineering decisions",
        blocks: [
          {
            kind: "p",
            text: "**React 19 with TypeScript.** Typed service and pricing data keep the catalogue consistent as it grows, and catch mistakes at build time rather than in front of a customer.",
          },
          {
            kind: "p",
            text: "**Vercel for hosting.** Fast global delivery, HTTPS by default, and simple deploys for a site a small business depends on.",
          },
        ],
      },
      {
        heading: "Quality",
        blocks: [
          {
            kind: "p",
            text: "Because real customers use it, the site went through production QA before launch: checking content and prices, testing the conversion flow end to end, and reviewing layout, readability, and interaction across screen sizes and both themes.",
          },
        ],
      },
      {
        heading: "What I learned",
        blocks: [
          {
            kind: "p",
            text: "Shipping for a real business changes what “done” means. The measure is not how the site looks in a portfolio but whether the owner gets better enquiries. Meeting customers where they already are (phones, WhatsApp, clear prices) mattered more than any single feature.",
          },
        ],
      },
    ],
  },
  {
    slug: "doc-platform",
    index: "02",
    title: "AI Document Platform",
    badge: "Distributed AI",
    status: "default",
    categories: ["systems", "ai"],
    summary:
      "Four independently tested services for OCR, semantic search, authentication, queues, and observability.",
    stack: ["FastAPI", "Docker", "RabbitMQ"],
    preview: "doc",
    lede: "A document management platform built as a production-style microservice system. Users upload PDFs, Word files, or scans; the platform extracts the text, processes it in the background with AI, and makes everything searchable by meaning rather than keywords.",
    meta: [
      { k: "Role", v: "Architecture, back-end services, CI/CD, observability" },
      { k: "Type", v: "Cloud-native systems project" },
      { k: "Stack", v: "FastAPI · PostgreSQL · RabbitMQ · Celery · Redis · Docker" },
      { k: "Link", v: "Source on GitHub", href: "https://github.com/KhalidM10/microservice-platform" },
    ],
    sections: [
      {
        heading: "Goal",
        blocks: [
          {
            kind: "p",
            text: "I wanted one project that covered the whole lifecycle of a cloud-native system, not just a single service: distributed communication, background processing, CI/CD, monitoring, security, and AI. Every one of those concerns had to work in practice, with tests and dashboards to prove it.",
          },
        ],
      },
      {
        heading: "How it works",
        blocks: [
          {
            kind: "p",
            text: "A user registers and logs in through the gateway, then creates a document or uploads a file. Text is extracted automatically (pdfplumber for PDFs, Tesseract OCR for images). The document service saves it and publishes a `document.created` event to RabbitMQ; the notification service picks that up and records a notification for the user. In parallel, a Celery worker generates embeddings and extracts entities, a category, and sentiment.",
          },
          {
            kind: "diagram",
            label: "Architecture diagram",
            text: `client ─► api-gateway :8080   JWT · rate limit · security headers · circuit breaker
              ├─► document-service   CRUD · upload/OCR · summarise · semantic search
              │        └─ publishes document.created ─► RabbitMQ ─► notification-service
              ├─► auth-service       register · login · JWT issue/refresh
              └─► notification-service

celery worker (Redis broker)   embeddings · entities · category · sentiment
PostgreSQL (3 databases) · Redis (rate limits, AI cache) · Prometheus + Grafana`,
          },
        ],
      },
      {
        heading: "The services",
        blocks: [
          {
            kind: "list",
            items: [
              "**API gateway.** The single public entry point. It validates JWTs, rate-limits by role through Redis (10, 100, or 1,000 requests a minute for guests, users, and admins), adds security headers, tags every request with a correlation ID, and uses a circuit breaker so one failing service doesn’t take the rest down.",
              "**Auth service.** Registration and login with bcrypt-hashed passwords; short-lived access tokens (30 minutes) and longer refresh tokens (7 days).",
              "**Document service.** CRUD, file upload with text extraction, AI summaries, tag suggestions, and semantic search, with documents scoped to their owner.",
              "**Notification service.** Consumes RabbitMQ events so notifications never slow down a user’s request.",
            ],
          },
        ],
      },
      {
        heading: "AI that degrades gracefully",
        blocks: [
          {
            kind: "p",
            text: "Every AI feature has a fallback, so the core platform works with no OpenAI key at all. Summaries use GPT-4o-mini, or fall back to an extractive summary. Semantic search uses `text-embedding-3-small` vectors, or falls back to TF-IDF cosine similarity. Tag suggestions, entity extraction, and sentiment are skipped cleanly rather than failing. AI results are cached in Redis for an hour to keep costs and latency down.",
          },
        ],
      },
      {
        heading: "Testing, delivery, and observability",
        blocks: [
          {
            kind: "list",
            items: [
              "**Tests on every service**, with an 80% coverage floor enforced: document 80%, auth 86%, notification 83%, gateway 82%.",
              "**GitHub Actions** runs the four test suites as a matrix on every push and pull request, then builds and pushes tagged Docker images.",
              "**Prometheus and Grafana** scrape every service’s `/metrics`; an auto-provisioned dashboard shows request rate, error rate, P95/P99 latency, and health. OpenTelemetry tracing runs on every service.",
              "**A Typer CLI** for logging in, creating, listing, summarising, and searching documents from the terminal.",
            ],
          },
        ],
      },
      {
        heading: "What I learned",
        blocks: [
          {
            kind: "p",
            text: "Splitting a system into services is the easy part; making it observable and resilient is the real work. Designing the fallbacks first made the AI features feel dependable instead of fragile, which is the same principle I apply to product work.",
          },
        ],
      },
    ],
  },
  {
    slug: "medassist",
    index: "03",
    title: "MedAssist AI",
    badge: "Health tech",
    status: "default",
    categories: ["product", "ai"],
    summary:
      "Conservative symptom guidance connected to clinic discovery, appointments, medicine ordering, and role-based administration.",
    stack: ["React", "AI triage", "Role systems"],
    preview: "med",
    lede: "A Kenya-first health platform that combines conservative AI symptom triage with the next step a patient actually needs: finding a vetted clinic, booking an appointment, or ordering over-the-counter medicine, priced in shillings. Clinics get a management dashboard on the other side.",
    meta: [
      { k: "Role", v: "Full-stack: product, API, front end, infrastructure" },
      { k: "Type", v: "Health-tech product" },
      { k: "Stack", v: "React 19 · TypeScript · FastAPI · PostgreSQL · Docker · AWS" },
      { k: "Link", v: "Source on GitHub", href: "https://github.com/KhalidM10/MedAssist-AI" },
    ],
    sections: [
      {
        heading: "The problem",
        blocks: [
          {
            kind: "p",
            text: "Symptom checkers usually stop at advice, and clinic directories usually start with no context. A patient in Nairobi with a worrying symptom needs both: an honest sense of how urgent it is, then a clear path to care they can reach and afford. MedAssist joins those steps in one flow.",
          },
        ],
      },
      {
        heading: "What it does",
        blocks: [
          {
            kind: "list",
            items: [
              "**AI triage.** A short symptom assessment returns a severity level (mild, moderate, or urgent) in under a minute. The logic is deliberately conservative: when it is uncertain, it escalates to professional care, and urgent results surface Kenya’s emergency line.",
              "**Clinic discovery and booking.** Patients compare vetted clinics, see their doctors, and book from real available slots. The seed data covers 13 clinics.",
              "**Medicine ordering.** An over-the-counter catalogue priced in KES, with delivery.",
              "**Clinic dashboard.** Clinic admins manage appointment status and see revenue and trend analytics; subscription tiers make it a SaaS product for clinics.",
            ],
          },
        ],
      },
      {
        heading: "Architecture",
        blocks: [
          {
            kind: "diagram",
            label: "Architecture diagram",
            text: `React 19 SPA (Vercel CDN)
        │ /api/*
        ▼
Nginx reverse proxy (SSL via Let's Encrypt)
        ▼
FastAPI backend (Docker)  routes: auth · triage · clinics · appointments · orders · dashboard
        ▼
PostgreSQL 15 (JSONB for medical data) · planned on AWS RDS af-south-1`,
          },
          {
            kind: "p",
            text: "The back end separates routes, Pydantic schemas, SQLAlchemy models, and a services layer that holds the business logic (the triage engine, booking, and analytics). The front end uses Zustand for authentication state, TanStack Query for server state and caching, React Hook Form with Zod for validated forms, and Recharts for clinic analytics.",
          },
        ],
      },
      {
        heading: "Roles and security",
        blocks: [
          {
            kind: "p",
            text: "There are three roles: patient, clinic admin, and super admin. Every API route declares which role it needs. Authentication uses JWTs signed with python-jose, passwords are hashed with bcrypt, and allowed origins are configured per environment. The deployment plan includes M-Pesa (Safaricom Daraja) credentials for local payments.",
          },
        ],
      },
      {
        heading: "Built for Kenyan networks",
        blocks: [
          {
            kind: "p",
            text: "I set performance targets for 3G rather than office Wi-Fi: under 3 seconds for the landing page and dashboard, under 2 seconds for a triage result, and under 500 ms time-to-first-byte. Vite code-splitting, CDN edge caching, query caching, async FastAPI handlers, and gzip at Nginx are how it gets there.",
          },
        ],
      },
      {
        heading: "Delivery",
        blocks: [
          {
            kind: "p",
            text: "Docker Compose runs the database, API, front end, and Nginx locally with one command, plus a hot-reload dev mode. GitHub Actions handles CI/CD; there is a backend smoke test, a TypeScript type check, and a production build check, plus a written deployment checklist and SSL renewal runbook.",
          },
        ],
      },
      {
        heading: "Responsibility",
        blocks: [
          {
            kind: "p",
            text: "MedAssist is a triage and guidance tool, not a diagnostic or prescribing service. Designing for that honestly (conservative defaults, clear escalation, no false certainty) was the most important product decision in the project.",
          },
        ],
      },
    ],
  },
  {
    slug: "water",
    index: "04",
    title: "Water Potability",
    badge: "ML study",
    status: "default",
    categories: ["ai"],
    summary: "A documented classification study comparing three models across 3,276 chemical measurement records.",
    stack: ["Python", "scikit-learn", "Evaluation"],
    preview: "water",
    lede: "A machine-learning study that asks whether water is safe to drink based only on measurable chemistry, comparing three classifiers on 3,276 samples and being honest about what the data can and can’t tell us.",
    meta: [
      { k: "Role", v: "Data analysis, modelling, evaluation, demo app" },
      { k: "Type", v: "Applied ML study" },
      { k: "Stack", v: "Python · pandas · scikit-learn · Jupyter · Streamlit" },
      { k: "Link", v: "Notebook on GitHub", href: "https://github.com/KhalidM10/water-quality-ml" },
    ],
    sections: [
      {
        heading: "Question",
        blocks: [
          {
            kind: "p",
            text: "Can a model judge whether water is potable from nine physicochemical measurements: pH, hardness, dissolved solids, chloramines, sulfate, conductivity, organic carbon, trihalomethanes, and turbidity? The target is binary: safe (1) or not safe (0).",
          },
        ],
      },
      {
        heading: "Method",
        blocks: [
          {
            kind: "list",
            items: [
              "**Cleaning.** Several features have missing values. I filled them with the median, which is robust to the skew and outliers in this data.",
              "**Split.** 80% training and 20% test, with a fixed random seed so the results are reproducible.",
              "**Scaling.** Features are standardised for the linear model; tree models use the raw values.",
              "**Models.** Logistic regression as the baseline, then random forest and gradient boosting.",
            ],
          },
        ],
      },
      {
        heading: "Results",
        blocks: [
          {
            kind: "table",
            label: "Model accuracy",
            head: ["Model", "Test accuracy"],
            rows: [
              { cells: ["Logistic regression", "62.8%"] },
              { cells: ["Random forest", "67.4%"], best: true },
              { cells: ["Gradient boosting", "66.9%"] },
            ],
          },
          {
            kind: "p",
            text: "Random forest performed best. Feature importance ranked sulfate, pH, and hardness highest, but the scores were close across all nine features. That points to potability depending on interactions between indicators rather than any single threshold, which also explains why a linear model struggles.",
          },
        ],
      },
      {
        heading: "Reading the numbers honestly",
        blocks: [
          {
            kind: "p",
            text: "67% is a real improvement over the linear baseline, but it is not good enough to decide whether someone drinks a glass of water. The point of the study is the evaluation itself: knowing where the model’s ceiling is with this data, and why. In a real deployment, a model like this would flag samples for lab testing, never replace it.",
          },
        ],
      },
      {
        heading: "Demo app",
        blocks: [
          {
            kind: "p",
            text: "A small Streamlit app loads the trained model, reports its test accuracy, and lets you enter the nine measurements to get a prediction, so the study can be explored without opening the notebook.",
          },
        ],
      },
      {
        heading: "Next steps",
        blocks: [
          {
            kind: "p",
            text: "Hyperparameter tuning, k-fold cross-validation instead of a single split, and handling class imbalance (for example with SMOTE) are the clear next experiments, along with reporting precision and recall for the “safe” class, which is the costly one to get wrong.",
          },
        ],
      },
    ],
  },
  {
    slug: "safarigo",
    index: "05",
    title: "SafariGo",
    badge: "In progress",
    status: "wip",
    categories: ["product"],
    summary: "Kenya-focused intercity booking: route discovery, real-time seat state, passenger details, and confirmation.",
    stack: ["TypeScript", "Product design", "Private build"],
    preview: "safari",
    lede: "An intercity bus booking product for Kenya, built around the moment that matters most to a traveller: knowing the seat they picked is really theirs.",
    meta: [
      { k: "Role", v: "Product design and engineering" },
      { k: "Type", v: "Product in progress · private repository" },
      { k: "Stack", v: "TypeScript" },
      { k: "Link", v: "Source is private. Happy to walk through it on a call." },
    ],
    sections: [
      {
        heading: "Why this product",
        blocks: [
          {
            kind: "p",
            text: "Booking intercity travel in Kenya, say from Nairobi to Mombasa, can still mean phone calls, queues, and uncertainty about which seat you actually have. SafariGo is my attempt at a booking flow that feels as certain as boarding the bus.",
          },
        ],
      },
      {
        heading: "The flow",
        blocks: [
          {
            kind: "list",
            items: [
              "**Route discovery.** Pick an origin, a destination, and a date, then compare departures.",
              "**Real-time seat state.** A seat map that reflects what is actually available, so a traveller can trust the seat they choose.",
              "**Passenger details.** A short, mobile-friendly form for the details an operator needs.",
              "**Confirmation.** A clear summary of route, time, and seat that a traveller can show at boarding.",
            ],
          },
        ],
      },
      {
        heading: "Design priorities",
        blocks: [
          {
            kind: "p",
            text: "Most bookings will happen on a phone, often on the move, so the seat map, forms, and confirmation are designed for small screens and patchy connections first. The hardest engineering problem is seat state: holding a seat long enough to finish paying without locking it forever when someone abandons the booking.",
          },
        ],
      },
      {
        heading: "Status",
        blocks: [
          {
            kind: "p",
            text: "SafariGo is in active development in a private repository. I’m happy to walk through the product and code in an interview.",
          },
        ],
      },
    ],
  },
];

export const experience = [
  {
    time: "2024 → now",
    level: "Work",
    title: "Independent software developer",
    text: "Shipping web and mobile products from requirements and architecture through QA and deployment.",
  },
  {
    time: "2023 → 2024",
    level: "Work",
    title: "Software development intern",
    text: "Contributed within active development cycles using collaborative workflows, maintenance, and code review.",
  },
  {
    time: "2022 → 2026",
    level: "Edu",
    title: "BSc Software Development · Istanbul Aydin University",
    text: "AI, cloud computing, mobile development, testing, algorithms, and system design.",
  },
  {
    time: "Ongoing",
    level: "Learn",
    title: "Independent practice",
    text: "Production React systems, applied ML evaluation, distributed services, accessibility, and delivery.",
  },
] as const;
