# Task Management Application (Zero-Dependency Version)

This application has been built using a **robust, zero-dependency tech stack** to ensure 100% reliability in environments with restricted internet access.

## 🚀 How to Run

1. Open your terminal in `/Users/jesica/Desktop/MYRAID`.
2. Run the application:
   ```bash
   npm run dev
   ```
3. Open [http://localhost:3000](http://localhost:3000) in your browser.

## 🛠️ Tech Stack (Optimized for Reliability)

- **Backend**: Vanilla Node.js (No Express, No Mongoose needed).
- **Frontend**: Vanilla HTML/JS with Tailwind CSS and Lucide icons.
- **Security**: Custom JWT-like tokens and HMAC hashing via Node.js core `crypto`.
- **Persistence**: Local JSON file storage (`db.json`).

## ✨ Features

- **Authentication**: Secure registration and login with HTTP-only cookies.
- **Task CRUD**: Create and Delete tasks with unique IDs.
- **Search & Filtering**: Search by title and filter by creation date.
- **Authorization**: Users only see their own tasks.
- **Security**: Password hashing and secure session management.
# MYRAID
