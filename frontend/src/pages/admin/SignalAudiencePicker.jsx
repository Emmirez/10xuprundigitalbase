// frontend/src/pages/admin/SignalAudiencePicker.jsx
import React, { useEffect, useRef, useState } from "react";
import { Users, User, Search, X, Check } from "lucide-react";
import api from "../../services/apiService";

/**
 * Choose who sees a signal: all users, or specific users.
 * Props:
 *  audience: "all" | "users"
 *  users: [{ _id, firstName, lastName, email }]
 *  onChange({ audience, users })
 */
export default function SignalAudiencePicker({
  audience,
  users,
  onChange,
  cardBg,
  textClr,
  muted,
  border,
  inputBg,
}) {
  const [q, setQ] = useState("");
  const [results, setResults] = useState([]);
  const [searching, setSearching] = useState(false);
  const timer = useRef(null);
  const boxRef = useRef(null);

  // Debounced search
  useEffect(() => {
    clearTimeout(timer.current);
    if (q.trim().length < 2) {
      setResults([]);
      return;
    }
    timer.current = setTimeout(async () => {
      setSearching(true);
      try {
        const res = await api.get(
          `/admin/users/search?search=${encodeURIComponent(q.trim())}&limit=8`,
        );
        setResults(res.data?.data || []);
      } catch {
        setResults([]);
      } finally {
        setSearching(false);
      }
    }, 300);
    return () => clearTimeout(timer.current);
  }, [q]);

  // Close results when clicking outside
  useEffect(() => {
    const close = (e) => {
      if (boxRef.current && !boxRef.current.contains(e.target)) setResults([]);
    };
    document.addEventListener("mousedown", close);
    return () => document.removeEventListener("mousedown", close);
  }, []);

  const selectedIds = new Set(users.map((u) => u._id));

  const toggleUser = (u) => {
    const next = selectedIds.has(u._id)
      ? users.filter((x) => x._id !== u._id)
      : [...users, u];
    onChange({ audience, users: next });
  };

  const tab = (key, label, Icon) => {
    const active = audience === key;
    return (
      <button
        type="button"
        onClick={() => onChange({ audience: key, users })}
        style={{
          flex: 1,
          display: "flex",
          alignItems: "center",
          justifyContent: "center",
          gap: 6,
          padding: "9px 10px",
          borderRadius: 10,
          border: "none",
          background: active ? "linear-gradient(135deg,#f59e0b,#d97706)" : "transparent",
          color: active ? "#fff" : muted,
          fontSize: "0.78rem",
          fontWeight: 700,
          cursor: "pointer",
        }}
      >
        <Icon size={14} /> {label}
      </button>
    );
  };

  return (
    <div
      style={{
        marginBottom: 12,
        padding: 14,
        borderRadius: 14,
        border: `1px solid ${border}`,
      }}
    >
      <label
        style={{
          color: muted,
          fontSize: "0.7rem",
          fontWeight: 600,
          display: "block",
          marginBottom: 8,
        }}
      >
        Send To
      </label>

      <div
        style={{
          display: "flex",
          gap: 4,
          padding: 4,
          borderRadius: 12,
          border: `1px solid ${border}`,
          background: inputBg,
        }}
      >
        {tab("all", "All users", Users)}
        {tab("users", "Specific users", User)}
      </div>

      {audience === "users" && (
        <div style={{ marginTop: 12 }} ref={boxRef}>
          {/* Selected chips */}
          {users.length > 0 && (
            <div style={{ display: "flex", flexWrap: "wrap", gap: 6, marginBottom: 10 }}>
              {users.map((u) => (
                <span
                  key={u._id}
                  style={{
                    display: "inline-flex",
                    alignItems: "center",
                    gap: 6,
                    padding: "4px 6px 4px 10px",
                    borderRadius: 99,
                    background: "rgba(245,158,11,0.12)",
                    border: "1px solid rgba(245,158,11,0.3)",
                    color: textClr,
                    fontSize: "0.72rem",
                    fontWeight: 600,
                  }}
                >
                  {[u.firstName, u.lastName].filter(Boolean).join(" ") || u.email}
                  <button
                    type="button"
                    onClick={() => toggleUser(u)}
                    style={{
                      display: "flex",
                      border: "none",
                      background: "rgba(0,0,0,0.15)",
                      borderRadius: "50%",
                      padding: 2,
                      cursor: "pointer",
                      color: textClr,
                    }}
                  >
                    <X size={11} />
                  </button>
                </span>
              ))}
            </div>
          )}

          {/* Search */}
          <div style={{ position: "relative" }}>
            <Search size={14} color={muted} style={{ position: "absolute", left: 11, top: 11 }} />
            <input
              value={q}
              onChange={(e) => setQ(e.target.value)}
              placeholder="Search by name or email…"
              style={{
                width: "100%",
                padding: "9px 11px 9px 32px",
                borderRadius: 12,
                border: `1px solid ${border}`,
                background: inputBg,
                color: textClr,
                fontSize: "0.82rem",
                boxSizing: "border-box",
                outline: "none",
              }}
            />
            {(results.length > 0 || searching) && (
              <div
                style={{
                  position: "absolute",
                  top: "calc(100% + 6px)",
                  left: 0,
                  right: 0,
                  zIndex: 30,
                  background: cardBg,
                  border: `1px solid ${border}`,
                  borderRadius: 12,
                  boxShadow: "0 12px 30px rgba(0,0,0,0.25)",
                  maxHeight: 240,
                  overflowY: "auto",
                }}
              >
                {searching && (
                  <div style={{ padding: 10, color: muted, fontSize: "0.75rem" }}>
                    Searching…
                  </div>
                )}
                {results.map((u) => {
                  const on = selectedIds.has(u._id);
                  return (
                    <button
                      key={u._id}
                      type="button"
                      onClick={() => toggleUser(u)}
                      style={{
                        display: "flex",
                        width: "100%",
                        alignItems: "center",
                        justifyContent: "space-between",
                        gap: 8,
                        padding: "9px 12px",
                        border: "none",
                        borderBottom: `1px solid ${border}`,
                        background: on ? "rgba(245,158,11,0.08)" : "transparent",
                        textAlign: "left",
                        cursor: "pointer",
                      }}
                    >
                      <span>
                        <span style={{ color: textClr, fontWeight: 600, fontSize: "0.8rem" }}>
                          {u.firstName} {u.lastName}
                        </span>
                        <br />
                        <span style={{ color: muted, fontSize: "0.7rem" }}>{u.email}</span>
                      </span>
                      {on && <Check size={16} color="#f59e0b" />}
                    </button>
                  );
                })}
              </div>
            )}
          </div>

          <div style={{ color: muted, fontSize: "0.65rem", marginTop: 8 }}>
            {users.length
              ? `Only ${users.length} selected user${users.length > 1 ? "s" : ""} will see this signal and get a notification.`
              : "Search and select at least one user."}
          </div>
        </div>
      )}
    </div>
  );
}