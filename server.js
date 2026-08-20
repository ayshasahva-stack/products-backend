import express from "express";
import dotenv from "dotenv";
import connectDb from "./config/db.js";
import authRoutes from "./routes/authRoutes.js";
import userRoutes from './routes/userRoutes.js'
import authMiddleware from "./middleware/authMiddleware.js";
import productRoutes from './routes/productRoutes.js'
 
import cors from "cors";

import path from "path";
import { fileURLToPath } from "url";



const app = express();
dotenv.config();

const __filename = fileURLToPath(import.meta.url);
const __dirname = path.dirname(__filename);
app.use('/uploads', express.static(path.join(__dirname, "uploads")))//to set static files

app.use(express.json())
app.use(cors({
    origin: "http://localhost:5173",
    credentials: true
}));
connectDb();


app.use("/api/auth", authRoutes);
app.use("/api/user", authMiddleware, userRoutes);
app.use("/api/product", productRoutes);


const port = process.env.PORT;

app.listen(port, () => { console.log(`Server running on port ${port}`); });