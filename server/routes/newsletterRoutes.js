import express from "express";
import Newsletter from "../models/Newsletter.js";

const router = express.Router();

// POST /api/newsletter/subscribe
router.post("/subscribe", async (req, res) => {
  try {
    const { email, consent } = req.body;

    if (!email || !consent) {
      return res.status(400).json({
        success: false,
        message: "Email és hozzájárulás szükséges.",
      });
    }

    // ha már van, ne dobjunk hibát – legyen idempotens
    const existing = await Newsletter.findOne({ email: email.toLowerCase() });
    if (existing) {
      if (!existing.consent && consent) {
        existing.consent = true;
        await existing.save();
      }
      return res.json({ success: true, message: "Már feliratkozva." });
    }

    await Newsletter.create({ email, consent: true });
    return res.json({ success: true, message: "Sikeres feliratkozás!" });
  } catch (err) {
    console.error("Newsletter subscribe error:", err);
    return res.status(500).json({ success: false, message: "Szerver hiba." });
  }
});

export default router;
