# DEVPLAN — AI-Powered Software Development Planner (Documentation Blueprint)

> **Document Version:** `v1.0.0` | **Last Updated:** `2026-12-07` | **Status:** `APPROVED`  
> **Change Summary:** Finalisasi seluruh dokumen perencanaan Phase A–G siap eksekusi di Antigravity.

**Prinsip Utama:** *"Don't just generate a PRD. Guide the entire development process."*

## Document Purpose
Menjadi peta navigasi utama dan indeks seluruh dokumentasi proyek **DevPlan (v1.0 MVP)** bagi developer maupun AI coding assistant (**Antigravity**).

## Ringkasan Proyek
**DevPlan** adalah aplikasi web *personal software development planner* berbahasa Indonesia penuh yang berjalan 100% di sisi klien (*client-first*, tanpa login, tanpa database cloud, tanpa API AI berbayar). DevPlan dirancang untuk mencetak PRD lengkap, diagram Mermaid.js, roadmap teknis, dan rangkaian prompt AI multi-level siap pakai untuk proyek **Web App**, **Mobile App (Android/iOS)**, **REST API**, dan **Custom**.

## Teknologi Inti
- **Frontend:** Vite + React + TypeScript (`strict: true`) + React Router
- **UI & Animasi:** Tailwind CSS + shadcn/ui + Lucide React + Framer Motion
- **Penyimpanan Lokal:** IndexedDB (Dexie.js) + Backup/Restore `.devplan.json`
- **State & Validasi:** Zustand + React Hook Form + Zod
- **Diagram & Markdown:** Mermaid.js (`securityLevel: 'strict'`) + `react-markdown` + `remark-gfm` + `rehype-sanitize`
- **Export:** JSZip (Bundle folder `DEVPLAN/`) + CSS `@media print` (PDF)
- **Hosting Target:** Vercel (Free Tier)

## Indeks Struktur Dokumentasi
```text
DEVPLAN/
├── README.md
├── 00-GOVERNANCE/
│   └── DECISION_LOG.md
├── 01-PRODUCT/
│   ├── PRODUCT_OVERVIEW.md
│   ├── PRD.md
│   └── USER_FLOW.md
├── 02-TECHNICAL/
│   ├── TECH_STACK.md
│   ├── SYSTEM_ARCHITECTURE.md
│   ├── DATABASE_ADVISOR.md
│   ├── DATA_STRUCTURE.md
│   ├── CODING_CONVENTIONS.md
│   └── DEVELOPMENT_BLUEPRINT.md
├── 03-UI-UX/
│   ├── DESIGN_GUIDELINES.md
│   ├── SITEMAP.md
│   └── PAGE_SPECIFICATIONS.md
├── 04-DEVELOPMENT/
│   ├── DEVELOPMENT_ROADMAP.md
│   ├── TASK_BREAKDOWN.md
│   ├── PROGRESS_TRACKER.md
│   └── ANTIGRAVITY_GUIDE.md
├── 05-PROMPTS/
│   ├── PROMPT_SYSTEM_SPEC.md
│   ├── MASTER_PROMPT.md
│   ├── PHASES/ (PHASE_01 s.d. PHASE_06)
│   ├── TASKS/ (TASK_01 s.d. TASK_17)
│   └── VALIDATION/ (VALIDATION_AUDIT.md, DEBUGGING_PROMPT.md)
└── 06-QUALITY/
    ├── ACCEPTANCE_CRITERIA.md
    ├── TESTING_CHECKLIST.md
    └── DEPLOYMENT_GUIDE.md
```

## Cara Memulai di Antigravity
Baca panduan lengkap di `04-DEVELOPMENT/ANTIGRAVITY_GUIDE.md`. Ringkasnya:
1. Lampirkan `05-PROMPTS/MASTER_PROMPT.md` di awal sesi Antigravity.
2. Eksekusi berurutan mulai `PHASE_01` → `TASK_01` hingga `TASK_17`.
3. Validasi setiap selesai task dengan `05-PROMPTS/VALIDATION/VALIDATION_AUDIT.md` dan perbarui `04-DEVELOPMENT/PROGRESS_TRACKER.md`.
