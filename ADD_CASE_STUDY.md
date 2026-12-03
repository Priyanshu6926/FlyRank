# How to Add the Next Case Study (15-Minute Repeatable Workflow)

## Where It Goes
1. **Live Portfolio Sitemap:** Inside the **Selected Work / Case Studies** section (`src/components/work/CaseStudies.tsx` or your portfolio data file `src/data/cases.ts`), placed directly below the Hero and above Short About so recruiters scan newest proof first.
2. **Maximum Cap:** Keep at most **3–4 active case studies** visible. When adding a new build, archive the weakest older entry so the page stays fast to scan.

## Exact Steps to Add One
1. **Interview in Claude Project:** Open the existing **`8-Week AI Portfolio Build`** Claude Project (which already stores my Proof Statement, Voice Card, and `CLAUDE.md` rules) and run:
   > *"Interview me one question at a time about [Project Name] until you have all three beats in my Voice Card style: (1) The Problem, (2) What I Did & Decided, and (3) What Came of It."*
2. **Edit & Cut Fluff:** Read the draft out loud and strip any generic filler—every claim must name a specific decision, constraint, or metric.
3. **Add to Portfolio & Push:**
   - Add the new entry to `src/data/cases.ts` (including a 30-second GIF/Loom preview or repo link).
   - Run `npm test` / build check locally to verify zero broken links or layout shifts.
   - Commit and push (`git commit -m "docs(portfolio): add [project-name] case study"`).
