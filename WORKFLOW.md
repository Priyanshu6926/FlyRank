# FlyRank Settings Form: Vague vs. Spec-Driven Workflow

To compare ad-hoc prompting against a spec-driven explore-plan-code-verify loop, I built FlyRank's `/settings` feature twice from the same `main` baseline:

- **`round-1-vague`**: Single-sentence prompt with no file references, constraints, or verification steps.
- **`round-2-precise`**: Detailed specification referencing `CLAUDE.md` and `package.json`, requiring `zod` + `react-hook-form`, explicit edge cases, accessibility behavior, and a test/lint/build verification loop.

Diffing the two branches (`git diff --stat round-1-vague..round-2-precise`) shows 14 files changed (`1217 insertions(+), 1384 deletions(-)`), with stark differences in architecture, correctness, accessibility, and review effort.

## Correctness & Edge Cases

Round 1 hand-rolled 237 lines of validation in `src/lib/settings-validation.ts` (`validateField`, `validateSettingsForm`, custom `EMAIL_REGEX`/`DOMAIN_REGEX`) and 696 lines in `src/components/SettingsForm.tsx` juggling five `useState` hooks (`values`, `errors`, `touched`, `isSubmitting`, `status`). Round 2 replaced that boilerplate with `zod` + `react-hook-form` (`zodResolver`) in `src/lib/settings-schema.ts` (204 lines) and `src/components/WorkspaceSettingsForm.tsx` (483 lines), deriving `WorkspaceSettings` via `z.infer` and expressing cross-field rules declaratively in `superRefine`.

Inspecting the diff caught three concrete AI mistakes:

1. **Domain normalization bug (Round 1)**: `normalizeDomain` in `src/lib/settings-validation.ts` used `withoutProtocol.split("/")[0]` and stripped `www.`. Any URL with a query or hash before a slash (e.g., `example.com?ref=1`) failed `DOMAIN_REGEX`, while `www.` subdomains were silently altered. Round 2's `normalizeDomain` strips `[/?#].*$` and trailing dots without mutating `www.`, and `isValidPublicDomain` explicitly rejects `localhost` and IPv4 addresses.
2. **Competitor parsing mismatch (Round 1)**: `parseCompetitorDomains` split only on commas (breaking newline-separated pastes) and rejected duplicate entries instead of deduplicating. Round 2 splits on `/[,\n]+/` and deduplicates via `Set` before checking the 5-domain limit and primary-domain collision.
3. **Unrequested branch creation (Round 2)**: Despite a precise prompt, the Round 2 agent checked out `settings-round2-spec` instead of staying on `round-2-precise`, requiring a fast-forward merge and branch cleanup during review.

## Accessibility

Round 1 placed `role="alert"` on both the top error banner and every inline error `<p>`, causing screen readers to fire competing alerts, and never moved focus on invalid submit. Round 2 uses a single `role="alert"` error summary, calls `setFocus(firstInvalidField)` via `FIELD_ORDER`, combines helper and error IDs in `aria-describedby` (`getDescribedBy`), and announces saves with `role="status"` and `aria-live="polite"`.

## Review Effort & Takeaway

Round 1 felt faster to start, but reviewing 696 lines of bespoke form plumbing uncovered subtle regex, deduplication, and focus bugs. Round 2 took longer upfront to specify and plan, yet produced a smaller, idiomatic diff (`483` vs. `696` lines in the form component) verified by `npm test`, `npm run lint`, and `npm run build`—making it faster end-to-end.
