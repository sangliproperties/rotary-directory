// server/types/express-session.d.ts
import "express-session";

declare module "express-session" {
  interface SessionData {
    user?: {
      email: string;
      // add other fields you may set on req.session.user
    };
  }
}
