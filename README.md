

# 📦 Collaboration Platform

A **real-time project management and collaboration tool** inspired by Trello/Jira, built using the **MERN stack** with live synchronization, task tracking, and team collaboration features.

---


# 🧭 Project Overview

The Collaboration Platform enables teams to manage projects collaboratively through boards, lists, and tasks with **real-time updates**.

This project demonstrates:

* Full-stack MERN development
* Real-time communication (WebSockets)
* Scalable REST APIs
* Modern state management
* End-to-end system design

---

# ✨ Features

## 🗂️ Boards & Lists

* Create project boards
* Default lists: **Todo / In Progress / Done**
* Custom list creation
* Delete boards

---

## ✅ Tasks

* Full CRUD operations
* Drag & drop between lists
* Dropdown move options
* Assign multiple members
* Task descriptions
* Due dates
* Priority levels

---

## ⚡ Real-Time & Activity

* Live updates across clients
* Instant task sync
* Activity tracking
* Collaboration presence

---

## 🔍 User Experience

* Search & filter tasks
* Pagination
* Responsive UI
* Clean dashboard interface

---

# 🛠️ Tech Stack

## Frontend

* React
* Vite
* Zustand (State Management)
* React Router
* Tailwind / CSS

## Backend

* Node.js
* Express.js
* Native WebSockets (`ws`)
* JWT Authentication

## Database

* MongoDB
* Mongoose ODM

---

# 🧱 System Architecture

```
Client (React + Zustand)
        │
        │ REST APIs + WebSockets
        ▼
Server (Node.js + Express + WS)
        │
        │ Mongoose ODM
        ▼
Database (MongoDB)
```

---

# 🔄 Real-Time Implementation

Technology: **Native WebSockets (`ws`)**

### Real-time events include:

| Event           | Description                |
| --------------- | -------------------------- |
| Task Created    | Broadcast to board members |
| Task Updated    | Sync status changes        |
| Task Moved      | List updates in real time  |
| Activity Logged | History updates            |

Flow:

1. Client connects via WebSocket
2. Joins board room
3. Sends updates
4. Server broadcasts to all users

---

# 🗄️ Database Modeling

## Users

* _id
* name
* email
* password (hashed)

## Boards

* _id
* title
* owner
* members

## Lists

* _id
* boardId
* title
* order

## Tasks

* _id
* listId
* title
* description
* priority
* dueDate
* assignedUsers

## Activities

* _id
* boardId
* action
* user
* timestamp

### Indexing

* email → unique
* boardId → fast queries
* listId → task retrieval
* timestamps → sorting

---

# 🔌 API Documentation

## 🔐 Auth APIs

### Register

```
POST /api/auth/register
```

### Login

```
POST /api/auth/login
```

Returns JWT token.

---

## 📋 Board APIs

| Method | Endpoint        | Description  |
| ------ | --------------- | ------------ |
| POST   | /api/boards     | Create board |
| GET    | /api/boards     | Get boards   |
| DELETE | /api/boards/:id | Delete board |

---

## 🗂️ List APIs

| Method | Endpoint            |
| ------ | ------------------- |
| POST   | /api/lists          |
| GET    | /api/lists/:boardId |

---

## ✅ Task APIs

| Method | Endpoint           |
| ------ | ------------------ |
| POST   | /api/tasks         |
| PUT    | /api/tasks/:id     |
| DELETE | /api/tasks/:id     |
| GET    | /api/tasks/:listId |

---

# ⚙️ Setup Instructions

## Prerequisites

* Node.js (v14+)
* MongoDB (Local / Atlas)

---

## 1️⃣ Clone Repository

```bash
git clone https://github.com/snehan02/collabPlatform.git
cd collabPlatform
```

---

## 2️⃣ Backend Setup

```bash
cd backend
npm install
```

Create `.env`:

```
PORT=5001
MONGODB_URI=your_mongo_uri
JWT_SECRET=your_secret
```

Run server:

```bash
npm run dev
```

Backend runs at:

```
http://localhost:5001
```

---

## 3️⃣ Frontend Setup

```bash
cd frontend
npm install
npm run dev
```

Frontend runs at:

```
http://localhost:5173
```

---

# 🔑 Demo Credentials

```
Email: snehan102@mail.com
Password: 12345678
```



---



---
