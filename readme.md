# ♟️ ChessVerse – Setup & Run Guide

This document explains how to set up, configure, and run the **ChessVerse** project locally, including both the **client** and **server**.

---

## 📁 Project Structure

chess/
├── chess_client/ → React + TS + Vite Frontend
└── chess_server/ → Node.js Backend (Socket.io + MongoDB)

---

## 🚀 1. Install Dependencies

### 🔧 Client Setup
Navigate to the client directory:

cd chess/chess_client
npm install

---

### 🖥️ Server Setup
Navigate to the server directory:

cd chess/chess_server
npm install

---

## 🔑 2. Environment Variables (Very Important)

Inside **chess_server**, create a `.env` file if it does not exist.

Add the following line inside:

MONGO_URL=your_mongodb_atlas_connection_string
PORT=4000


Replace `your_mongodb_atlas_connection_string` with **your actual MongoDB Atlas URI**.  
(For assignment checking, a temporary URL may be shared.)

---

## 🏁 3. Running the Project

### ▶️ Start the Client
Inside the `chess_client` folder:

npm run dev

You should see:

VITE v7.2.4 ready in ___ ms

➜ Local: http://localhost:5173/
➜ Network: use --host to expose


This means the frontend is running successfully at:

👉 **http://localhost:5173**

---

### ▶️ Start the Server
Inside the `chess_server` folder:

npm run start

You should see:

Server running on port 4000
Connected to DB

This means the backend is fully active at:

👉 **http://localhost:4000**

---

## 🧪 4. Testing the Application

To test matchmaking and concurrency:

1. Open **two different browser tabs** (or windows).
2. Sign up/login with **two different accounts**.
3. Click **Random Matchmaking** on both tabs.
4. You should see both players matched instantly and they can play chess.
5. You can open multiple tabs to test multiple games and concurrency handling.

Everything should run smoothly as long as:
- Server is running on **4000**
- Client is running on **5173**
- MongoDB URL is valid

---

## ✔️ You Are Ready!

Once both client and server show their running messages and DB connection is successful, your project is fully set up.

Enjoy ChessVerse ♟️🔥