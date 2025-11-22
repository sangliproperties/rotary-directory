RotaryDirectoryGen — Local Setup (Postgres)
=============================================

1. Copy `.env.example` to `.env` and update DATABASE_URL with your Postgres credentials.
   Example:
     DATABASE_URL=postgres://postgres:password@127.0.0.1:5432/rotarydb

2. Install dependencies:
     npm install

3. Create the database (if not already):
   - linux / macOS with createdb: `createdb rotarydb`
   - or use pgAdmin / psql to create the database.

4. Run Drizzle migrations to create tables:
     npm run db:push

5. Start the dev server (this runs the backend + vite in dev mode):
     npm run dev

6. Open the frontend at http://localhost:5173 (or check console for vite URL).
