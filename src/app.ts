import express from "express";
import cors from "cors";
import dotenv from "dotenv";
import healthRoute from "./routes/health.route.js";

dotenv.config();

const app = express();

app.use("/api", healthRoute);
app.use(cors());
app.use(express.json());

export default app;
