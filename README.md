# 📚 ChapterVerse
### Your Stories. Your Space. Your Community.

<p align="center">
  <strong>A Full-Stack Book Management & Reading Community Platform</strong>
</p>

<p align="center">
  <a href="https://patient-delight-production-295cfa47.up.railway.app/">
    🌐 **Live Demo**
  </a>
</p>

---

## ✨ About the Project

**ChapterVerse** is a full-stack web application designed for book lovers to manage their personal book collections and connect through reading experiences.

It provides a simple and interactive platform where users can explore books, manage their collections, and share their thoughts through reviews and ratings.

Built with a focus on usability, clean design, and practical full-stack development.

## 🚀 Live Application

🔗 **Visit Website:** https://patient-delight-production-295cfa47.up.railway.app/

## 🛠️ Tech Stack

| Technology | Purpose |
|---|---|
| React.js | Frontend Development |
| JavaScript | Application Logic |
| CSS | Styling & Responsive UI |
| Node.js | Backend Runtime |
| Express.js | REST API |
| MySQL | Database |
| Axios | API Communication |
| Railway | Cloud Deployment |
| Git & GitHub | Version Control |

## 🌟 Key Features

- 🔐 User Registration & Login
- 📖 Add and Manage Books
- 📚 Personal Book Collection
- ⭐ Book Ratings and Reviews
- 🔍 Book Search
- 💬 Reading Community
- 💾 Persistent MySQL Database
- 🌐 Live Cloud Deployment

## 🏗️ Project Architecture

```text
ChapterVerse/
│
├── Client/
│   └── client/
│       ├── src/
│       ├── public/
│       └── package.json
│
├── server/
│   ├── routes/
│   ├── db.js
│   ├── server.js
│   └── package.json
│
└── README.md
```

## ⚙️ Installation & Setup

### 1. Clone the Repository

```bash
git clone https://github.com/prajuCodeCraft/ChapterVerse.git
```

### 2. Frontend Setup

```bash
cd ChapterVerse/Client/client
npm install
npm run dev
```

### 3. Backend Setup

Open another terminal:

```bash
cd ChapterVerse/server
npm install
node server.js
```

### 4. Environment Variables

Create a `.env` file inside the server folder:

```env
DB_HOST=localhost
DB_PORT=3306
DB_USER=root
DB_PASSWORD=your_mysql_password
DB_NAME=chapterverse
PORT=5000
JWT_SECRET=your_secret_key
JWT_EXPIRES_IN=1d
```

**Note:** Configure your MySQL database and required tables before running the application. Never upload your `.env` file to GitHub.

## ☁️ Deployment

ChapterVerse is deployed using **Railway**.

- Frontend: Railway
- Backend: Railway
- Database: Railway MySQL

## 🎯 Learning Outcomes

Through this project, I gained practical experience in:

- Building responsive user interfaces using React.
- Developing backend APIs using Node.js and Express.
- Connecting frontend and backend applications.
- Managing relational databases using MySQL.
- Implementing authentication and database operations.
- Deploying a full-stack application to the cloud.

## 👩‍💻 Developer

**Prajakta Mahadev Bagewadi**

Computer Science Engineering Student | Data Science Learner

🔗 GitHub: [prajuCodeCraft](https://github.com/prajuCodeCraft)

---

<p align="center">
  Made with ❤️ and lots of learning.
  <br/>
  **ChapterVerse — Every Book Has a Story.**
</p>
