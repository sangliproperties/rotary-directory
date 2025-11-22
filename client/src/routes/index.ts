import { Express } from "express";
import membersRouter from "./members"; // 👈 import the members route

export async function registerRoutes(app: Express) {
  // ✅ Register your new API route
  app.use("/api/members", membersRouter);

  // You can register other routes below if needed
  // e.g. app.use("/api/users", usersRouter);

  return app;
}
