# TaskFlow – Real-Time Collaborative Project Management

TaskFlow is a full-stack project management application that helps teams organize projects, manage tasks, and collaborate in real time using Kanban boards.

## 🌐 Live Links

- **Frontend:** https://task-flow-lime-one.vercel.app/
- **Backend:** https://taskflow-backend-5fu7.onrender.com
- **GitHub:** https://github.com/shubhammalik480-collab/TaskFlow

## ✨ Features

### 1. Project Management
- Create and manage project boards.
- Create customizable Kanban columns.
- Organize tasks using drag-and-drop.
- Track project progress.

### 2. Task Management
- Create, edit, and delete tasks.
- Assign tasks to team members.
- Set task priorities.
- Move tasks between columns.
- Reorder tasks using drag-and-drop.

### 3. Real-Time Collaboration
- Add team members to boards.
- Real-time task updates using Socket.IO.
- Board-specific communication rooms.
- Collaborate across multiple browser sessions.

### 4. Notification System
- Task assignment notifications.
- Task update notifications.
- Task completion notifications.
- Mark notifications as read.
- Customize notification preferences.

### 5. Authentication & Admin
- User registration and login.
- JWT-based authentication.
- Profile management.
- Change password.
- Admin dashboard.
- Activate and deactivate user accounts.

### 6. Additional Features
- Responsive mobile-friendly interface.
- Dashboard statistics.
- Global task search.
- Settings page.
- Help and Support page.

## 🛠️ Technology Stack

| Technology | Purpose |
|---|---|
| React.js | Frontend |
| Vite | Frontend build tool |
| Tailwind CSS | Styling |
| Node.js | Backend runtime |
| Express.js | Backend framework |
| MongoDB | Database |
| Mongoose | Database modeling |
| Socket.IO | Real-time communication |
| JWT | Authentication |
| Passport.js | Authentication middleware |
| dnd-kit | Drag and drop |
| Jest | Backend testing |
| Supertest | API testing |
| Vercel | Frontend deployment |
| Render | Backend deployment |

## 🗄️ Database ER Diagram

The following diagram represents the main database entities and their relationships in TaskFlow.

![TaskFlow ER Diagram](docs/TaskFlow_ER_Diagram.png)

**ER Diagram Source:** [View ER_DIAGRAM.md](docs/ER_DIAGRAM.md)

## 📁 Project Structure

```text
TaskFlow/
│
├── client/
│   ├── public/
│   ├── src/
│   │   ├── api/
│   │   ├── components/
│   │   ├── pages/
│   │   ├── App.jsx
│   │   └── main.jsx
│   ├── package.json
│   └── .env
│
├── server/
│   ├── src/
│   │   ├── config/
│   │   ├── controllers/
│   │   ├── middleware/
│   │   ├── models/
│   │   ├── routes/
│   │   ├── sockets/
│   │   └── app.js
│   ├── package.json
│   └── .env
│
├── docs/
│   ├── ER_DIAGRAM.md
│   └── TaskFlow_ER_Diagram.png
│
├── .gitignore
└── README.md
