import { Router, Request, Response } from "express";
import { db } from "../db";
import { members } from "@shared/schema";
import { eq } from "drizzle-orm";

const router = Router();

// ✅ Get all members (from Postgres)
router.get("/", async (_req: Request, res: Response) => {
  try {
    const allMembers = await db.select().from(members);
    res.json(allMembers);
  } catch (error) {
    console.error("Error fetching members:", error);
    res.status(500).json({ message: "Failed to fetch members" });
  }
});

// ✅ Add a new member (used by CSV import & Add Member form)
router.post("/", async (req: Request, res: Response) => {
  try {
    const newMember = await db
      .insert(members)
      .values({
        firstName: req.body.firstName,
        lastName: req.body.lastName,
        email: req.body.email,
        phone: req.body.phone,
        designation: req.body.designation,
        company: req.body.company,
        address: req.body.address,
        status: req.body.status || "active",
        photoUrl: req.body.photoUrl || "",
      })
      .returning();

    res.status(201).json(newMember[0]);
  } catch (error) {
    console.error("Error adding member:", error);
    res.status(500).json({ message: "Failed to add member" });
  }
});

// ✅ Update member
router.put("/:id", async (req: Request, res: Response) => {
  const { id } = req.params;
  try {
    const updated = await db
      .update(members)
      .set({
        firstName: req.body.firstName,
        lastName: req.body.lastName,
        email: req.body.email,
        phone: req.body.phone,
        designation: req.body.designation,
        company: req.body.company,
        address: req.body.address,
        status: req.body.status,
        photoUrl: req.body.photoUrl,
      })
      .where(eq(members.id, id))
      .returning();

    if (!updated.length) {
      return res.status(404).json({ message: "Member not found" });
    }

    res.json(updated[0]);
  } catch (error) {
    console.error("Error updating member:", error);
    res.status(500).json({ message: "Failed to update member" });
  }
});

// ✅ Delete member
router.delete("/:id", async (req: Request, res: Response) => {
  const { id } = req.params;
  try {
    await db.delete(members).where(eq(members.id, id));
    res.json({ message: "Member deleted" });
  } catch (error) {
    console.error("Error deleting member:", error);
    res.status(500).json({ message: "Failed to delete member" });
  }
});

export default router;
