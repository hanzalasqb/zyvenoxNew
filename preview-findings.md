# Preview verification notes

Date: 2026-08-19

The current source at `client/src/pages/PublicPages.tsx` renders `GlobalEstimateCard` from `ContactPage`, but the live preview URL continues to serve the older `EstimateCard` markup (`Planning instrument`, interactive capability/scope selects, and sliders). The preview remains stale relative to the working tree after a dev-server restart and cache-busting navigation. This must be resolved before the final checkpoint. The local source TypeScript check and Vitest suite pass, so the mismatch is isolated to preview synchronization/build serving rather than a compile error.

## Direct client workspace update — 2026-08-19

The refreshed desktop and mobile previews render the simplified contact page without the public estimator or project-brief submission form. The page now directs visitors to the secure client portal for chat, uploads, and progress updates. The `/portal` login view is responsive at desktop and narrow mobile widths, and its copy describes direct chat, project-file uploads, and real-time milestones without referring to the estimator. The public home navigator now presents a client-portal continuation action instead of estimator prefill.

Authenticated portal behavior is covered by `server/client.portal.test.ts`: a client with no submitted brief receives a default workspace thread, can send a client question, and the same activity is returned by the admin brief feed.
