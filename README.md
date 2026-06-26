# EduTrack-Student-Result-Management-System-
EduTrack is a robust, full-stack web application designed to automate, manage, and streamline the traditional process of tracking student records, managing academic courses and publishing semester results.Built using the Monolithic Full-Stack Architecture, this project ensures high performance, secure data handling and an intuitive user experience.

## 🚀 Key Features
- **Student Profile Management:** Create, read, update, and delete (CRUD) student academic records.
- **Course & Subject Tracking:** Dynamically manage subject codes, names, departments, and course credits.
- **Automated Result Generation:** Input marks to automatically calculate GPA/Grades and seamlessly bind them to student profiles.
- **Relational Integrity:** Utilizes strict MySQL constraints (Foreign Keys) to eliminate data redundancy and preserve transactional accuracy.
- **Environment Security:** Secured sensitive database credentials using environment variables (`.env`).

---

## 🛠️ Tech Stack & Tools
- **Frontend:** HTML5, CSS3, JavaScript (Vanilla JS for lightning-fast performance)
- **Backend:** Node.js, Express.js (RESTful API Design)
- **Database:** MySQL (Relational Database Management)
- **Development Tools:** Nodemon, Dotenv, VS Code, MySQL Workbench

---

## 📂 Project Architecture
```text
STUDENT-RESULT/
├── backend/                  # Node.js & Express server
│   ├── config/               # Database connection pool (db.js)
│   ├── routes/               # Modular API routes (students, results)
│   ├── .env                  # Environment configurations (hidden)
│   └── server.js             # Entry point
├── frontend/                 # Client-side UI
│   └── index.html            # Core application dashboard
└── schema.sql                # MySQL relational database script
