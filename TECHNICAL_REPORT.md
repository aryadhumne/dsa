# Technical Architecture & Implementation Report — Student Academic Dashboard

This document provides a complete technical breakdown of the **Student Academic Dashboard** project: its technology stack, system architecture, data structures and algorithms, C++ header files, and a function-by-function walkthrough of both the **C++ Backend / CLI** and the **React Frontend**.

---

## 1. Complete Technical Stack

| Layer | Technology / Language | Purpose & Role |
|---|---|---|
| **Frontend UI** | **JavaScript (ES6+)** with **React 19** (`react`, `react-dom`, `react-scripts` 5.0.1) | Single-page application (SPA) providing interactive views for managing records, rankings, reports, and activity history |
| **Styling** | **Plain CSS3** (`App.css`, `index.css`) with CSS Custom Properties | Custom institutional light theme, responsive layout, `tabular-nums` alignment, and inline SVG icon components (`components/Icons.js`) |
| **Frontend–Backend Transport** | **Fetch API + HTTP/1.1 + JSON** (`src/api.js`) | Asynchronous REST requests from `http://localhost:3000` to `http://localhost:8080/api/*` (with CORS enabled on the server and `"proxy": "http://localhost:8080"` in `package.json`) |
| **Backend API Server** | **C++17** (`server.cpp`) using **Windows Sockets 2 (Winsock2)** | Custom multithreaded HTTP/1.1 REST server (`server.exe`) handling routing, JSON serialization/parsing, thread synchronization (`std::mutex`), and DSA operations |
| **Standalone CLI Version** | **C++17** (`main.cpp`) | Interactive terminal-based dashboard (`student_dashboard.exe`) sharing the same core data model, DSA logic, and file format |
| **Persistence / Storage** | **Flat-file I/O** (`students.txt`) via `std::fstream` & `std::quoted` | Human-readable space-delimited records with quoted strings so multi-word names/departments/subjects persist cleanly across restarts |
| **Compiler & Build Tools** | **g++ (MinGW-w64 / MSYS2, C++17)** & **Node.js / npm** | `g++ -std=c++17` compiles C++ sources (`-lws2_32` links Winsock2 on Windows); `react-scripts` bundles the React frontend |

---

## 2. How the System Architecture Works

```
┌───────────────────────────────────────────┐
│        React Frontend (Port 3000)         │
│  App.js  ──▶  Pages (9)  ──▶  src/api.js  │
└─────────────────────┬─────────────────────┘
                      │ HTTP/1.1 + JSON (fetch + CORS)
                      ▼
┌───────────────────────────────────────────┐
│      C++ HTTP Backend (Port 8080)         │
│  Winsock2 accept() ──▶ std::thread/client │
│  recvAll() ──▶ handleClient()             │
│  mutex lock ──▶ handleRequest()           │
│                                           │
│  In-Memory DSA Layer:                     │
│   • vector<Student> students              │
│   • unordered_map<int, int> studentIndex  │
│   • stack<string> history                 │
└─────────────────────┬─────────────────────┘
                      │ std::ifstream / std::ofstream
                      ▼
             [ students.txt ]
```

### End-to-End Request Lifecycle
1. On startup, `server.cpp` initializes Winsock (`WSAStartup`), calls `loadData()` to populate `students` and `studentIndex` from `students.txt`, binds a TCP socket to port `8080`, and enters an `accept()` loop.
2. Each incoming TCP connection spawns a detached `std::thread` running `handleClient(clientSock)`.
3. `recvAll()` reads HTTP headers and uses `Content-Length` to read the complete request body.
4. `handleClient()` parses the HTTP method, path (stripping query strings), headers, and body, then dispatches to `handleRequest()`.
5. Inside `handleRequest()`, `std::lock_guard<std::mutex> lock(dataMutex)` prevents race conditions across concurrent requests when reading or mutating `students`, `studentIndex`, `history`, or `students.txt`.
6. Responses include CORS headers (`Access-Control-Allow-Origin: *`) and JSON payloads, which React parses and renders.

---

## 3. Data Structures & Algorithms Used

### 3.1 Summary Table

| Data Structure / Algorithm | Implementation | Where Used | Time Complexity | Space Complexity | Why Chosen |
|---|---|---|---|---|---|
| **Dynamic Array** (`std::vector<Student>`, `std::vector<Subject>`) | Contiguous resizable array | Primary storage of all student records and each student's variable-length subject list (1–20 subjects) | Append: $O(1)$ amortized; Index access: $O(1)$; Erase at index: $O(n)$ | $O(n \cdot m)$ ($n$ students, $m$ subjects) | Cache-friendly iteration for reports, sorting, and displaying all records |
| **Hash Map** (`std::unordered_map<int, int>`) | Hash table mapping `student.id -> vector index` | `searchStudent(id)` and `rebuildIndex()` | Average lookup/insert: $O(1)$; Worst-case: $O(n)$ | $O(n)$ | Eliminates $O(n)$ linear scan when searching, updating, deleting, or checking duplicate IDs |
| **Stack** (`std::stack<std::string>`) | LIFO container adapter (over `std::deque`) | `history` activity log (`showHistory()` / `GET /api/history`) | Push / Pop / Top: $O(1)$ | $O(k)$ ($k$ logged operations) | Naturally presents the most recent action first (Last-In, First-Out) |
| **Priority Queue / Max-Heap** (`std::priority_queue` + `CompareStudent`) | Binary Max-Heap ordered by `Student::average()` | `topPerformers()` in `main.cpp` to extract top 5 students | Build: $O(n \log n)$ via pushes; Extract top 5: $O(5 \log n)$ | $O(n)$ | Extracts top $K$ performers without mutating the main `students` vector |
| **Introsort** (`std::sort`) | Hybrid Quicksort + Heapsort + Insertion Sort | `sortStudents()` (`main.cpp`), `/api/rankings`, and `/api/top5` (`server.cpp`) | $O(n \log n)$ guaranteed worst-case | $O(\log n)$ recursion stack | Ranks all students in descending order of average marks |
| **Linear Scan & Aggregation** | Single-pass accumulation + client-side substring filter | `generateReport()`, `/api/report`, `Student::average()`, `AllStudents.js` filter | $O(n)$ (or $O(m)$ per student) | $O(1)$ | Computes totals, averages, pass/fail counts, toppers, and attendance shortages in one pass |

---

## 4. Header Files Reference (Why Each Header Is Included)

### 4.1 Common Standard C++ Headers (`main.cpp` and `server.cpp`)

| Header | Why It Is Used | Specific Symbols / Features Used |
|---|---|---|
| `<iostream>` | Console input/output and error logging | `cout`, `cin`, `cerr`, `getline` |
| `<vector>` | Dynamic arrays for student and subject collections | `vector<Student>`, `vector<Subject>`, `push_back`, `erase`, `empty`, `size` |
| `<unordered_map>` | Hash table for $O(1)$ student ID indexing and HTTP header storage | `unordered_map<int, int>`, `unordered_map<string, string>`, `find`, `clear`, `end` |
| `<algorithm>` | Sorting and utility algorithms | `sort` (descending rankings), `min` (capping Top 5 results in `server.cpp`) |
| `<fstream>` | Persistent disk storage (`students.txt`) | `ifstream` (loading records on startup), `ofstream` (saving records) |
| `<stack>` | LIFO storage for recent activity history | `stack<string>`, `push`, `pop`, `top`, `empty` |
| `<iomanip>` | Output formatting and safe quoted string file serialization | `fixed`, `setprecision(2)` (2-decimal averages/JSON), `quoted(...)` (preserves spaces in `students.txt`) |
| `<sstream>` | In-memory string parsing and JSON/HTTP response construction | `stringstream` (`main.cpp` input validation), `ostringstream` & `istringstream` (`server.cpp` JSON & HTTP parsing) |
| `<queue>` | Heap-based priority queue for Top 5 performers | `priority_queue` (`main.cpp`: `topPerformers()`, included in `server.cpp` for standard DSA header parity) |
| `<string>` | String manipulation and conversions | `string`, `stoi`, `stod`, `substr`, `find`, `rfind`, `find_first_not_of` |
| `<numeric>` *(only in `main.cpp`)* | Standard numeric algorithms header | Included for numeric operations parity (summation in `Student::average()` is implemented via an explicit range-based `for` loop) |

### 4.2 Networking & Concurrency Headers (Only in `server.cpp`)

| Header / Macro | Why It Is Used | Specific Symbols / Features Used |
|---|---|---|
| `#define WIN32_LEAN_AND_MEAN` | Excludes rarely-used Windows APIs and prevents header conflicts between `<windows.h>` and `<winsock2.h>` | Preprocessor guard before including Windows headers |
| `<winsock2.h>` | Windows TCP/IP socket programming API for the HTTP server | `WSADATA`, `WSAStartup`, `WSACleanup`, `SOCKET`, `socket`, `setsockopt`, `bind`, `listen`, `accept`, `recv`, `send`, `closesocket`, `sockaddr_in`, `htons` |
| `<ws2tcpip.h>` | Modern Windows TCP/IP definitions and address utilities | Companion socket/IP definitions for Winsock2 |
| `<windows.h>` | Core Win32 system definitions | Base Windows platform definitions |
| `#pragma comment(lib, "ws2_32.lib")` | Auto-links Winsock2 library on MSVC (for MinGW `g++`, `-lws2_32` flag is passed explicitly) | Links `ws2_32` |
| `<mutex>` | Thread synchronization so concurrent HTTP requests don't corrupt shared containers or `students.txt` | `mutex dataMutex`, `lock_guard<mutex>` |
| `<thread>` | Spawns a concurrent worker thread for each accepted HTTP connection | `thread(handleClient, clientSock).detach()` |
| `<functional>` | Standard function-object utilities | General STL functional support |

---

## 5. Detailed Function-by-Function Walkthrough

### 5.1 Shared Data Model (`main.cpp` & `server.cpp`)

- **`struct Subject`**: Holds `string name` and `double marks`.
- **`struct Student`**: Holds `int id`, `string name`, `string department`, `int semester`, `vector<Subject> subjects`, and `double attendance`.
  - **`Student::average() const`**: Returns `0` if `subjects` is empty; otherwise sums `sub.marks` across all subjects and returns `total / subjects.size()`.
  - **`Student::grade() const`**: Calls `average()` and maps score brackets to grade strings:
    - $\ge 90 \rightarrow \text{"A+"}$, $\ge 80 \rightarrow \text{"A"}$, $\ge 70 \rightarrow \text{"B"}$, $\ge 60 \rightarrow \text{"C"}$, $\ge 40 \rightarrow \text{"D"}$, $< 40 \rightarrow \text{"F"}$.

---

### 5.2 Console Application Functions (`main.cpp`)

#### Input Validation Helpers
- **`readInt(string message, int minValue, int maxValue)`**: Prompts the user with `getline(cin, line)`, parses via `stringstream`, ensures no trailing characters exist (`!(ss >> extra)`), and enforces `[minValue, maxValue]`. Loops until valid.
- **`readDouble(string message, double minValue, double maxValue)`**: Same stream-based validation for floating-point values (marks and attendance).
- **`readText(string message)`**: Reads a full line (allowing spaces in names/departments) and rejects blank or whitespace-only input via `find_first_not_of(" \t")`.

#### Indexing & File Persistence
- **`rebuildIndex()`**: Clears `studentIndex` and re-maps `studentIndex[students[i].id] = i` for every element in `students`. Must run whenever the `students` vector changes order or shrinks (add, delete, sort, load).
- **`searchStudent(int id)`**: Looks up `id` in `studentIndex` (`$O(1)$` average). Returns the vector index if found, or `-1` if absent.
- **`saveData()`**: Opens `students.txt` with `ofstream` and writes one line per student: `id`, `quoted(name)`, `quoted(department)`, `semester`, `attendance`, `subjects.size()`, followed by `quoted(sub.name)` and `sub.marks` pairs.
- **`loadData()`**: Opens `students.txt` with `ifstream`. Reads each record using `quoted(...)` so spaces inside strings stay intact, reads `count` (stopping if `count == 0` or malformed), validates `id > 0`, `semester` in `1..8`, `attendance` in `0..100`, and uniqueness (`searchStudent(s.id) == -1`), then appends to `students` and updates `studentIndex`.

#### Core Dashboard Operations
- **`addStudent()`**: Reads unique ID (checks `searchStudent`), name, department, semester (`1–8`), user-chosen `subjectCount` (`1–20`), each subject's name and marks (`0–100`), and attendance (`0–100`). Appends to `students`, calls `rebuildIndex()` and `saveData()`, and pushes `"Added student: <name>"` onto `history`.
- **`displayStudent(const Student& s)`**: Prints formatted profile, subject-wise marks, 2-decimal average, attendance, and letter grade.
- **`displayAll()`**: Checks if `students` is empty; otherwise iterates through `students` and calls `displayStudent()`.
- **`findStudent()`**: Prompts for ID, performs $O(1)$ lookup via `searchStudent(id)`, and prints the matching student or a not-found message.
- **`updateStudent()`**: Looks up student by ID, loops over existing `s.subjects` (`0` to `s.subjects.size() - 1`) to update marks and attendance, calls `saveData()`, and logs `"Updated student: <name>"` to `history`.
- **`deleteStudent()`**: Looks up index by ID, erases `students.begin() + index`, calls `rebuildIndex()` (to fix shifted indices) and `saveData()`, and logs `"Deleted student: <name>"` to `history`.
- **`sortStudents()`**: Sorts `students` in-place via `std::sort` with a descending average comparator (`a.average() > b.average()`), calls `rebuildIndex()` (since positions changed), prints ranked list (`Rank: 1..n`), and logs `"Generated student rankings"` to `history`.
- **`struct CompareStudent` & `topPerformers()`**: `CompareStudent` defines `a.average() < b.average()` so `priority_queue` acts as a max-heap on average marks. Pushes all students into the heap and pops up to 5 times to display the Top 5 performers without altering `students`.
- **`generateReport()`**: Single-pass loop accumulating `totalMarks`, `totalAttendance`, `passed` (`avg >= 40`), `failed` (`avg < 40`), `toppers` (`avg >= 90`), and `attendanceShortage` (`attendance < 75`), then prints averages and pass percentage.
- **`showHistory()`**: Copies `history` into a temporary stack (`stack<string> temp = history`) and pops all items so recent actions print newest-first without destroying the original stack.
- **`main()`**: Calls `loadData()`, runs a `do-while` menu loop (`0–9`), dispatches to each handler, and calls `saveData()` on exit (`choice == 0`).

---

### 5.3 C++ HTTP Backend Functions (`server.cpp`)

`server.cpp` reuses `Subject`, `Student`, `rebuildIndex`, `searchStudent`, `saveData`, and `loadData` (guarded by `mutex dataMutex`). Additional server-specific functions:

#### JSON Serialization & Parsing
- **`escapeJson(const string& s)`**: Escapes `"`, `\`, `\n`, `\r`, and `\t` so arbitrary user strings produce valid JSON.
- **`studentToJson(const Student& s)`**: Builds a JSON object string containing `id`, `name`, `department`, `semester`, `attendance`, computed `average`, computed `grade`, and the `subjects` array.
- **`allStudentsJson()`**: Serializes `students` into a JSON array `[...]`.
- **`jsonGetString(json, key)`**: Locates `"key": "..."`, handles escaped characters, and extracts the string value.
- **`jsonGetDouble(json, key)` / `jsonGetInt(json, key)`**: Locates `"key": <number>`, skips whitespace, and safely parses with `stod` inside a `try/catch` (returning `0` on invalid input).

#### URL & Socket Handling
- **`urlDecode(const string& s)`**: Utility converting `%XX` hex escapes and `+` spaces back to plain characters.
- **`getPathSegment(const string& path, int seg)`**: Splits a URL path on `/` while skipping leading/consecutive slashes (so `/api/students/101` yields segment `0="api"`, `1="students"`, `2="101"`).
- **`tryParseInt(const string& s, int& out)`**: Strictly parses an entire path segment into an `int` using `stoi(s, &idx)` and checks `idx == s.size()` inside a `try/catch` so non-numeric IDs (e.g., `/api/students/abc`) return `false` instead of crashing.
- **`recvAll(SOCKET sock)`**: Loops `recv()` until `\r\n\r\n` (end of HTTP headers) is received, safely parses `Content-Length` (guarded by `try/catch`), and continues reading until the full body arrives.
- **`handleClient(SOCKET clientSock)`**: Reads the request via `recvAll()`, parses the request line (`method`, `path` without query string), headers, and body, invokes `handleRequest(req)` inside a `try/catch` (returning `500` on unexpected errors), prepends HTTP status line + CORS headers + `Content-Length`, sends the response, and closes the socket.
- **`main()`**: Calls `WSADATA` / `WSAStartup`, loads `students.txt`, creates an `AF_INET` TCP socket with `SO_REUSEADDR`, binds to `INADDR_ANY:8080`, calls `listen(serverSock, 10)`, and accepts connections in an infinite loop, spawning a detached `std::thread` per client.

#### HTTP API Endpoints (`handleRequest`)
- **`OPTIONS *`**: Returns `204 No Content` with CORS headers for browser preflight checks.
- **`GET /api/students`**: Returns all students as JSON.
- **`GET /api/students/{id}`**: Validates `{id}` with `tryParseInt` (`400` if invalid), looks up via `searchStudent` (`404` if missing), returns student JSON.
- **`POST /api/students`**: Parses JSON fields and `subjects` array, validates non-empty fields, positive unique ID (`409` on duplicate), and at least 1 subject (`400` on invalid), appends, calls `rebuildIndex()`, `saveData()`, logs to `history`, returns `201 Created`.
- **`PUT /api/students/{id}`**: Validates ID and existence, updates `attendance` and subject `marks`, calls `saveData()`, logs to `history`, returns updated JSON.
- **`DELETE /api/students/{id}`**: Validates ID and existence, erases from `students`, calls `rebuildIndex()`, `saveData()`, logs to `history`, returns `{"message":"Student deleted"}`.
- **`GET /api/report`**: Computes and returns aggregate JSON (`total`, `avgMarks`, `avgAttendance`, `passed`, `failed`, `passPercent`, `toppers`, `attendanceShortage`).
- **`GET /api/rankings`**: Copies `students`, sorts descending by `average()`, and returns sorted JSON array.
- **`GET /api/top5`**: Copies `students`, sorts descending by `average()`, and returns up to the first 5 students as JSON.
- **`GET /api/history`**: Copies `history` stack and pops entries into a JSON string array (most recent first).

---

### 5.4 React Frontend Modules (`frontend/src/`)

| File | Component / Export | How It Works |
|---|---|---|
| `api.js` | `api` object | Wraps `fetch()` calls against `http://localhost:8080/api` for all 9 endpoints (`getStudents`, `getStudent`, `addStudent`, `updateStudent`, `deleteStudent`, `getReport`, `getRankings`, `getTop5`, `getHistory`). |
| `components/Icons.js` | 15 SVG icon components | Lightweight inline SVG icons (`IconDashboard`, `IconUsers`, `IconSearch`, `IconTrash`, etc.) with uniform 16px size and 1.75px stroke. |
| `App.js` | `App`, `Toast` | Manages active `page` state, global `students` list, `loading` / `backendOk` health state, and toast notifications. Renders the grouped sidebar, top breadcrumb/action bar, offline warning banner, and active page component. |
| `pages/Dashboard.js` | `Dashboard`, `ProgressBar`, `GradeBadge` | Computes KPI cards (Total, Passing, Top Performers, Attendance Shortage), Cohort Performance progress bars, and a 5-row Recent Enrollments table. |
| `pages/AddStudent.js` | `AddStudent`, `SubjectInput` | Controlled form for student metadata + dynamic subject count input (`1–20`) + add/remove subject rows. Validates non-empty subject names, POSTs via `api.addStudent()`, refreshes global state, and navigates to `all`. |
| `pages/AllStudents.js` | `AllStudents`, `GradeBadge` | Client-side real-time filter by name, department, or ID; renders student cards with subject marks, metrics, and Delete button (`api.deleteStudent()` with confirmation). |
| `pages/SearchPage.js` | `SearchPage`, `GradeBadge` | Queries `api.getStudent(id)` on button click or Enter key, displaying full breakdown and an attendance shortage warning if `< 75%`. |
| `pages/UpdatePage.js` | `UpdatePage` | Loads a student via `api.getStudent(id)`, populates editable subject marks and attendance inputs, and sends `api.updateStudent(id, payload)`. |
| `pages/Rankings.js` | `Rankings`, `GradeBadge` | Fetches `api.getRankings()` on mount and renders a ranked table with top-3 rank badges and score bars. |
| `pages/Top5.js` | `Top5`, `GradeBadge` | Fetches `api.getTop5()` on mount and renders detailed performer cards with average/attendance bars and subject score chips. |
| `pages/Report.js` | `Report` | Fetches `api.getReport()` on mount and displays 8 summary metric tiles, distribution progress bars, and an attendance shortage alert banner. |
| `pages/History.js` | `History` | Fetches `api.getHistory()` on mount and displays the LIFO operation timeline with color-coded status dots (`Added`, `Updated`, `Deleted`). |
