import express from "express";
import { chatGemini, recommendProduct } from "../controllers/aiController.js";

const aiRouter = express.Router();

aiRouter.post("/chat", chatGemini);
aiRouter.post("/recommend", recommendProduct);

export default aiRouter;
