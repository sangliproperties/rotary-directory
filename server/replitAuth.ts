// server/replitAuth.ts
import dotenv from "dotenv";
dotenv.config();
import type { Express, RequestHandler } from "express";
import session from "express-session";
import connectPg from "connect-pg-simple";

// Bypass auth completely in local development
export function setupAuth(app: Express) {
  console.log("⚙️ Running in LOCAL MODE — Authentication is DISABLED");

  const sessionTtl = 7 * 24 * 60 * 60 * 1000; // 1 week
  const pgStore = connectPg(session);
  const sessionStore = new pgStore({
    conString: process.env.DATABASE_URL,
    createTableIfMissing: process.env.NODE_ENV === "development" ? true : false,
    ttl: sessionTtl,
    tableName: "sessions",
  });

  app.use(
    session({
      secret: process.env.SESSION_SECRET || "dev-secret",
      store: sessionStore,
      resave: false,
      saveUninitialized: false,
      cookie: {
        httpOnly: true,
        secure: false, // must be false for localhost
        maxAge: sessionTtl,
      },
    })
  );

  // Automatically assign a fake session user for all requests
  app.use((req, _res, next) => {
    req.session.user = {
      email: "localadmin@example.com",
      name: "Local Admin",
    };
    next();
  });

  console.log("✅ Local authentication bypass active. All routes are open.");
}

// Always allow requests
export const isAuthenticated: RequestHandler = async (_req, _res, next) => {
  next();
};
