# 🎓 Student Academic Dashboard

A **C++ Data Structures & Algorithms** project available in two modes:
1. **Web Application** — React Frontend + C++ HTTP Backend (`server.cpp`)
2. **Console Application** — Interactive Terminal Dashboard (`main.cpp`)

---

## 📋 About the Project

The **Student Academic Dashboard** manages student academic profiles — including custom subject-wise marks, attendance, grades, rankings, top 5 performers, academic reports, and activity history — persisted to `students.txt`.

### 🔧 Data Structures Used (in C++)

| Data Structure | Purpose |
|---|---|
| `vector<Student>` | Stores all student records dynamically |
| `unordered_map<int, int>` | Hash map for O(1) student lookup by ID |
| `stack<string>` | Tracks recent activity history (LIFO) |
| `priority_queue` | Extracts top 5 performers efficiently |
| `sort` (STL) | Ranks students by average marks |

### 📌 Features

- ✅ **Add Student** — Register a student with a custom number of subjects (1–20) and attendance
- ✅ **Display All Students** — View complete academic details & filter/search
- ✅ **Search Student** — Instant lookup by Student ID using the C++ hash map
- ✅ **Update Student** — Modify subject marks and attendance of an existing student
- ✅ **Delete Student** — Remove a student record permanently
- ✅ **Sort & Rank Students** — Sort all students by average marks (descending)
- ✅ **Top 5 Performers** — Highlight the top 5 students
- ✅ **Academic Report** — Summary stats: pass/fail count, averages, attendance shortage
- ✅ **Recent Activities** — View recent operations tracked via `stack`
- ✅ **File Persistence** — Auto-saved to `students.txt`

### 🏅 Grading Scale

| Average Marks | Grade |
|---|---|
| ≥ 90% | A+ |
| ≥ 80% | A  |
| ≥ 70% | B  |
| ≥ 60% | C  |
| ≥ 40% | D  |
| < 40% | F  |

---

## 🗂️ Project Structure

```
student-dashboard/
├── main.cpp               # Standalone C++ terminal dashboard
├── server.cpp             # C++ HTTP API backend (Winsock2, port 8080)
├── frontend/              # React web frontend
│   ├── src/
│   │   ├── api.js         # API client connecting to C++ backend
│   │   ├── App.js         # Layout, sidebar navigation & notifications
│   │   ├── App.css        # Dark theme styling
│   │   └── pages/         # Dashboard, AddStudent, AllStudents, SearchPage, UpdatePage, Rankings, Top5, Report, History
│   └── package.json
├── students.txt           # Auto-generated data file (created on first save)
└── README.md
```

---

## ⚙️ Prerequisites

- **C++ Compiler**: MinGW-w64 / MSYS2 `g++` (C++17 or later)
- **Node.js & npm** (for running the React frontend)

---

## 🌐 Running the Full-Stack Web App (React + C++)

You need **two terminals** running side by side:

### Terminal 1 — Start the C++ HTTP Backend

```powershell
cd C:\Users\hp\.gemini\antigravity\scratch\student-dashboard
g++ -std=c++17 -o server.exe server.cpp -lws2_32
.\server.exe
```
The C++ server will start on `http://localhost:8080`.

### Terminal 2 — Start the React Frontend

```powershell
cd C:\Users\hp\.gemini\antigravity\scratch\student-dashboard\frontend
npm install
npm start
```
The web app will open in your browser at `http://localhost:3000`.

---

## 🖥️ Running the Terminal Version Only (`main.cpp`)

```powershell
cd C:\Users\hp\.gemini\antigravity\scratch\student-dashboard
g++ -std=c++17 -o student_dashboard.exe main.cpp
.\student_dashboard.exe
```

---

## 💾 Data Persistence & Notes

- Records are automatically saved to `students.txt` after every add, update, or delete.
- Student IDs must be unique positive integers (`1` to `1,000,000,000`).
- Semester must be between `1` and `8`; marks and attendance between `0` and `100`.
- Attendance below `75%` is flagged as a shortage in the academic report.
