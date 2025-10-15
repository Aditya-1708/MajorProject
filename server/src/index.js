import express from "express";
import dotenv from "dotenv";
import cors from "cors";
import authRoutes from "./auth.js";
import fileRoutes from "./files.js";
import cookieParser from 'cookie-parser';

dotenv.config();

const app = express();

// Enhanced CORS setup
const corsOptions = {
  origin: "http://localhost:5173",
  methods: ["GET", "POST", "PUT", "PATCH", "DELETE", "OPTIONS"],
  allowedHeaders: ["Content-Type", "Authorization", "X-Requested-With"],
  credentials: true,
};

app.use(cors(corsOptions));
app.use(cookieParser());
// Handle preflight requests globally
app.options('*', cors(corsOptions));

// Handle JSON body
app.use(express.json());

// Routes
app.use("/api/auth", authRoutes);
app.use("/api/files", fileRoutes);

const PORT = process.env.PORT || 3000;
app.listen(PORT, () => console.log(`🚀 Server running on port ${PORT}`));
