from fastapi import FastAPI, HTTPException
from fastapi.middleware.cors import CORSMiddleware
from pydantic import BaseModel
from typing import Any, Optional
import sqlite3
import json
import os

app = FastAPI(title="TagTree API")

app.add_middleware(
    CORSMiddleware,
    allow_origins=["*"],
    allow_methods=["*"],
    allow_headers=["*"],
)

DB_PATH = "tagtree.db"

def get_db():
    conn = sqlite3.connect(DB_PATH)
    conn.row_factory = sqlite3.Row
    return conn

def init_db():
    conn = get_db()
    conn.execute("""
        CREATE TABLE IF NOT EXISTS trees (
            id INTEGER PRIMARY KEY AUTOINCREMENT,
            name TEXT NOT NULL,
            tree_json TEXT NOT NULL,
            created_at TIMESTAMP DEFAULT CURRENT_TIMESTAMP,
            updated_at TIMESTAMP DEFAULT CURRENT_TIMESTAMP
        )
    """)
    conn.commit()
    conn.close()

init_db()

class TreePayload(BaseModel):
    name: str
    tree: Any

class TreeUpdatePayload(BaseModel):
    tree: Any

@app.get("/trees")
def get_trees():
    conn = get_db()
    rows = conn.execute("SELECT id, name, tree_json, created_at, updated_at FROM trees ORDER BY created_at DESC").fetchall()
    conn.close()
    return [{"id": r["id"], "name": r["name"], "tree": json.loads(r["tree_json"]), "created_at": r["created_at"], "updated_at": r["updated_at"]} for r in rows]

@app.post("/trees", status_code=201)
def create_tree(payload: TreePayload):
    conn = get_db()
    cur = conn.execute(
        "INSERT INTO trees (name, tree_json) VALUES (?, ?)",
        (payload.name, json.dumps(payload.tree))
    )
    conn.commit()
    tree_id = cur.lastrowid
    conn.close()
    return {"id": tree_id, "name": payload.name, "tree": payload.tree}

@app.put("/trees/{tree_id}")
def update_tree(tree_id: int, payload: TreeUpdatePayload):
    conn = get_db()
    row = conn.execute("SELECT id FROM trees WHERE id = ?", (tree_id,)).fetchone()
    if not row:
        conn.close()
        raise HTTPException(status_code=404, detail="Tree not found")
    conn.execute(
        "UPDATE trees SET tree_json = ?, updated_at = CURRENT_TIMESTAMP WHERE id = ?",
        (json.dumps(payload.tree), tree_id)
    )
    conn.commit()
    conn.close()
    return {"id": tree_id, "tree": payload.tree}

@app.delete("/trees/{tree_id}")
def delete_tree(tree_id: int):
    conn = get_db()
    conn.execute("DELETE FROM trees WHERE id = ?", (tree_id,))
    conn.commit()
    conn.close()
    return {"message": "Deleted"}
