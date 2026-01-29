# 🌍 Disaster Relief Resource Allocation System

A web-based simulator that optimizes resource distribution during disaster relief operations using **Flask**, **SQLite**, and **Dijkstra’s algorithm** for shortest path routing.

## 📖 Table of Contents
1. Overview
2. Tech Stack
3. Features
4. Folder Structure
5. Installation
6. Database Setup
7. Running the Application
8. Frontend Usage
9. Troubleshooting
10. Contributors

## 🚨 Overview
The **Disaster Relief Resource Allocation System** helps plan efficient routes for distributing emergency resources (like food, water, and medicine) to affected zones.  
It uses **Dijkstra’s algorithm** to calculate the shortest paths between zones and prioritizes relief based on:
- Severity of the disaster  
- Population affected  
- Time since last aid received  

## ⚙️ Tech Stack
| Component | Technology |
|------------|-------------|
| Backend | Flask (Python) |
| Database | SQLite |
| Frontend | HTML, CSS, JavaScript |
| Algorithm | Dijkstra’s Shortest Path |
| API | RESTful (JSON) |

## ✨ Features
✅ Add and view disaster zones  
✅ Submit aid requests with severity and population  
✅ Automatic shortest route planning using Dijkstra  
✅ Dynamic priority calculation based on severity × population ÷ days since last aid  
✅ Resource allocation visualization (bar and priority graphs)  
✅ Lightweight local database (SQLite)

## 📁 Folder Structure
```
disaster_relief_simulator_phase2/
│
├── backend/
│   ├── app.py              # Flask backend
│   ├── dijkstra.py         # Dijkstra’s algorithm module
│   ├── models.py           # Database helper functions
│   ├── seed.sql            # Database schema & seed data
│   ├── db.sqlite3          # Local database (auto-generated)
│   └── requirements.txt    # Python dependencies
│
├── frontend/
│   ├── index.html          # Main frontend UI
│   ├── app.js              # Frontend logic
│   └── styles.css          # Styling
│
└── venv/                   # Virtual environment (ignored in Git)
```

## ⚡ Installation
**Step 1 — Clone Your Fork**
```
git clone https://github.com/Panwar-Parikshit/Disaster_Relief.git
cd Disaster_Relief/disaster_relief_simulator_phase2
```

**Step 2 — Create a Virtual Environment**
```
python3 -m venv venv
source venv/bin/activate
```

**Step 3 — Install Dependencies**
```
pip install -r backend/requirements.txt
```

## 🧩 Database Setup
Run this command once to create your database and seed initial data:
```
python3 -c "import sqlite3, pathlib; db=sqlite3.connect('backend/db.sqlite3'); db.executescript(pathlib.Path('backend/seed.sql').read_text()); db.commit(); db.close()"
```
This will:
- Create `db.sqlite3`
- Create tables (`zones`, `edges`, `aid_requests`)
- Insert sample zones and edges (HQ, Gurugram, Noida, etc.)

## 🚀 Running the Application
```
python3 backend/app.py
```
Expected output:
```
 * Running on http://127.0.0.1:5000
```
Then open in your browser:  
👉 http://127.0.0.1:5000

## 🖥️ Frontend Usage
- Add new zones or select existing ones  
- Submit aid requests with resource type, severity, and population  
- View shortest path from HQ to selected zones  
- View bar graphs showing:
  - Priority of zones  
  - Resource allocation amounts  

## 🧰 Troubleshooting
| Problem | Cause | Fix |
|----------|--------|-----|
| `sqlite3 not found` | SQLite not installed | Use the Python one-liner above |
| `ModuleNotFoundError: flask` | Flask not installed | Run `pip install flask` |
| `ImportError: flask_cors` | Missing dependency | Run `pip install flask-cors` |
| `Port 5000 already in use` | Another app is using it | Change port in `app.py` → `app.run(port=5001)` |

## 👩‍💻 Contributors
| Name | Role | University |
|------|------|-------------|
| **Shubham Kumar** | Backend + Algorithm | Graphic Era (Deemed to be University) |
| **Parikshit Panwar** | Frontend + Integration | Graphic Era (Deemed to be University) |
| **Avni Negi** | Design & UI | Graphic Era (Deemed to be University) |
| **Jahnvi Sharma** | Documentation & Testing | Graphic Era (Deemed to be University) |

## 🏁 Summary
✅ Flask backend with REST APIs  
✅ SQLite database with seeded data  
✅ Dijkstra pathfinding for optimized routing  
✅ Frontend with dynamic graphs  
✅ Fully working Phase-2 implementation  

© 2025 Disaster Relief Resource Allocation System — Developed as part of the B.Tech CSE project at Graphic Era (Deemed to be University).
