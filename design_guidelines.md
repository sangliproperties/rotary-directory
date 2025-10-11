# Design Guidelines: Rotary Club Midtown Digital Directory System

## Design Approach

**Selected Approach:** Design System + Professional Reference  
**Justification:** This is a utility-focused, information-dense administrative platform requiring efficiency, clarity, and professional presentation. Drawing from Linear's clean dashboard aesthetics, Notion's organized data presentation, and Rotary International's brand values of professionalism and trust.

**Key Design Principles:**
- Professional elegance over visual flair
- Information hierarchy and scanability
- Efficient workflows with minimal cognitive load
- Trust-building through consistent, polished UI

---

## Core Design Elements

### A. Color Palette

**Light Mode:**
- Primary Brand: 5 49% 51% (Rotary Blue - deep, professional blue)
- Primary Hover: 5 49% 45%
- Background: 0 0% 98%
- Surface: 0 0% 100%
- Border: 220 13% 91%
- Text Primary: 222 47% 11%
- Text Secondary: 215 16% 47%
- Success: 142 71% 45%
- Destructive: 0 84% 60%

**Dark Mode:**
- Primary Brand: 5 49% 55%
- Primary Hover: 5 49% 60%
- Background: 222 47% 11%
- Surface: 217 33% 17%
- Border: 217 33% 25%
- Text Primary: 210 40% 98%
- Text Secondary: 215 20% 65%

**Rotary Gold Accent (use sparingly):** 43 96% 56% - for badges, awards, special designations

### B. Typography

**Font Stack:**
- Primary: 'Inter', system-ui, sans-serif (via Google Fonts)
- Headings: 'Inter', weight 600-700
- Body: 'Inter', weight 400-500
- Monospace: 'JetBrains Mono' (for member IDs, data fields)

**Type Scale:**
- Hero/Page Title: text-4xl md:text-5xl, font-semibold
- Section Heading: text-2xl md:text-3xl, font-semibold
- Card Title: text-lg font-semibold
- Body: text-base
- Caption/Meta: text-sm text-secondary
- Table Headers: text-sm font-medium uppercase tracking-wide

### C. Layout System

**Spacing Primitives:** Tailwind units of 2, 4, 6, 8, 12, 16
- Component internal padding: p-4 to p-6
- Card spacing: p-6
- Section gaps: space-y-6 to space-y-8
- Page margins: px-4 md:px-6 lg:px-8
- Container max-width: max-w-7xl

**Grid Structure:**
- Dashboard: 12-column grid with sidebar (col-span-2 + col-span-10)
- Member Cards: grid-cols-1 md:grid-cols-2 lg:grid-cols-3
- Form Layouts: Two-column forms on desktop (grid-cols-1 md:grid-cols-2)

### D. Component Library

**Navigation:**
- Top navbar: Fixed header with Rotary logo, admin name, logout
- Sidebar navigation: Icon + label format, active state with primary color background
- Breadcrumbs for nested pages

**Forms:**
- Input fields: Rounded-lg borders, focus ring in primary color, clear labels above inputs
- Photo upload: Drag-and-drop zone with preview, max 2MB validation message
- Required field indicators: Red asterisk, inline validation messages
- Submit buttons: Primary color, prominent placement, loading states

**Data Display:**
- Member cards: White/surface background, rounded-xl, shadow-sm, hover:shadow-md transition
- Card structure: Photo (top or left), name (bold), designation, company, contact icons
- Tables: Striped rows, sticky headers, sortable columns, row hover states
- Pagination: Bottom center, showing "X-Y of Z members"

**Admin Dashboard:**
- Stats cards: Grid of 3-4 metric cards (total members, active, pending updates, last sync)
- Search bar: Prominent top placement with filter dropdown
- Action buttons: Floating action button for "Add Member", export button top-right
- Empty states: Centered illustration with clear CTA

**Modals & Overlays:**
- Edit member modal: Full-screen on mobile, centered card on desktop
- Confirmation dialogs: Small centered modal with destructive action warnings
- PDF preview: Full-screen overlay with download button

### E. PDF Directory Layout

**Template Structure:**
- Cover page: Rotary logo, club name, year, total members
- Member pages: 2-column layout, professional headshot placeholder if no photo
- Member entry: Photo (left), details (right) - name, designation, company, contact, address
- Footer: Page numbers, "Generated on [date]", Rotary Club Midtown branding
- Section dividers: Alphabetical tabs with bold letters

---

## Images

**Hero Section:** No traditional hero - dashboard interface serves as immediate landing for admins

**Member Photos:**
- Circular avatars for cards: w-20 h-20 rounded-full
- Larger square photos for profile view: w-32 h-32 rounded-lg
- PDF layout: Professional headshot format, 150x150px minimum

**Illustrations:**
- Empty state: Use Streamline or Undraw illustration of directory/community
- Loading state: Simple spinner with Rotary blue color

**Rotary Branding:**
- Official Rotary International logo in navbar (left aligned)
- Rotary gear icon for favicon
- Use official brand colors and maintain professional aesthetic throughout

---

## Unique Elements

**Member Status Badges:** Pill-shaped badges with soft colors
- Active: Green background with white text
- Pending Update: Amber background
- New Member: Blue background with "NEW" label

**Quick Actions Menu:** Floating button bottom-right on member list with:
- Add New Member
- Import CSV
- Generate PDF
- Export Data

**Data Freshness Indicator:** Small timestamp "Last updated: X minutes ago" in admin header

**Print-Optimized PDF Output:** Clean, high-contrast design with proper margins, page breaks between sections, professional typography