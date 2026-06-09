# NKFCU Banking Platform — Build Tracker

## Decisions
- Real auth (Better Auth: email/password + Google if creds), sessions persist, Remember Me
- Theme: system default, light + dark toggle
- Colors: navy + royal blue + white
- Generated logo mark at /logo-mark-transparent.png
- 11 pages
- recharts for charts, date-fns

## Backend — DONE
- [x] auth.ts (google optional)
- [x] auth-schema generated + pushed
- [x] schema: accounts, cards, transactions, notifications
- [x] middleware/auth.ts
- [x] lib/seed.ts (auto-seeds demo data per user)
- [x] api/index.ts routes: bootstrap, me, accounts, summary, transactions, transfer, pay-bill, cards CRUD, notifications

## Frontend — TODO
- [ ] styles.css — design tokens light/dark, fonts
- [ ] lib/auth.ts client + captureToken + api.ts bearer
- [ ] theme provider + hook
- [ ] formatting utils (currency, date)
- [ ] components: app-shell (sidebar+topbar), logo, theme-toggle, balance card, virtual card, tx table, charts, notifications drawer, profile dropdown
- [ ] protected-route
- [ ] pages: landing, login, signup, forgot-password, dashboard, transactions, accounts, settings, security, transfer, cards
- [ ] app.tsx routes
- [ ] motion/animations

## Verify
- [ ] bun run build passes
- [ ] dev server + screenshot check
- [ ] deliver
