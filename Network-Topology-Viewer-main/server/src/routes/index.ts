import { Router, Request, Response } from "express";
import deviceRoutes from "./deviceRoutes";
import connectionRoutes from "./connectionRoutes";
import { pool } from "../db";

const router = Router();

router.get("/health", async (_req: Request, res: Response) => {
    try {
        await pool.query("SELECT 1");
        res.status(200).json({ status: "ok" });
    } catch {
        res.status(503).json({ status: "error", message: "Database unavailable" });
    }
});

router.use("/devices", deviceRoutes);
router.use("/connections", connectionRoutes);

export default router;
