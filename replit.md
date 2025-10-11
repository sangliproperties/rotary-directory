# Rotary Club Midtown - Digital Directory System

## Overview
A professional Digital Directory System for Rotary Club Midtown that collects, manages, and generates structured member information in printable PDF format with CSV export capability. Built with modern full-stack JavaScript technologies.

## Project Status
✅ **COMPLETE** - All core features implemented and tested (as of October 11, 2025)

## Key Features
- **Member Management**: Full CRUD operations for member data (name, designation, company, contact info, photo, status)
- **Authentication**: Secure admin access via Replit Auth (supports Google, GitHub, email/password login)
- **Dashboard**: Real-time statistics and member overview
- **Photo Uploads**: Object storage integration for member photos with presigned URL uploads
- **PDF Export**: Generate professional directory PDF with Rotary branding
- **CSV Export**: Export member data as CSV for external use
- **Responsive UI**: Professional design with Rotary International branding

## Tech Stack
- **Frontend**: React 18, Wouter (routing), TanStack Query v5, Shadcn UI, Tailwind CSS
- **Backend**: Express.js, Drizzle ORM, PostgreSQL (Neon)
- **Authentication**: Replit Auth (OIDC) with database session storage
- **Storage**: Replit Object Storage for member photos
- **Export**: jsPDF + jspdf-autotable for PDF, json2csv for CSV

## Database Schema

### Members Table
```typescript
id: varchar (UUID, PK)
firstName: varchar (required)
lastName: varchar (required)
designation: varchar (optional)
company: varchar (optional)
email: varchar (optional)
phone: varchar (optional)
address: varchar (optional)
photoUrl: varchar (optional)
status: varchar (enum: active/inactive/pending)
createdAt: timestamp
updatedAt: timestamp
```

### Users Table (Auth)
```typescript
id: varchar (PK)
email: varchar (required)
firstName: varchar
lastName: varchar
profileImageUrl: varchar
createdAt: timestamp
updatedAt: timestamp
```

### Sessions Table (Auth)
```typescript
sid: varchar (PK)
sess: jsonb
expire: timestamp
```

## API Endpoints

### Authentication
- `GET /api/login` - Initiate Replit Auth login
- `GET /api/logout` - Logout and clear session
- `GET /api/auth/user` - Get current authenticated user (protected)

### Members
- `GET /api/members` - Get all members (protected)
- `POST /api/members` - Create new member (protected)
- `PUT /api/members/:id` - Update member (protected)
- `DELETE /api/members/:id` - Delete member (protected)

### Exports
- `GET /api/members/export/pdf` - Generate and download PDF directory (protected)
- `GET /api/members/export/csv` - Export members as CSV (protected)

### Object Storage
- `POST /api/objects/upload` - Get presigned upload URL (protected)
- `POST /api/members/photo` - Update photo ACL to public (protected)

## Design Guidelines
- **Primary Color**: Rotary Blue (HSL: 5 49% 51%)
- **Secondary Color**: Rotary Gold (HSL: 43 96% 56%)
- **Style**: Professional, utility-focused admin platform
- **Inspiration**: Linear/Notion clean dashboard aesthetics
- **Typography**: Inter (body), JetBrains Mono (monospace)
- **Components**: Shadcn UI with custom Rotary branding

## File Structure

### Frontend (`client/src/`)
- `App.tsx` - Main app component with routing and auth wrapper
- `pages/landing.tsx` - Public landing page
- `pages/dashboard.tsx` - Admin dashboard with stats
- `pages/members.tsx` - Member management page
- `pages/export.tsx` - PDF/CSV export page
- `components/app-sidebar.tsx` - Main navigation sidebar
- `components/member-form.tsx` - Add/Edit member form
- `components/object-uploader.tsx` - Photo upload component
- `hooks/useAuth.ts` - Authentication hook

### Backend (`server/`)
- `routes.ts` - All API endpoints
- `replitAuth.ts` - Replit Auth configuration
- `storage.ts` - Database storage interface (PostgreSQL via Drizzle)
- `db/index.ts` - Database connection and client

### Shared (`shared/`)
- `schema.ts` - Database schema and Zod validation schemas

## Running the Project
1. The workflow "Start application" runs `npm run dev`
2. Starts Express server on port 5000
3. Vite dev server serves frontend on same port
4. Auto-restarts on file changes

## Environment Variables
All managed by Replit:
- `DATABASE_URL` - PostgreSQL connection string
- `SESSION_SECRET` - Session encryption key
- `ISSUER_URL` - Replit Auth OIDC issuer
- `DEFAULT_OBJECT_STORAGE_BUCKET_ID` - Object storage bucket
- `PUBLIC_OBJECT_SEARCH_PATHS` - Public object paths
- `PRIVATE_OBJECT_DIR` - Private object directory

## Testing Status
✅ End-to-end tests passed (October 11, 2025):
- Landing page and authentication flow
- Dashboard statistics display
- Member CRUD operations
- Form validation and submission
- Navigation and routing
- Logout functionality

## Known Issues & Future Enhancements
1. **PDF Validation**: Add automated validation for PDF payload integrity
2. **Photo Upload UX**: Enhance error handling with toast notifications and retry guidance
3. **Session Monitoring**: Monitor auth session persistence under production load

## Recent Changes (October 11, 2025)
1. Fixed QueryClientProvider wrapping issue in App.tsx
2. Resolved Uppy CSS imports by using CDN link in index.html
3. Restructured App.tsx to ensure all components using React Query are properly wrapped
4. Successfully completed e2e testing of all core user journeys
5. Fixed object storage authentication issue - now uses Replit sidecar endpoint for presigned URLs
6. **Completely redesigned business card style PDF export with 2 cards per row**:
   - Elegant cover page with Rotary wheel icon and branding
   - **2 business cards side-by-side per row** for professional appearance:
     - Photo on left (38mm) with **true rounded corners** (PDF clipping path)
     - Name and profession below photo (centered, uppercase brown text)
     - **Recognizable icon graphics** on right for contacts:
       - Phone: Handset shape with speaker/mic
       - Email: Envelope with flap
       - Website: Globe with meridians
       - Location: Pin with circle and triangle point
     - Beige/cream background (RGB 245, 242, 235)
     - Brown/gold text for professional aesthetic
   - **Complete contact information** - all multi-line text renders fully (no truncation)
   - **Dynamic card heights** adjust for email, company, and address wrapping
   - **Optimized dimensions for 2-column layout**:
     - Card width: 87mm per card
     - Horizontal spacing: 8mm between cards
     - Vertical spacing: 10mm between rows
     - Text width: 15mm (properly calculated)
   - **Only active members printed** (inactive members excluded)
   - **No section headers** (clean, minimal layout)
   - **Accurate active member count** on cover page
   - **Async photo loading** ensures images appear in PDF
   - Page numbers and professional headers/footers
7. Updated CSV export labels: "Profession/Designation" and "Company Address"
8. **PDF Layout Changes** (October 11, 2025):
   - Initially implemented 2 cards per row
   - Temporarily reverted to single card per page based on user feedback
   - **Final decision: 2 cards per row** (user confirmed: "we just want to show 2 cards in a row")
9. Architect review: PASS verdict - production ready with 2 cards per row layout

## User Preferences
- Professional, clean design prioritized over flashy aesthetics
- Rotary International brand compliance required
- Focus on utility and functionality for admin users
- Database persistence preferred over in-memory storage
- Replit Auth integration for simplified authentication

## Architecture Decisions
- **Storage**: PostgreSQL database with Drizzle ORM (not in-memory)
- **Auth**: Replit Auth with database session store (not MemoryStore)
- **File Uploads**: Object storage with presigned URLs
- **PDF Generation**: Server-side with jsPDF for consistent output
- **Routing**: Wouter for lightweight client-side routing
- **State Management**: TanStack Query for server state

## Maintenance Notes
- CSS imports for Uppy must be via CDN (in index.html), not @import in CSS
- QueryClientProvider must wrap all components using TanStack Query hooks
- All member data changes invalidate React Query cache automatically
- Photo uploads require two-step process: upload → set ACL to public
