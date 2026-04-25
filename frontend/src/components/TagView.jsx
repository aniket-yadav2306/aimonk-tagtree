import { useState, useRef, useEffect } from "react";

function generateId() {
  return Math.random().toString(36).slice(2, 9);
}

function TagView({ node, onChange, depth = 0 }) {
  const [collapsed, setCollapsed] = useState(false);
  const [editingName, setEditingName] = useState(false);
  const [nameInput, setNameInput] = useState(node.name);
  const nameRef = useRef(null);

  useEffect(() => {
    if (editingName && nameRef.current) nameRef.current.focus();
  }, [editingName]);

  // ✅ Fix #4a: Deep clone to avoid mutation side-effects
  const handleAddChild = () => {
    const updated = JSON.parse(JSON.stringify(node));
    const newChild = { _id: generateId(), name: "New Child", data: "Data" };
    delete updated.data;
    updated.children = [...(updated.children || []), newChild];
    onChange(updated);
  };

  const handleDataChange = (val) => {
    onChange({ ...node, data: val });
  };

  const handleChildChange = (idx, updatedChild) => {
    const newChildren = node.children.map((c, i) => (i === idx ? updatedChild : c));
    onChange({ ...node, children: newChildren });
  };

  const handleNameKeyDown = (e) => {
    if (e.key === "Enter") {
      onChange({ ...node, name: nameInput });
      setEditingName(false);
    }
    if (e.key === "Escape") {
      setNameInput(node.name);
      setEditingName(false);
    }
  };

  // ✅ Fix #2: Depth-based blue shades matching PDF screenshot style
  const depthColors = ["#2196f3", "#1976d2", "#1565c0", "#0d47a1"];
  const headerBg = depthColors[Math.min(depth, depthColors.length - 1)];

  return (
    <div
      className="tag-node"
      style={{
        marginLeft: depth > 0 ? 20 : 0,
        marginBottom: 6,
        border: "1px solid rgba(255,255,255,0.12)",
        borderRadius: 8,
        overflow: "hidden",
        boxShadow: `0 2px 12px rgba(0,0,0,0.18)`,
        background: "rgba(18,24,38,0.7)",
      }}
    >
      {/* Header */}
      <div
        style={{
          display: "flex",
          alignItems: "center",
          gap: 8,
          padding: "6px 10px",
          background: headerBg,
          cursor: "default",
        }}
      >
        <button
          onClick={() => setCollapsed((c) => !c)}
          style={{
            background: "rgba(0,0,0,0.25)",
            border: "none",
            color: "#fff",
            width: 28,
            height: 28,
            borderRadius: 5,
            cursor: "pointer",
            fontSize: 13,
            fontWeight: 700,
            fontFamily: "monospace",
            flexShrink: 0,
            display: "flex",
            alignItems: "center",
            justifyContent: "center",
            transition: "background 0.15s",
          }}
          title={collapsed ? "Expand" : "Collapse"}
        >
          {collapsed ? ">" : "v"}
        </button>

        {editingName ? (
          <input
            ref={nameRef}
            value={nameInput}
            onChange={(e) => setNameInput(e.target.value)}
            onKeyDown={handleNameKeyDown}
            onBlur={() => {
              onChange({ ...node, name: nameInput });
              setEditingName(false);
            }}
            style={{
              flex: 1,
              background: "rgba(255,255,255,0.15)",
              border: "1px solid rgba(255,255,255,0.4)",
              borderRadius: 4,
              color: "#fff",
              padding: "2px 8px",
              fontSize: 14,
              fontWeight: 600,
              fontFamily: "'JetBrains Mono', monospace",
              outline: "none",
            }}
          />
        ) : (
          <span
            onClick={() => { setEditingName(true); setNameInput(node.name); }}
            style={{
              flex: 1,
              color: "#fff",
              fontWeight: 700,
              fontSize: 14,
              fontFamily: "'JetBrains Mono', monospace",
              cursor: "text",
              userSelect: "none",
              letterSpacing: "0.02em",
            }}
            title="Click to rename"
          >
            {node.name}
          </span>
        )}

        <button
          onClick={handleAddChild}
          style={{
            background: "rgba(255,255,255,0.18)",
            border: "1px solid rgba(255,255,255,0.3)",
            color: "#fff",
            padding: "4px 14px",
            borderRadius: 5,
            cursor: "pointer",
            fontSize: 12,
            fontWeight: 600,
            fontFamily: "'Inter', sans-serif",
            letterSpacing: "0.04em",
            whiteSpace: "nowrap",
            transition: "background 0.15s",
            flexShrink: 0,
          }}
          onMouseOver={(e) => (e.currentTarget.style.background = "rgba(255,255,255,0.3)")}
          onMouseOut={(e) => (e.currentTarget.style.background = "rgba(255,255,255,0.18)")}
        >
          Add Child
        </button>
      </div>

      {/* Body */}
      {!collapsed && (
        <div style={{ padding: "8px 12px" }}>
          {"data" in node && !("children" in node) && (
            <div style={{ display: "flex", alignItems: "center", gap: 10, padding: "4px 0" }}>
              <span
                style={{
                  color: "#7dd3fc",
                  fontSize: 11,
                  fontWeight: 700,
                  fontFamily: "monospace",
                  textTransform: "uppercase",
                  letterSpacing: "0.1em",
                  minWidth: 32,
                }}
              >
                Data
              </span>
              <input
                type="text"
                value={node.data}
                onChange={(e) => handleDataChange(e.target.value)}
                style={{
                  background: "rgba(255,255,255,0.07)",
                  border: "1px solid rgba(255,255,255,0.15)",
                  borderRadius: 5,
                  color: "#e2e8f0",
                  padding: "5px 10px",
                  fontSize: 13,
                  fontFamily: "'JetBrains Mono', monospace",
                  width: 220,
                  outline: "none",
                  transition: "border-color 0.15s",
                }}
                onFocus={(e) => (e.target.style.borderColor = "rgba(125,211,252,0.5)")}
                onBlur={(e) => (e.target.style.borderColor = "rgba(255,255,255,0.15)")}
              />
            </div>
          )}

          {node.children &&
            node.children.map((child, idx) => (
              <TagView
                key={child._id || idx}
                node={child}
                onChange={(updated) => handleChildChange(idx, updated)}
                depth={depth + 1}
              />
            ))}
        </div>
      )}
    </div>
  );
}

export default TagView;
