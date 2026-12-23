import "dotenv/config";
import express from "express";
import cors from "cors";
import studentsRoutes from "./src/routes/studentRoutes.js";
import { logger } from "./src/middleware/logger.js";
import { notFound } from "./src/middleware/notFound.js";
import { errorHandler } from "./src/middleware/errorHandler.js";
import { initDb } from "./src/config/initDb.js";
import cookieParser from "cookie-parser";
import authRoutes from "./src/routes/authRoutes.js";
import { protect } from "./src/middleware/authMiddleware.js";
import { findById } from "./src/models/userModel.js";
import passesRoutes from "./src/routes/passRoutes.js";
import adminRoutes from "./src/routes/adminRoutes.js";

const app = express();
const PORT = Number(process.env.PORT) || 8001;

app.use(cors({ origin: process.env.CLIENT_URL, credentials: true }));
app.use(express.json({ limit: "20mb" }));
app.use(cookieParser());
app.use(logger);

app.get("/", (req, res) => {
  res.send("Backend says hello to you!");
});

app.get("/api/health", (req, res) => {
  res.json({
    status: "ok",
    message: "Server is healthy",
  });
});

app.get("/api/about", (req, res) => {
  res.json({
    project: "class",
    version: "v1.2.1",
  });
});

app.use("/api/students",protect, studentsRoutes);
app.use("/api/auth", authRoutes);
app.use("/api/admin", adminRoutes);
app.use("/api/passes", protect, passesRoutes);
app.get("/api/dashboard", protect, async (req, res) => {
  const user = await findById(req.userId);
  if (!user) {
    return res.status(401).json({ message: "User no longer exists" });
  }
  res.json({ name: user.name, role: user.role, createdAt: user.created_at });
});

app.use(notFound);
app.use(errorHandler);

// app.listen(PORT, () => {
//   console.log(`Server is runnin on ${PORT}`);
// });
async function start() {
  try{
    await initDb();
    app.listen(PORT, ()=>{
      console.log(`Server started at ${PORT}`)
    });
  }catch(error){
    console.error("Could not start the server:", error);
    process.exit(1);
  }
}
start()
