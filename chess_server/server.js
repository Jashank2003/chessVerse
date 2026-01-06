import express from 'express'
import cors from 'cors'
import mongoose from 'mongoose'
import authRoutes from './routes/auth.js'
import dotenv from "dotenv";
import http from "http";              // <-- missing import
import { setupSocket } from "./server/server.js";

dotenv.config();

const app = express();

app.use(cors());
app.use(express.json());

// MONGODB CONNECTION
const MONGO_URL = process.env.MONGO_URL;

mongoose.connect(MONGO_URL)
  .then(() => console.log("Connected to DB"))
  .catch((err) => console.log("Error in DB connection", err));

// ROUTES
app.use("/auth", authRoutes);

app.get("/", (req, res) => {
  res.send("Chess server running");
});

// HTTP + SOCKET SERVER
const server = http.createServer(app);  // correct
setupSocket(server);                    // attach socket.io

// START SERVER
const PORT = process.env.PORT || 4000;
server.listen(PORT, () =>              // <-- MUST use server.listen
  console.log(`Server running on port ${PORT}`)
);
