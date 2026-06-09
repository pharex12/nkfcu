# NKFCU — Design Direction

Premium US federal credit union digital banking platform. Trust, stability, federal professionalism. Chase / Capital One / Discover tier. Not flashy.

## Brand
- Name: Northern Kentucky Federal Credit Union (NKFCU)
- Logo: shield + upward arrow mark (navy/royal blue). `/logo-mark-transparent.png`
- Tagline: "Banking built on trust."

## Color — Light Mode
- Background: #F6F8FB (soft cool gray-white)
- Card / surface: #FFFFFF
- Primary navy: #0A2540 (deep federal navy)
- Primary blue (accent/brand): #1664D8 (royal blue) → hover #0F4FB0
- Sky tint: #E8F0FE
- Text: #0B1220 / muted #5B6B82
- Border: #E3E8EF
- Success: #15803D, Warning: #B45309, Danger: #DC2626

## Color — Dark Mode
- Background: #070C18 (near-black navy)
- Elevated surface: #0E1626 / card #111C30
- Primary blue: #3B82F6 / hover #60A5FA
- Text: #EAF0F8 / muted #93A4BD
- Border: #1C2942
- Glass panels: rgba(255,255,255,0.04) + backdrop blur

## Typography
- Display/Headings: "Plus Jakarta Sans" (700/600) — modern, trustworthy fintech feel
- Body/UI: "Inter" fallback... NO — use "Plus Jakarta Sans" for display + "Public Sans" for body (US gov fintech vibe). Numbers/balances: tabular-nums.
- Generous line-height (1.6 body), tight headings.

## Layout
- Marketing: full-width sections, generous spacing, soft section dividers.
- App shell: fixed left sidebar (260px), sticky topbar, content max-w with comfortable padding.
- Cards: radius 16px, soft layered shadow (light), subtle border + glass (dark).

## Motion
- Page load: staggered fade-up reveals (Motion / framer-motion patterns via CSS + small JS).
- Hover: lift + shadow on cards, smooth 200ms.
- Theme toggle: smooth color transition.
- Number count-up on balance cards.

## Components
- Balance cards, spending donut + bar charts (recharts), transaction table with status pills, quick-action grid, notifications drawer, profile dropdown, gradient virtual debit/credit card.

## Trust signals
- "FDIC/NCUA insured", "256-bit encryption", "Routing #", lock icons, security badges in footer + auth pages.
