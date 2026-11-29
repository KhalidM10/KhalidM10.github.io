/**
 * Projects and case studies. All of it is real work; nothing is invented.
 * Inline markup in strings: **bold** and `code`.
 *
 * Figures are either real screenshots (made for every signal level by
 * scripts/make-media.py) or small diagrams drawn in code from real data.
 */

export type Figure =
  | { type: "image"; name: string; alt: string; width: number; height: number }
  | { type: "architecture" }
  | { type: "confusion" }
  | { type: "seats" };

export type Block =
  | { kind: "p"; text: string }
  | { kind: "list"; items: string[] }
  | { kind: "pre"; label: string; text: string }
  | { kind: "table"; label: string; head: string[]; rows: { cells: string[]; best?: boolean }[] }
  | { kind: "figure"; figure: Figure; caption: string };

export type Section = { heading: string; blocks: Block[] };

export type Project = {
  slug: string;
  title: string;
  /** Shown on the USSD screen, where every character counts. */
  short: string;
  status: "Live" | "In development" | "On GitHub" | "Study";
  kind: string;
  line: string;
  /** The real-world condition the project had to survive, and how it does. */
  survives: { condition: string; how: string };
  stack: string[];
  cover: Figure;
  coverCaption: string;
  meta: { k: string; v: string; href?: string }[];
  sections: Section[];
  /** Hidden projects get no page and don't appear anywhere yet. */
  hidden?: boolean;
};

export const projects: Project[] = [
  {
    slug: "continental",
    title: "Continental Dry Cleaners",
    short: "Continental",
    status: "Live",
    kind: "Client website",
    line: "A website for a real Nairobi dry cleaner. Prices are shown up front, and an order goes straight to the owner's WhatsApp.",
    survives: {
      condition: "Customers who live on WhatsApp",
      how: "The site doesn't try to replace the conversation. It builds the order, then hands it to WhatsApp, where the business already talks to people.",
    },
    stack: ["React 19", "TypeScript", "GSAP", "Vercel"],
    cover: {
      type: "image",
      name: "continental-order",
      alt: "Continental's order page: clothes listed with prices in shillings, three items added, an estimated total of KSh 600 and a Send on WhatsApp button.",
      width: 1400,
      height: 820,
    },
    coverCaption: "The order builder on the live site. Pick items, see the total, send it on WhatsApp.",
    meta: [
      { k: "Role", v: "Design, front-end engineering, QA, deployment" },
      { k: "Type", v: "Client project, live in production" },
      { k: "Stack", v: "React 19 · TypeScript · GSAP · Vercel" },
      { k: "Link", v: "continental-dry-cleaners.vercel.app", href: "https://continental-dry-cleaners.vercel.app" },
    ],
    sections: [
      {
        heading: "Context",
        blocks: [
          {
            kind: "figure",
            figure: {
              type: "image",
              name: "continental-home",
              alt: "Continental's home page: the headline 'Your home. Your wardrobe. Properly cared for.' over a photo of washing machines, with Build your order and WhatsApp us buttons.",
              width: 1400,
              height: 820,
            },
            caption: "The live home page.",
          },
          {
            kind: "p",
            text: "Continental is a working business, not a concept. Its customers arrive with practical questions: what do you clean, what does it cost, do you come to me, and how do I book? The site answers them clearly, then hands the customer to a conversation with the business.",
          },
        ],
      },
      {
        heading: "What I built",
        blocks: [
          {
            kind: "list",
            items: [
              "**Phone-first pages.** Designed for phones first, because that is where customers arrive, then scaled up to desktop.",
              "**Prices up front.** Not knowing the cost is one of the most common reasons people don't ask at all, so every item shows its price in shillings.",
              "**An order builder that ends in WhatsApp.** Customers pick items and quantities, see an estimated total, and send the list to the business in one tap. The final price is confirmed on WhatsApp before cleaning starts.",
              "**Collection and on-site cleaning.** Both ways of working with Continental across Nairobi are explained.",
              "**Light and dark themes**, and GSAP motion that stays out of the way of the content.",
            ],
          },
        ],
      },
      {
        heading: "Engineering decisions",
        blocks: [
          {
            kind: "p",
            text: "**React 19 with TypeScript.** Typed service and price data keep the catalogue consistent as it grows, and catch mistakes at build time instead of in front of a customer.",
          },
          {
            kind: "p",
            text: "**Vercel for hosting.** Fast delivery, HTTPS by default, and simple deploys for a site a small business depends on.",
          },
        ],
      },
      {
        heading: "Quality",
        blocks: [
          {
            kind: "p",
            text: "Real customers use it, so it went through production QA before launch: checking content and prices, testing the order flow end to end, and reviewing layout and readability across screen sizes and both themes.",
          },
        ],
      },
      {
        heading: "What I learned",
        blocks: [
          {
            kind: "p",
            text: "Shipping for a real business changes what “done” means. The measure isn't how the site looks in a portfolio but whether the owner gets better enquiries. Meeting customers where they already are mattered more than any single feature.",
          },
        ],
      },
    ],
  },
  {
    slug: "medassist",
    title: "MedAssist AI",
    short: "MedAssist AI",
    status: "On GitHub",
    kind: "Health-tech platform",
    line: "Symptom triage that ends in a next step: a vetted clinic, a booked appointment, or medicine priced in shillings.",
    survives: {
      condition: "A 3G phone and a worried patient",
      how: "Speed targets were set for 3G, not office Wi-Fi: a triage result in under 2 seconds. When the triage is unsure, it sends the patient to a professional.",
    },
    stack: ["React 19", "TypeScript", "FastAPI", "PostgreSQL", "Docker"],
    cover: {
      type: "image",
      name: "medassist-triage",
      alt: "MedAssist's symptom check, step 1 of 3: describe a symptom in your own words or pick from groups such as Head & Throat and Body & Skin.",
      width: 1400,
      height: 875,
    },
    coverCaption: "The symptom check, step 1 of 3. A note under the form says it is guidance, not a diagnosis.",
    meta: [
      { k: "Role", v: "Full stack: product, API, front end, infrastructure" },
      { k: "Type", v: "Health-tech product" },
      { k: "Stack", v: "React 19 · TypeScript · FastAPI · PostgreSQL · Docker" },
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
              "**Triage.** A short symptom check returns a severity (mild, moderate or urgent) in under a minute. It is deliberately conservative: when it is unsure, it escalates to professional care, and urgent results show Kenya's emergency line.",
              "**Clinic discovery and booking.** Patients compare vetted clinics, see their doctors and book from real available slots. The seed data covers 13 clinics.",
              "**Medicine ordering.** An over-the-counter catalogue priced in KES, with delivery.",
              "**Clinic dashboard.** Clinic admins manage appointments and see revenue and trends; subscription tiers make it a product clinics pay for.",
            ],
          },
        ],
      },
      {
        heading: "Architecture",
        blocks: [
          {
            kind: "pre",
            label: "Architecture",
            text: `React 19 SPA (Vercel CDN)
        │  /api/*
        ▼
Nginx reverse proxy (SSL via Let's Encrypt)
        ▼
FastAPI (Docker)   auth · triage · clinics · appointments · orders · dashboard
        ▼
PostgreSQL 15 (JSONB for medical data), planned on AWS RDS af-south-1`,
          },
          {
            kind: "p",
            text: "The back end separates routes, Pydantic schemas, SQLAlchemy models and a services layer that holds the business logic: the triage engine, booking and analytics. The front end uses Zustand for sign-in state, TanStack Query for server data, React Hook Form with Zod for forms, and Recharts for clinic analytics.",
          },
        ],
      },
      {
        heading: "Roles and security",
        blocks: [
          {
            kind: "p",
            text: "There are three roles: patient, clinic admin and super admin, and every API route declares which one it needs. Sign-in uses JWTs signed with python-jose, passwords are hashed with bcrypt, and allowed origins are set per environment. The deployment plan includes M-Pesa (Safaricom Daraja) for local payments.",
          },
        ],
      },
      {
        heading: "Built for Kenyan networks",
        blocks: [
          {
            kind: "p",
            text: "I set speed targets for 3G rather than office Wi-Fi: under 3 seconds for the landing page and dashboard, under 2 seconds for a triage result, and under 500 ms to the first byte. Code-splitting, CDN caching, query caching, async FastAPI handlers and gzip at Nginx are how it gets there.",
          },
        ],
      },
      {
        heading: "Delivery",
        blocks: [
          {
            kind: "p",
            text: "Docker Compose runs the database, API, front end and Nginx with one command, plus a hot-reload dev mode. GitHub Actions runs a back-end smoke test, a TypeScript check and a production build, and there is a written deployment checklist and SSL renewal runbook.",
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
    slug: "document-platform",
    title: "AI Document Platform",
    short: "AI Doc Platform",
    status: "On GitHub",
    kind: "Distributed system",
    line: "Four microservices that read uploaded files, process them with AI in the background, and let you search them by meaning.",
    survives: {
      condition: "No OpenAI key, or a model that's down",
      how: "Every AI feature has a fallback: extractive summaries instead of GPT, TF-IDF instead of embeddings. The core platform works with no key at all.",
    },
    stack: ["FastAPI", "PostgreSQL", "RabbitMQ", "Celery", "Redis", "Docker"],
    cover: { type: "architecture" },
    coverCaption: "The architecture, drawn in text. It costs about 1 KB, so it stays on every signal level.",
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
            text: "I wanted one project that covered the whole life of a cloud-native system, not just a single service: communication between services, background processing, CI/CD, monitoring, security and AI. Every one of those had to work in practice, with tests and dashboards to prove it.",
          },
        ],
      },
      {
        heading: "How it works",
        blocks: [
          {
            kind: "p",
            text: "A user signs in through the gateway, then creates a document or uploads a file. Text is extracted automatically (pdfplumber for PDFs, Tesseract OCR for images). The document service saves it and publishes a `document.created` event to RabbitMQ; the notification service picks that up and records a notification. In parallel, a Celery worker generates embeddings and extracts entities, a category and sentiment.",
          },
        ],
      },
      {
        heading: "The services",
        blocks: [
          {
            kind: "list",
            items: [
              "**API gateway.** The single public entry point. It validates JWTs, rate-limits by role through Redis (10, 100 or 1,000 requests a minute for guests, users and admins), adds security headers, tags every request with a correlation ID, and uses a circuit breaker so one failing service doesn't take the rest down.",
              "**Auth service.** Registration and sign-in with bcrypt-hashed passwords; short-lived access tokens (30 minutes) and longer refresh tokens (7 days).",
              "**Document service.** Create, read, update and delete; file upload with text extraction; AI summaries, tag suggestions and semantic search, with documents scoped to their owner.",
              "**Notification service.** Consumes RabbitMQ events, so notifications never slow down a user's request.",
            ],
          },
        ],
      },
      {
        heading: "AI that degrades gracefully",
        blocks: [
          {
            kind: "p",
            text: "Every AI feature has a fallback, so the core platform works with no OpenAI key at all. Summaries use GPT-4o-mini, or fall back to an extractive summary. Semantic search uses `text-embedding-3-small` vectors, or falls back to TF-IDF cosine similarity. Tag suggestions, entities and sentiment are skipped cleanly instead of failing. AI results are cached in Redis for an hour to keep cost and latency down.",
          },
        ],
      },
      {
        heading: "Testing, delivery and observability",
        blocks: [
          {
            kind: "table",
            label: "Test coverage by service (the floor is 80%)",
            head: ["Service", "Coverage"],
            rows: [
              { cells: ["Auth", "86%"], best: true },
              { cells: ["Notification", "83%"] },
              { cells: ["Gateway", "82%"] },
              { cells: ["Document", "80%"] },
            ],
          },
          {
            kind: "list",
            items: [
              "**GitHub Actions** runs the four test suites as a matrix on every push and pull request, then builds and pushes tagged Docker images.",
              "**Prometheus and Grafana** scrape every service's `/metrics`; a provisioned dashboard shows request rate, error rate, P95/P99 latency and health. OpenTelemetry tracing runs on every service.",
              "**A Typer CLI** for signing in, creating, listing, summarising and searching documents from the terminal.",
            ],
          },
        ],
      },
      {
        heading: "What I learned",
        blocks: [
          {
            kind: "p",
            text: "Splitting a system into services is the easy part; making it observable and resilient is the real work. Designing the fallbacks first made the AI features dependable instead of fragile, and I apply the same idea to product work.",
          },
        ],
      },
    ],
  },
  {
    slug: "safarigo",
    title: "SafariGo",
    short: "SafariGo",
    status: "In development",
    kind: "Mobile product",
    line: "Intercity bus booking for Kenya, built around one promise: the seat you pick is really yours.",
    survives: {
      condition: "Two people tapping seat 14A at once",
      how: "A seat is held for you while you pay, then released if you walk away. You only sign in at that moment, not when you open the app.",
    },
    stack: ["React Native", "Expo", "NestJS", "PostgreSQL", "Redis", "M-Pesa"],
    cover: { type: "seats" },
    coverCaption: "The seat states, drawn in code. The app's source is private.",
    meta: [
      { k: "Role", v: "Product design and engineering" },
      { k: "Type", v: "Mobile product, private repository" },
      { k: "Stack", v: "React Native (Expo) · NestJS · PostgreSQL · Redis + BullMQ · M-Pesa Daraja · Africa's Talking" },
      { k: "Link", v: "Source is private. Happy to walk through it on a call." },
    ],
    sections: [
      {
        heading: "Why this product",
        blocks: [
          {
            kind: "p",
            text: "Booking intercity travel in Kenya, say from Nairobi to Mombasa, can still mean phone calls, queues and uncertainty about which seat you actually have. SafariGo is a booking flow that should feel as certain as boarding the bus.",
          },
        ],
      },
      {
        heading: "The flow",
        blocks: [
          {
            kind: "list",
            items: [
              "**Route search.** Pick an origin, a destination and a date, then compare departures.",
              "**Live seat map.** It shows what is actually available, so a traveller can trust the seat they choose.",
              "**Passenger details.** A short, phone-friendly form with only what an operator needs.",
              "**Payment and confirmation.** M-Pesa through Safaricom's Daraja API, then a clear summary of route, time and seat to show at boarding.",
            ],
          },
        ],
      },
      {
        heading: "The hard part: seat state",
        blocks: [
          {
            kind: "p",
            text: "The hardest engineering problem is holding a seat long enough to pay for it, without locking it forever when someone abandons the booking. Two people can tap the same seat at the same moment; only one of them can get it.",
          },
          {
            kind: "p",
            text: "**Guest first.** Anyone can browse routes and seats without an account. A one-time code is asked for only when you hold a seat, not when you open the app.",
          },
        ],
      },
      {
        heading: "Built for phones on the move",
        blocks: [
          {
            kind: "p",
            text: "Most bookings will happen on a phone, often on the move, so the seat map, forms and confirmation are designed for small screens and patchy connections first, with offline storage on the device (MMKV). The back end is NestJS with PostgreSQL, Redis and BullMQ; SMS goes through Africa's Talking.",
          },
        ],
      },
      {
        heading: "Status",
        blocks: [
          {
            kind: "p",
            text: "SafariGo is in pre-launch hardening in a private repository. I'm happy to walk through the product and the code in an interview.",
          },
        ],
      },
    ],
  },
  {
    slug: "water-potability",
    title: "Water Potability",
    short: "Water study",
    status: "Study",
    kind: "Machine-learning study",
    line: "Three classifiers on 3,276 water samples, and an honest look at why 67% isn't good enough.",
    survives: {
      condition: "A model that's only 67% right",
      how: "When it said “safe”, it was wrong 4 times in 10. So the right use is flagging samples for a lab, never replacing one.",
    },
    stack: ["Python", "pandas", "scikit-learn", "Streamlit"],
    cover: { type: "confusion" },
    coverCaption: "The random forest's results on the 656 test samples, from the notebook.",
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
            text: "Can a model tell whether water is safe to drink from nine measurements: pH, hardness, dissolved solids, chloramines, sulfate, conductivity, organic carbon, trihalomethanes and turbidity? The answer is binary: safe (1) or not safe (0).",
          },
        ],
      },
      {
        heading: "Method",
        blocks: [
          {
            kind: "list",
            items: [
              "**Cleaning.** pH, sulfate and trihalomethanes have missing values (491, 781 and 162 of them). I filled them with the median, which copes with the skew and outliers in this data.",
              "**Split.** 80% for training and 20% for testing, with a fixed random seed so the results can be reproduced.",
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
            label: "Test accuracy",
            head: ["Model", "Accuracy"],
            rows: [
              { cells: ["Logistic regression", "62.8%"] },
              { cells: ["Random forest", "67.4%"], best: true },
              { cells: ["Gradient boosting", "66.9%"] },
            ],
          },
          {
            kind: "p",
            text: "Random forest did best. It ranked sulfate, pH and hardness as most important, but all nine features scored between 0.096 and 0.126. Potability depends on how the measurements interact, not on any single threshold, which is also why a linear model struggles.",
          },
        ],
      },
      {
        heading: "The error that matters",
        blocks: [
          {
            kind: "p",
            text: "Accuracy hides the dangerous mistake (see the table at the top). Of the 412 unsafe samples in the test set, the model called **62 safe**. Of everything it called safe, 40% wasn't. It also missed most safe water: it found 92 of 244. Balancing the classes didn't fix it (66.8% accuracy, and recall for safe water fell from 0.38 to 0.32).",
          },
        ],
      },
      {
        heading: "Reading the numbers honestly",
        blocks: [
          {
            kind: "p",
            text: "67% is a real improvement on the linear baseline, but it isn't good enough to decide whether someone drinks a glass of water. The point of the study is the evaluation itself: knowing where this model's ceiling is with this data, and why. In a real deployment a model like this would flag samples for lab testing, never replace it.",
          },
        ],
      },
      {
        heading: "Demo app and next steps",
        blocks: [
          {
            kind: "p",
            text: "A small Streamlit app loads the trained model and lets you enter the nine measurements to get a prediction, so the study can be explored without opening the notebook. Next: hyperparameter tuning, k-fold cross-validation instead of a single split, and reporting precision and recall for the “safe” class as the headline number, since that is the costly one to get wrong.",
          },
        ],
      },
    ],
  },
  {
    // Waiting for real content (role, stack, screenshots). Stays hidden until then.
    slug: "gno",
    title: "Great Noble Organisation",
    short: "GNO",
    status: "In development",
    kind: "Website",
    line: "",
    survives: { condition: "", how: "" },
    stack: [],
    cover: { type: "architecture" },
    coverCaption: "",
    meta: [],
    sections: [],
    hidden: true,
  },
];

export const visibleProjects = projects.filter((p) => !p.hidden);
