# AIMonk TagTree — Full Stack Assignment

A full-stack Nested Tags Tree editor with React frontend, FastAPI backend, and SQLite database.

## Project Structure

```
aimonk-tagtree/
├── backend/
│   ├── main.py            # FastAPI app (GET/POST/PUT/DELETE /trees)
│   └── requirements.txt
├── frontend/
│   ├── index.html
│   ├── package.json
│   ├── vite.config.js
│   └── src/
│       ├── main.jsx
│       ├── App.jsx        # Main app, fetches & renders saved trees
│       └── components/
│           └── TagView.jsx # Recursive tag component
└── README.md
```

## Tech Stack

| Layer     | Tech                            |
|-----------|---------------------------------|
| Frontend  | React 18 + Vite                 |
| Backend   | FastAPI (Python)                |
| Database  | SQLite (via Python sqlite3)     |
| Styling   | Inline CSS (dark theme)         |

## Setup & Run

### Backend

```bash
cd backend
pip install -r requirements.txt
uvicorn main:app --reload --port 8000
```

API runs at **http://localhost:8000**

### Frontend

```bash
cd frontend
npm install
npm run dev
```

UI runs at **http://localhost:8080**

## API Endpoints

| Method | URL            | Description                    |
|--------|----------------|--------------------------------|
| GET    | /trees         | Get all saved tree records     |
| POST   | /trees         | Save a new tree hierarchy      |
| PUT    | /trees/{id}    | Update an existing tree        |
| DELETE | /trees/{id}    | Delete a tree record           |

## Features Implemented

### Frontend
- ✅ Recursive `TagView` component
- ✅ Collapsible tags with `v` / `>` toggle (including root)
- ✅ Editable `data` text fields, synced to internal state
- ✅ **Add Child** — replaces `data` field with a children array
- ✅ **Export** button — outputs clean JSON (name/children/data only) and saves/updates via REST API
- ✅ **Bonus**: Click tag name to rename inline (press Enter to confirm)
- ✅ Loads previously saved trees from backend on startup
- ✅ Multiple trees displayed stacked vertically
- ✅ PUT on existing trees, POST for new ones

### Backend
- ✅ FastAPI with CORS enabled
- ✅ SQLite database with `trees` table
- ✅ POST `/trees` — create new record
- ✅ GET `/trees` — return all records
- ✅ PUT `/trees/{id}` — update existing record
- ✅ Auto-creates DB on startup

## Database Schema

```sql
CREATE TABLE trees (
    id         INTEGER PRIMARY KEY AUTOINCREMENT,
    name       TEXT NOT NULL,
    tree_json  TEXT NOT NULL,       -- Full tree JSON stored as text
    created_at TIMESTAMP DEFAULT CURRENT_TIMESTAMP,
    updated_at TIMESTAMP DEFAULT CURRENT_TIMESTAMP
);
```

The tree hierarchy is stored as a JSON blob. This is the most suitable schema because:
- The tree is arbitrarily deep and variable
- JSON blob avoids complex recursive joins
- Easy to extend without migrations
