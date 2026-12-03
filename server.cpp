// Student Academic Dashboard - C++ HTTP Backend
// Uses Winsock2 for HTTP server (no external libraries needed)
// Compile: g++ -std=c++17 -o server.exe server.cpp -lws2_32

#define WIN32_LEAN_AND_MEAN
#include <winsock2.h>
#include <ws2tcpip.h>
#include <windows.h>
#include <iostream>
#include <vector>
#include <unordered_map>
#include <algorithm>
#include <fstream>
#include <stack>
#include <iomanip>
#include <sstream>
#include <queue>
#include <string>
#include <mutex>
#include <thread>
#include <functional>

#pragma comment(lib, "ws2_32.lib")

using namespace std;

// ─────────────────────────── DATA MODEL ───────────────────────────

struct Subject {
    string name;
    double marks;
};

struct Student {
    int id;
    string name;
    string department;
    int semester;
    vector<Subject> subjects;
    double attendance;

    double average() const {
        if (subjects.empty()) return 0;
        double total = 0;
        for (const auto& sub : subjects) total += sub.marks;
        return total / subjects.size();
    }

    string grade() const {
        double avg = average();
        if (avg >= 90) return "A+";
        if (avg >= 80) return "A";
        if (avg >= 70) return "B";
        if (avg >= 60) return "C";
        if (avg >= 40) return "D";
        return "F";
    }
};

vector<Student> students;
unordered_map<int, int> studentIndex;
stack<string> history;
mutex dataMutex;

// ─────────────────────── HELPERS ───────────────────────

void rebuildIndex() {
    studentIndex.clear();
    for (int i = 0; i < (int)students.size(); i++)
        studentIndex[students[i].id] = i;
}

int searchStudent(int id) {
    auto it = studentIndex.find(id);
    return (it == studentIndex.end()) ? -1 : it->second;
}

void saveData() {
    ofstream file("students.txt");
    if (!file) return;
    for (const auto& s : students) {
        file << s.id << " "
             << quoted(s.name) << " "
             << quoted(s.department) << " "
             << s.semester << " "
             << s.attendance << " "
             << s.subjects.size();
        for (const auto& sub : s.subjects)
            file << " " << quoted(sub.name) << " " << sub.marks;
        file << "\n";
    }
}

void loadData() {
    ifstream file("students.txt");
    if (!file) return;
    Student s;
    while (file >> s.id >> quoted(s.name) >> quoted(s.department)
                >> s.semester >> s.attendance) {
        size_t count;
        if (!(file >> count) || count == 0) break;
        s.subjects.clear();
        bool valid = true;
        for (size_t i = 0; i < count; i++) {
            Subject sub;
            if (!(file >> quoted(sub.name) >> sub.marks)) { valid = false; break; }
            s.subjects.push_back(sub);
        }
        if (!valid) break;
        if (s.id > 0 && s.semester >= 1 && s.semester <= 8 &&
            s.attendance >= 0 && s.attendance <= 100 &&
            searchStudent(s.id) == -1) {
            students.push_back(s);
            rebuildIndex();
        }
    }
}

// ─────────────────────── JSON HELPERS ───────────────────────

string escapeJson(const string& s) {
    string out;
    for (char c : s) {
        if (c == '"')  out += "\\\"";
        else if (c == '\\') out += "\\\\";
        else if (c == '\n') out += "\\n";
        else if (c == '\r') out += "\\r";
        else if (c == '\t') out += "\\t";
        else out += c;
    }
    return out;
}

string studentToJson(const Student& s) {
    ostringstream j;
    j << fixed << setprecision(2);
    j << "{\"id\":" << s.id
      << ",\"name\":\"" << escapeJson(s.name) << "\""
      << ",\"department\":\"" << escapeJson(s.department) << "\""
      << ",\"semester\":" << s.semester
      << ",\"attendance\":" << s.attendance
      << ",\"average\":" << s.average()
      << ",\"grade\":\"" << s.grade() << "\""
      << ",\"subjects\":[";
    for (size_t i = 0; i < s.subjects.size(); i++) {
        if (i) j << ",";
        j << "{\"name\":\"" << escapeJson(s.subjects[i].name) << "\""
          << ",\"marks\":" << s.subjects[i].marks << "}";
    }
    j << "]}";
    return j.str();
}

string allStudentsJson() {
    string out = "[";
    for (size_t i = 0; i < students.size(); i++) {
        if (i) out += ",";
        out += studentToJson(students[i]);
    }
    out += "]";
    return out;
}

// ─────────────────────── SIMPLE JSON PARSER ───────────────────────

string jsonGetString(const string& json, const string& key) {
    string search = "\"" + key + "\"";
    size_t pos = json.find(search);
    if (pos == string::npos) return "";
    pos = json.find(':', pos);
    if (pos == string::npos) return "";
    pos = json.find('"', pos);
    if (pos == string::npos) return "";
    size_t end = pos + 1;
    while (end < json.size()) {
        if (json[end] == '\\') { end += 2; continue; }
        if (json[end] == '"') break;
        end++;
    }
    return json.substr(pos + 1, end - pos - 1);
}

double jsonGetDouble(const string& json, const string& key) {
    string search = "\"" + key + "\"";
    size_t pos = json.find(search);
    if (pos == string::npos) return 0;
    pos = json.find(':', pos);
    if (pos == string::npos) return 0;
    pos++;
    while (pos < json.size() && (json[pos] == ' ' || json[pos] == '\t')) pos++;
    try {
        return stod(json.substr(pos));
    } catch (...) {
        return 0;
    }
}

int jsonGetInt(const string& json, const string& key) {
    return (int)jsonGetDouble(json, key);
}

// ─────────────────────── HTTP SERVER ───────────────────────

struct HttpRequest {
    string method;
    string path;
    string body;
    unordered_map<string, string> headers;
};

struct HttpResponse {
    int status = 200;
    string contentType = "application/json";
    string body;
};

string urlDecode(const string& s) {
    string out;
    for (size_t i = 0; i < s.size(); i++) {
        if (s[i] == '%' && i + 2 < s.size()) {
            int val = stoi(s.substr(i + 1, 2), nullptr, 16);
            out += (char)val;
            i += 2;
        } else if (s[i] == '+') {
            out += ' ';
        } else {
            out += s[i];
        }
    }
    return out;
}

string getPathSegment(const string& path, int seg) {
    // e.g. /api/students/101 -> seg=0:"api", seg=1:"students", seg=2:"101"
    int cur = 0;
    size_t i = 0;
    while (i < path.size()) {
        while (i < path.size() && path[i] == '/') i++;
        if (i >= path.size()) break;
        size_t start = i;
        while (i < path.size() && path[i] != '/') i++;
        if (cur == seg) return path.substr(start, i - start);
        cur++;
    }
    return "";
}

bool tryParseInt(const string& s, int& out) {
    if (s.empty()) return false;
    try {
        size_t idx = 0;
        int val = stoi(s, &idx);
        if (idx != s.size()) return false;
        out = val;
        return true;
    } catch (...) {
        return false;
    }
}

string corsHeaders =
    "Access-Control-Allow-Origin: *\r\n"
    "Access-Control-Allow-Methods: GET, POST, PUT, DELETE, OPTIONS\r\n"
    "Access-Control-Allow-Headers: Content-Type\r\n";

HttpResponse handleRequest(const HttpRequest& req) {
    HttpResponse res;

    // OPTIONS preflight
    if (req.method == "OPTIONS") {
        res.status = 204;
        res.body = "";
        return res;
    }

    // ── GET /api/students ──────────────────────────────────────────
    if (req.method == "GET" && req.path == "/api/students") {
        lock_guard<mutex> lock(dataMutex);
        res.body = allStudentsJson();
        return res;
    }

    // ── GET /api/students/{id} ─────────────────────────────────────
    if (req.method == "GET" && req.path.rfind("/api/students/", 0) == 0) {
        int id = 0;
        if (!tryParseInt(getPathSegment(req.path, 2), id)) {
            res.status = 400; res.body = "{\"error\":\"Invalid student ID\"}"; return res;
        }
        lock_guard<mutex> lock(dataMutex);
        int idx = searchStudent(id);
        if (idx == -1) { res.status = 404; res.body = "{\"error\":\"Student not found\"}"; return res; }
        res.body = studentToJson(students[idx]);
        return res;
    }

    // ── POST /api/students ─────────────────────────────────────────
    if (req.method == "POST" && req.path == "/api/students") {
        lock_guard<mutex> lock(dataMutex);

        // Parse subjects array manually
        Student s;
        s.id         = jsonGetInt(req.body, "id");
        s.name       = jsonGetString(req.body, "name");
        s.department = jsonGetString(req.body, "department");
        s.semester   = jsonGetInt(req.body, "semester");
        s.attendance = jsonGetDouble(req.body, "attendance");

        if (s.id <= 0 || s.name.empty() || s.department.empty()) {
            res.status = 400; res.body = "{\"error\":\"Missing required fields\"}"; return res;
        }
        if (searchStudent(s.id) != -1) {
            res.status = 409; res.body = "{\"error\":\"Student ID already exists\"}"; return res;
        }

        // Parse subjects
        size_t spos = req.body.find("\"subjects\"");
        if (spos != string::npos) {
            size_t arr = req.body.find('[', spos);
            size_t arrEnd = (arr != string::npos) ? req.body.find(']', arr) : string::npos;
            if (arr != string::npos && arrEnd != string::npos) {
                string subArr = req.body.substr(arr, arrEnd - arr + 1);
                size_t p = 0;
                while ((p = subArr.find('{', p)) != string::npos) {
                    size_t e = subArr.find('}', p);
                    if (e == string::npos) break;
                    string subObj = subArr.substr(p, e - p + 1);
                    Subject sub;
                    sub.name  = jsonGetString(subObj, "name");
                    sub.marks = jsonGetDouble(subObj, "marks");
                    if (!sub.name.empty()) s.subjects.push_back(sub);
                    p = e + 1;
                }
            }
        }

        if (s.subjects.empty()) {
            res.status = 400; res.body = "{\"error\":\"At least one subject required\"}"; return res;
        }

        students.push_back(s);
        rebuildIndex();
        saveData();
        history.push("Added student: " + s.name);

        res.status = 201;
        res.body = studentToJson(s);
        return res;
    }

    // ── PUT /api/students/{id} ─────────────────────────────────────
    if (req.method == "PUT" && req.path.rfind("/api/students/", 0) == 0) {
        int id = 0;
        if (!tryParseInt(getPathSegment(req.path, 2), id)) {
            res.status = 400; res.body = "{\"error\":\"Invalid student ID\"}"; return res;
        }
        lock_guard<mutex> lock(dataMutex);
        int idx = searchStudent(id);
        if (idx == -1) { res.status = 404; res.body = "{\"error\":\"Student not found\"}"; return res; }

        Student& s = students[idx];
        double att = jsonGetDouble(req.body, "attendance");
        s.attendance = att;

        // Update subjects marks
        size_t spos = req.body.find("\"subjects\"");
        if (spos != string::npos) {
            size_t arr = req.body.find('[', spos);
            size_t arrEnd = (arr != string::npos) ? req.body.find(']', arr) : string::npos;
            if (arr != string::npos && arrEnd != string::npos) {
                string subArr = req.body.substr(arr, arrEnd - arr + 1);
                vector<pair<string,double>> updated;
                size_t p = 0;
                while ((p = subArr.find('{', p)) != string::npos) {
                    size_t e = subArr.find('}', p);
                    if (e == string::npos) break;
                    string subObj = subArr.substr(p, e - p + 1);
                    string nm  = jsonGetString(subObj, "name");
                    double mk  = jsonGetDouble(subObj, "marks");
                    updated.push_back({nm, mk});
                    p = e + 1;
                }
                if (updated.size() == s.subjects.size()) {
                    for (size_t i = 0; i < s.subjects.size(); i++)
                        s.subjects[i].marks = updated[i].second;
                }
            }
        }

        saveData();
        history.push("Updated student: " + s.name);
        res.body = studentToJson(s);
        return res;
    }

    // ── DELETE /api/students/{id} ──────────────────────────────────
    if (req.method == "DELETE" && req.path.rfind("/api/students/", 0) == 0) {
        int id = 0;
        if (!tryParseInt(getPathSegment(req.path, 2), id)) {
            res.status = 400; res.body = "{\"error\":\"Invalid student ID\"}"; return res;
        }
        lock_guard<mutex> lock(dataMutex);
        int idx = searchStudent(id);
        if (idx == -1) { res.status = 404; res.body = "{\"error\":\"Student not found\"}"; return res; }
        string name = students[idx].name;
        students.erase(students.begin() + idx);
        rebuildIndex();
        saveData();
        history.push("Deleted student: " + name);
        res.body = "{\"message\":\"Student deleted\"}";
        return res;
    }

    // ── GET /api/report ───────────────────────────────────────────
    if (req.method == "GET" && req.path == "/api/report") {
        lock_guard<mutex> lock(dataMutex);
        if (students.empty()) { res.body = "{\"error\":\"No students\"}"; return res; }
        double totalMarks = 0, totalAttendance = 0;
        int passed = 0, failed = 0, toppers = 0, shortage = 0;
        for (const auto& s : students) {
            totalMarks += s.average();
            totalAttendance += s.attendance;
            if (s.average() >= 40) passed++; else failed++;
            if (s.average() >= 90) toppers++;
            if (s.attendance < 75) shortage++;
        }
        int n = students.size();
        ostringstream j;
        j << fixed << setprecision(2);
        j << "{\"total\":" << n
          << ",\"avgMarks\":" << totalMarks/n
          << ",\"avgAttendance\":" << totalAttendance/n
          << ",\"passed\":" << passed
          << ",\"failed\":" << failed
          << ",\"passPercent\":" << (passed * 100.0 / n)
          << ",\"toppers\":" << toppers
          << ",\"attendanceShortage\":" << shortage << "}";
        res.body = j.str();
        return res;
    }

    // ── GET /api/rankings ─────────────────────────────────────────
    if (req.method == "GET" && req.path == "/api/rankings") {
        lock_guard<mutex> lock(dataMutex);
        vector<Student> sorted = students;
        sort(sorted.begin(), sorted.end(),
            [](const Student& a, const Student& b){ return a.average() > b.average(); });
        string out = "[";
        for (size_t i = 0; i < sorted.size(); i++) {
            if (i) out += ",";
            out += studentToJson(sorted[i]);
        }
        out += "]";
        res.body = out;
        return res;
    }

    // ── GET /api/top5 ─────────────────────────────────────────────
    if (req.method == "GET" && req.path == "/api/top5") {
        lock_guard<mutex> lock(dataMutex);
        vector<Student> sorted = students;
        sort(sorted.begin(), sorted.end(),
            [](const Student& a, const Student& b){ return a.average() > b.average(); });
        string out = "[";
        int count = min((int)sorted.size(), 5);
        for (int i = 0; i < count; i++) {
            if (i) out += ",";
            out += studentToJson(sorted[i]);
        }
        out += "]";
        res.body = out;
        return res;
    }

    // ── GET /api/history ──────────────────────────────────────────
    if (req.method == "GET" && req.path == "/api/history") {
        lock_guard<mutex> lock(dataMutex);
        stack<string> temp = history;
        string out = "[";
        bool first = true;
        while (!temp.empty()) {
            if (!first) out += ",";
            out += "\"" + escapeJson(temp.top()) + "\"";
            temp.pop();
            first = false;
        }
        out += "]";
        res.body = out;
        return res;
    }

    res.status = 404;
    res.body = "{\"error\":\"Not found\"}";
    return res;
}

// ─────────────────────── REQUEST PARSING ───────────────────────

string recvAll(SOCKET sock) {
    string data;
    char buf[4096];
    int n;
    // Read until we have headers
    while (data.find("\r\n\r\n") == string::npos) {
        n = recv(sock, buf, sizeof(buf), 0);
        if (n <= 0) return data;
        data.append(buf, n);
    }
    // Parse content-length to read body
    size_t hdrEnd = data.find("\r\n\r\n");
    string headers = data.substr(0, hdrEnd);
    string body = data.substr(hdrEnd + 4);
    int contentLen = 0;
    size_t clPos = headers.find("Content-Length:");
    if (clPos == string::npos) clPos = headers.find("content-length:");
    if (clPos != string::npos) {
        clPos = headers.find(':', clPos) + 1;
        try {
            contentLen = stoi(headers.substr(clPos));
        } catch (...) {
            contentLen = 0;
        }
    }
    while ((int)body.size() < contentLen) {
        n = recv(sock, buf, sizeof(buf), 0);
        if (n <= 0) break;
        body.append(buf, n);
    }
    return data.substr(0, hdrEnd + 4) + body;
}

void handleClient(SOCKET clientSock) {
    string raw = recvAll(clientSock);
    if (raw.empty()) { closesocket(clientSock); return; }

    HttpRequest req;
    istringstream stream(raw);
    string line;
    getline(stream, line);
    if (!line.empty() && line.back() == '\r') line.pop_back();

    istringstream requestLine(line);
    requestLine >> req.method >> req.path;

    // Strip query string from path
    size_t q = req.path.find('?');
    if (q != string::npos) req.path = req.path.substr(0, q);

    // Parse headers
    while (getline(stream, line)) {
        if (line == "\r" || line.empty()) break;
        if (!line.empty() && line.back() == '\r') line.pop_back();
        size_t colon = line.find(':');
        if (colon != string::npos)
            req.headers[line.substr(0, colon)] = line.substr(colon + 2);
    }

    // Body
    size_t bodyStart = raw.find("\r\n\r\n");
    if (bodyStart != string::npos) req.body = raw.substr(bodyStart + 4);

    HttpResponse res;
    try {
        res = handleRequest(req);
    } catch (...) {
        res.status = 500;
        res.body = "{\"error\":\"Internal server error\"}";
    }

    // Build response
    string statusText = "OK";
    if (res.status == 201) statusText = "Created";
    else if (res.status == 204) statusText = "No Content";
    else if (res.status == 400) statusText = "Bad Request";
    else if (res.status == 404) statusText = "Not Found";
    else if (res.status == 409) statusText = "Conflict";

    ostringstream response;
    response << "HTTP/1.1 " << res.status << " " << statusText << "\r\n";
    response << corsHeaders;
    response << "Content-Type: " << res.contentType << "\r\n";
    response << "Content-Length: " << res.body.size() << "\r\n";
    response << "Connection: close\r\n";
    response << "\r\n";
    response << res.body;

    string resp = response.str();
    send(clientSock, resp.c_str(), (int)resp.size(), 0);
    closesocket(clientSock);
}

// ─────────────────────── MAIN ───────────────────────

int main() {
    WSADATA wsa;
    if (WSAStartup(MAKEWORD(2, 2), &wsa) != 0) {
        cerr << "WSAStartup failed\n";
        return 1;
    }

    loadData();
    cout << "Loaded " << students.size() << " student(s) from students.txt\n";

    SOCKET serverSock = socket(AF_INET, SOCK_STREAM, 0);
    if (serverSock == INVALID_SOCKET) {
        cerr << "Socket creation failed\n";
        WSACleanup();
        return 1;
    }

    int opt = 1;
    setsockopt(serverSock, SOL_SOCKET, SO_REUSEADDR, (char*)&opt, sizeof(opt));

    sockaddr_in addr{};
    addr.sin_family = AF_INET;
    addr.sin_addr.s_addr = INADDR_ANY;
    addr.sin_port = htons(8080);

    if (bind(serverSock, (sockaddr*)&addr, sizeof(addr)) == SOCKET_ERROR) {
        cerr << "Bind failed\n";
        closesocket(serverSock);
        WSACleanup();
        return 1;
    }

    listen(serverSock, 10);
    cout << "✅ Backend running at http://localhost:8080\n";
    cout << "Press Ctrl+C to stop.\n";

    while (true) {
        SOCKET clientSock = accept(serverSock, nullptr, nullptr);
        if (clientSock == INVALID_SOCKET) continue;
        thread(handleClient, clientSock).detach();
    }

    closesocket(serverSock);
    WSACleanup();
    return 0;
}
