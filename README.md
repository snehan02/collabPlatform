# Collaboration Platform

A real-time project management and collaboration tool resembling Trello/Jira, built with the MERN stack.

## Features

### Boards & Lists
- **Create Boards**: Organize projects into separate boards.
- **Dynamic Lists**: Boards come with default lists (Todo, In Progress, Done) but support custom list creation.
- **Delete Boards**: Easily remove boards you no longer need.

### Tasks
- **Crucial Operations**: Create, Read, Update, and Delete tasks.
- **Drag & Drop**: Move tasks between lists using drag-and-drop.
- **Move Options**: Move tasks via a dropdown menu for convenience.
- **Assignment**: Assign multiple team members to tasks with a searchable user list.
- **Details**: Add descriptions, due dates, and priority levels.

### Real-Time & Activity
- **Live Updates**: See changes instantly across all connected clients using WebSockets.
- **Activity Log**: Track who did what and when with a comprehensive activity history.

### User Experience
- **Search & Filter**: Find tasks quickly with search and pagination.
- **Responsive UI**: Clean, modern interface built with React.

## Tech Stack
- **Frontend**: React, Vite, Zustand (State Management), React Router
- **Backend**: Node.js, Express, Native WebSockets (`ws`)
- **Database**: MongoDB with Mongoose
- **Authentication**: JWT (JSON Web Tokens)

## Setup Instructions

### Prerequisites
- Node.js (v14+)
- MongoDB (Local or Atlas URI)

### Backend Setup
1. Navigate to the backend directory:
   ```bash
   cd backend
   ```
2. Install dependencies:
   ```bash
   npm install
   ```
3. Configure environment variables:
   - Copy `.env.example` to `.env`
   - Set `MONGODB_URI`, `JWT_SECRET`, and `PORT`.
4. Start the server:
   ```bash
   npm run dev
   ```

### Frontend Setup
1. Navigate to the frontend directory:
   ```bash
   cd frontend
   ```
2. Install dependencies:
   ```bash
   npm install
   ```
3. Start the development server:
   ```bash
   npm run dev
   ```

The application should now be running at `http://localhost:5173` (frontend) and `http://localhost:5001` (backend).

