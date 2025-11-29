# WinMix Sports Prediction Platform - Design Guidelines

## Design Approach

**Selected Framework:** Material Design System (Material UI v5)
**Rationale:** Data-heavy sports prediction platform requiring robust component library, clear information hierarchy, and real-time update patterns. Material Design excels at data visualization, tables, and dashboard layouts.

**Design Principles:**
- Information density with breathing room
- Clear visual hierarchy for real-time data
- Fast pattern recognition for odds and predictions
- Confident, data-driven aesthetic
- Minimal animation to reduce distraction

---

## Typography System

**Font Family:** 
- Primary: 'Inter' (Google Fonts) - Clean, excellent readability for data
- Monospace: 'Roboto Mono' for odds, scores, statistics

**Hierarchy:**
- Hero/Page Titles: 2.5rem (40px), font-weight 700
- Section Headers: 1.75rem (28px), font-weight 600
- Card Titles: 1.25rem (20px), font-weight 600
- Body Text: 1rem (16px), font-weight 400
- Data/Stats: 0.875rem (14px), font-weight 500
- Labels/Meta: 0.75rem (12px), font-weight 400
- Odds/Numbers: Roboto Mono, 0.875-1.25rem, font-weight 500-700

**Line Heights:**
- Headlines: 1.2
- Body: 1.6
- Data tables: 1.4

---

## Layout System

**Spacing Scale (Tailwind units):** 2, 4, 6, 8, 12, 16, 24
- Micro spacing (icons, badges): 2
- Component padding: 4, 6
- Section gaps: 8, 12
- Major sections: 16, 24

**Grid Structure:**
- Desktop: 12-column grid, max-w-7xl container
- Dashboard cards: 3-4 column layouts on desktop (grid-cols-3 lg:grid-cols-4)
- Data tables: Full-width with responsive scroll
- Sidebar navigation: Fixed 240px width

**Responsive Breakpoints:**
- Mobile: Single column, stacked cards
- Tablet (md:): 2-column grids, collapsible sidebar
- Desktop (lg:): Full multi-column layouts, persistent sidebar

---

## Component Library

### Navigation
**Top App Bar:**
- Fixed position, height: 64px
- Logo left, user menu/notifications right
- Search bar center (for teams/matches)
- Elevated shadow (depth 1)

**Side Navigation (Dashboard):**
- Fixed width: 240px on desktop
- Collapsible drawer on mobile
- Icon + label pattern
- Active state: subtle left border (4px) + background highlight
- Categories: Dashboard, Predictions, History, Analytics, Admin (role-based)

### Core UI Elements

**Cards (Primary Container):**
- Padding: p-6
- Rounded corners: rounded-lg
- Elevation: Subtle shadow (Material elevation 1-2)
- Hover state: Slight elevation increase
- Three variants: Match cards, stat cards, prediction cards

**Data Tables:**
- Striped rows for readability
- Sticky headers on scroll
- Cell padding: px-4 py-3
- Compact mode for dense data
- Sortable columns with clear indicators

**Match/Game Cards:**
- Team logos: 48px x 48px
- Score display: Large, bold (2rem)
- Odds: Monospace, medium size (1.125rem)
- Status badges: Live (pulsing), Upcoming, Completed
- CTAs: "Place Prediction" button, prominent

**Stat Displays:**
- Large numbers: 2.5rem+, bold
- Supporting labels: 0.75rem, muted
- Progress indicators for win rates
- Sparkline charts for trends (no color mentioned)

**Forms (Prediction Interface):**
- Input groups with clear labels
- Stepper pattern for multi-step predictions
- Odds selectors: Button group pattern
- Amount inputs: Large, centered, monetary format
- Confirmation screens before submit

**Buttons:**
- Primary: Filled, height 40px (h-10), px-6, rounded-md, font-weight 500
- Secondary: Outlined, same dimensions
- Text: Minimal padding (px-4)
- Icon buttons: Square 40px (w-10 h-10)
- Disabled state: Reduced opacity (0.5)

**Badges & Chips:**
- Height: 24px, px-3, rounded-full
- Usage: Status (Live, Pending, Won, Lost), sport categories
- Small text: 0.75rem, font-weight 500

**Modal Dialogs:**
- Max-width: max-w-2xl
- Padding: p-6
- Header with close button
- Actions: Right-aligned, primary + cancel pattern

### Data Visualization

**Charts (Chart.js/Recharts):**
- Line charts: Prediction trends over time
- Bar charts: Win/loss comparisons
- Pie/Donut: Category breakdown
- Minimal grid lines, clean axes
- Tooltips: Shadowed cards with detailed info

**Real-time Indicators:**
- Live pulse animation (subtle, 2s cycle)
- Update timestamps: Relative time ("2m ago")
- Loading skeletons: Match card content structure
- Refresh indicators: Small circular progress top-right

---

## Page-Specific Layouts

### Dashboard (Main)
- Grid layout: 3-4 stat cards top (grid-cols-4)
- Featured matches: 2-column cards below
- Recent predictions sidebar (right 1/4 width on desktop)
- Quick actions floating action button

### Prediction Interface
- Two-column split: Match details (left 60%), Prediction form (right 40%)
- Sticky prediction form on scroll
- Historical data accordion below match details
- Expert insights panel (collapsible)

### History/Analytics
- Filters sidebar (left, 200px)
- Main content: Tabbed interface (All, Won, Lost, Pending)
- Data table primary view
- Chart visualizations in expandable sections
- Export functionality top-right

### Admin Panel
- Deep sidebar navigation (2 levels)
- Data tables with inline actions
- Bulk operations toolbar
- Stats dashboard at top (4-5 metric cards)

---

## Images

**Hero Section (Landing/Marketing - if needed):**
- Full-width hero: Sports action photography (1920x600px)
- Subtle overlay gradient for text readability
- CTA buttons with backdrop blur (blur-md bg-white/10)
- NO hero image for logged-in dashboard

**Logo Usage:**
- App logo: 120px width in header
- Team logos: 48px (cards), 32px (tables), 64px (detail pages)
- Sport category icons: 24px

**Background Patterns:**
- Subtle dot/grid pattern on empty states
- NO decorative images in data-dense areas

---

## Interaction Patterns

**No complex animations** - performance critical for real-time data
- Transitions: 150ms ease for state changes only
- Loading states: Skeleton screens, no spinners except initial load
- Page transitions: Instant, no animation

**Focus Management:**
- Clear focus rings (2px offset)
- Keyboard navigation fully supported
- Skip links for screen readers

---

## Accessibility

- ARIA labels on all interactive elements
- Form inputs: Associated labels, error states with icons + text
- Tables: Proper thead/tbody structure, scope attributes
- Minimum touch target: 44px x 44px
- Color is never the only indicator (icons + text for status)

---

**Key Design Philosophy:** Clean, data-forward interface where information hierarchy is paramount. Every element serves a purpose. Users should instantly understand odds, predictions, and results without cognitive load. Think Bloomberg Terminal meets DraftKings - sophisticated but approachable.