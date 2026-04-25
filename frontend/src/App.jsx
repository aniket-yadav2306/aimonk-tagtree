import { useState, useEffect } from "react";
import TagView from "./components/TagView";

const API_BASE = "http://localhost:8000";

function generateId() {
  return Math.random().toString(36).slice(2, 9);
}

function addIds(node) {
  if (!node._id) node._id = generateId();
  if (node.children) node.children = node.children.map(addIds);
  return node;
}

function cleanTree(node) {
  const out = { name: node.name };
  if ("data" in node && !("children" in node)) {
    out.data = node.data;
  } else if (node.children) {
    out.children = node.children.map(cleanTree);
  }
  return out;
}

const DEFAULT_TREE = addIds({
  name: "root",
  children: [
    {
      name: "child1",
      children: [
        { name: "child1-child1", data: "c1-c1 Hello" },
        { name: "child1-child2", data: "c1-c2 JS" },
      ],
    },
    { name: "child2", data: "c2 World" },
  ],
});

function TreeRecord({ record, onSave }) {
  const [tree, setTree] = useState(addIds(JSON.parse(JSON.stringify(record.tree))));
  const [exportStr, setExportStr] = useState("");
  const [saving, setSaving] = useState(false);
  const [saved, setSaved] = useState(false);

  const handleExport = async () => {
    const cleaned = cleanTree(tree);
    setExportStr(JSON.stringify(cleaned, null, 2));
    setSaving(true);
    setSaved(false);
    try {
      if (record.id) {
        await fetch(`${API_BASE}/trees/${record.id}`, {
          method: "PUT",
          headers: { "Content-Type": "application/json" },
          body: JSON.stringify({ tree: cleaned }),
        });
      } else {
        const res = await fetch(`${API_BASE}/trees`, {
          method: "POST",
          headers: { "Content-Type": "application/json" },
          body: JSON.stringify({ name: tree.name, tree: cleaned }),
        });
        const data = await res.json();
        onSave && onSave(data.id);
      }
      setSaved(true);
      setTimeout(() => setSaved(false), 3000);
    } catch (e) {
      console.error("Save failed:", e);
      alert("⚠️ Could not connect to backend. Is it running on port 8000?");
    } finally {
      setSaving(false);
    }
  };

  return (
    <div
      style={{
        marginBottom: 48,
        background: "rgba(15,20,35,0.85)",
        borderRadius: 14,
        border: "1px solid rgba(255,255,255,0.08)",
        padding: "20px 20px 24px",
        boxShadow: "0 8px 40px rgba(0,0,0,0.4)",
      }}
    >
      {record.id && (
        <div style={{ color: "#64748b", fontSize: 11, marginBottom: 10, fontFamily: "monospace" }}>
          Record #{record.id} · Last saved: {record.updated_at || "—"}
        </div>
      )}

      <TagView node={tree} onChange={setTree} depth={0} />

      <div style={{ marginTop: 16, display: "flex", alignItems: "center", gap: 14 }}>
        <button
          onClick={handleExport}
          disabled={saving}
          style={{
            background: saving ? "#334155" : "linear-gradient(135deg, #0ea5e9, #6366f1)",
            border: "none",
            color: "#fff",
            padding: "9px 26px",
            borderRadius: 7,
            cursor: saving ? "default" : "pointer",
            fontWeight: 700,
            fontSize: 13,
            fontFamily: "'Inter', sans-serif",
            letterSpacing: "0.05em",
            boxShadow: "0 2px 12px rgba(14,165,233,0.3)",
            transition: "opacity 0.15s",
          }}
        >
          {saving ? "Saving…" : saved ? "✓ Saved!" : "Export"}
        </button>
        {saved && (
          <span style={{ color: "#4ade80", fontSize: 12, fontWeight: 600 }}>
            Saved to database
          </span>
        )}
      </div>

      {exportStr && (
        <pre
          style={{
            marginTop: 16,
            background: "rgba(0,0,0,0.4)",
            border: "1px solid rgba(255,255,255,0.08)",
            borderRadius: 8,
            padding: "14px 16px",
            color: "#94a3b8",
            fontSize: 12,
            fontFamily: "'JetBrains Mono', monospace",
            overflowX: "auto",
            whiteSpace: "pre-wrap",
            wordBreak: "break-all",
          }}
        >
          {exportStr}
        </pre>
      )}
    </div>
  );
}

export default function App() {
  const [records, setRecords] = useState([]);
  const [localTree] = useState(DEFAULT_TREE);
  const [loading, setLoading] = useState(true);

  useEffect(() => {
    fetch(`${API_BASE}/trees`)
      .then((r) => r.json())
      .then((data) => {
        setRecords(data);
        setLoading(false);
      })
      .catch(() => setLoading(false));
  }, []);

  const handleNewSave = (id) => {
    fetch(`${API_BASE}/trees`)
      .then((r) => r.json())
      .then(setRecords);
  };

  return (
    <div
      style={{
        minHeight: "100vh",
        background: "linear-gradient(135deg, #0a0e1a 0%, #0d1b2e 50%, #0a0e1a 100%)",
        padding: "40px 24px",
        fontFamily: "'Inter', sans-serif",
      }}
    >
      {/* Header */}
      <div style={{ maxWidth: 820, margin: "0 auto 40px" }}>
        <div style={{ display: "flex", alignItems: "center", gap: 14, marginBottom: 6 }}>
          <div
            style={{
              width: 10,
              height: 10,
              borderRadius: "50%",
              background: "linear-gradient(135deg, #0ea5e9, #6366f1)",
              boxShadow: "0 0 12px #0ea5e9",
            }}
          />
          <h1
            style={{
              color: "#f1f5f9",
              fontSize: 28,
              fontWeight: 800,
              letterSpacing: "-0.03em",
              fontFamily: "'JetBrains Mono', monospace",
              margin: 0,
            }}
          >
            TagTree <span style={{ color: "#0ea5e9" }}>Manager</span>
          </h1>
        </div>
        <p style={{ color: "#475569", fontSize: 13, margin: 0, marginLeft: 24 }}>
          Nested tag hierarchy editor · FastAPI + React + SQLite
        </p>
      </div>

      <div style={{ maxWidth: 820, margin: "0 auto" }}>
        {loading ? (
          <div style={{ color: "#475569", textAlign: "center", padding: 40 }}>
            Loading saved trees…
          </div>
        ) : records.length > 0 ? (
          <>
            <div style={{ color: "#64748b", fontSize: 12, marginBottom: 20, fontFamily: "monospace" }}>
              {records.length} saved record{records.length > 1 ? "s" : ""} from database
            </div>
            {records.map((rec) => (
              <TreeRecord key={rec.id} record={rec} onSave={handleNewSave} />
            ))}
            <div
              style={{
                color: "#334155",
                fontSize: 12,
                textAlign: "center",
                margin: "32px 0 12px",
                fontFamily: "monospace",
              }}
            >
              — new unsaved tree below —
            </div>
            <TreeRecord record={{ tree: DEFAULT_TREE }} onSave={handleNewSave} />
          </>
        ) : (
          <TreeRecord record={{ tree: DEFAULT_TREE }} onSave={handleNewSave} />
        )}
      </div>
    </div>
  );
}
