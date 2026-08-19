# 📚 BookSwap — Book Selling & Exchange Platform

A full-stack web application for buying, selling, and exchanging books. Built with **Node.js**, **Express**, **MySQL**, and vanilla **HTML/CSS/JS**.

---

## 🚀 Features

- **User Authentication** — Register and login with JWT-based sessions
- **Add Books** — List books for sale or exchange with details
- **Browse Books** — Search and filter books by title, author, or type
- **Book Details** — View complete book information and contact the seller
- **Exchange Requests** — Send, accept, or reject exchange requests
- **My Books** — Manage your listed books and mark them as sold/exchanged
- **Responsive Design** — Works on desktop and mobile devices

---

## 📁 Project Structure

```
notabela/
├── backend/
│   ├── config/
│   │   └── db.js                  # MySQL connection pool
│   ├── controllers/
│   │   ├── authController.js      # Register & Login
│   │   ├── bookController.js      # Book CRUD
│   │   └── exchangeController.js  # Exchange requests
│   ├── middleware/
│   │   └── auth.js                # JWT auth middleware
│   ├── routes/
│   │   ├── authRoutes.js
│   │   ├── bookRoutes.js
│   │   └── exchangeRoutes.js
│   ├── schema.sql                 # Database schema
│   ├── server.js                  # Entry point
│   ├── package.json
│   └── .env                       # Environment variables
├── frontend/
│   ├── css/style.css
│   ├── js/
│   │   ├── api.js                 # Shared fetch helpers
│   │   ├── auth.js
│   │   ├── books.js
│   │   ├── book-detail.js
│   │   ├── add-book.js
│   │   ├── my-books.js
│   │   └── exchange.js
│   ├── index.html
│   ├── login.html
│   ├── register.html
│   ├── add-book.html
│   ├── books.html
│   ├── book-detail.html
│   ├── my-books.html
│   └── exchange-requests.html
└── README.md
```

---

## 🛠️ Step-by-Step Setup Instructions

### Prerequisites
- **Node.js** (v16 or later) — [Download](https://nodejs.org/)
- **MySQL** (v5.7 or later) — [Download](https://dev.mysql.com/downloads/)

### Step 1: Clone / Download the Project

### Step 2: Set Up the Database

1. Open MySQL command line or MySQL Workbench
2. Run the schema file to create the database and tables:

```sql
-- Copy and paste the contents of backend/schema.sql
-- OR run it directly:
SOURCE path/to/backend/schema.sql;
```

### Step 3: Configure Environment Variables

Edit `backend/.env` and update your MySQL credentials:

```env
DB_HOST=localhost
DB_USER=root
DB_PASSWORD=your_mysql_password
DB_NAME=book_exchange_db
```

### Step 4: Install Backend Dependencies

```bash
cd backend
npm install
```

### Step 5: Start the Server

```bash
npm start
```

You should see:
```
📚 Book Exchange Platform Server
================================
🚀 Server running on: http://localhost:5000
📡 API Base URL:       http://localhost:5000/api
🌐 Frontend:           http://localhost:5000
================================
✅ MySQL Database connected successfully!
```

### Step 6: Open the App

Open your browser and visit: **http://localhost:5000**

---

## 📡 API Endpoints

### Auth
| Method | Endpoint             | Description      |
|--------|---------------------|------------------|
| POST   | /api/auth/register  | Register user    |
| POST   | /api/auth/login     | Login user       |

### Books
| Method | Endpoint                | Description           |
|--------|------------------------|-----------------------|
| GET    | /api/books             | Get all books         |
| GET    | /api/books/:id         | Get book by ID        |
| POST   | /api/books             | Add new book (auth)   |
| GET    | /api/books/my-books    | Get user's books (auth)|
| PATCH  | /api/books/:id/status  | Update book status    |

### Exchange Requests
| Method | Endpoint                      | Description              |
|--------|------------------------------|--------------------------|
| POST   | /api/exchange                | Send exchange request    |
| GET    | /api/exchange/incoming       | Get incoming requests    |
| GET    | /api/exchange/outgoing       | Get outgoing requests    |
| PATCH  | /api/exchange/:id/accept     | Accept request           |
| PATCH  | /api/exchange/:id/reject     | Reject request           |

---

## 🎨 Tech Stack

- **Backend:** Node.js, Express.js
- **Database:** MySQL with mysql2 driver
- **Auth:** JWT (jsonwebtoken) + bcryptjs
- **Frontend:** HTML5, CSS3, Vanilla JavaScript
- **Font:** Inter (Google Fonts)

---

## 📜 License

This project is for educational purposes. Feel free to use and modify it.
