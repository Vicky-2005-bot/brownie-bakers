# Project rules

- Never invent business facts, prices or reviews. Unknown → leave empty / "Price on request" / hidden.
- Colours: 60·30·10 (cream / espresso / gold). Gold is for buttons only, with espresso text, never as text on cream.
- All money is integer paise on the server; totals are computed server-side only.
- Any new state-changing API route must go through zod validation and stay behind `csrfGuard` (and `requireAdmin` for admin).
- Run `npm test` and `npm run build` before committing. Check 375px width for horizontal overflow.
- Secrets only in env vars (`.env` is git-ignored). Never commit `data/`.
