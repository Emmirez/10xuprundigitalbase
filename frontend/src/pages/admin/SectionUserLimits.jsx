import React, { useState, useEffect } from "react";
import { DollarSign, Edit2, Save, X, TrendingUp, Users } from "lucide-react";
import api from "../../services/apiService";
import { Skel } from "./AdminShared";

export default function SectionUserLimits({
  darkMode,
  cardBg,
  textClr,
  muted,
  border,
  divLine,
  inputBg,
  showToast,
}) {
  const [users, setUsers] = useState([]);
  const [loading, setLoading] = useState(true);
  const [editingId, setEditingId] = useState(null);
  const [editValue, setEditValue] = useState("");

  const loadUsers = async () => {
    setLoading(true);
    try {
      const res = await api.get("/admin/users?limit=100");
      setUsers(res.data?.data || []);
    } catch (err) {
      console.error("Failed to load users:", err);
      showToast("Failed to load users", "error");
    } finally {
      setLoading(false);
    }
  };

  useEffect(() => {
    loadUsers();
  }, []);

  const updateLimit = async (userId, newLimit) => {
    if (newLimit < 0) {
      showToast("Limit cannot be negative", "error");
      return;
    }
    try {
      await api.patch(`/admin/users/${userId}/withdrawal-limit`, {
        limit: newLimit,
      });
      showToast("Withdrawal limit updated", "success");
      loadUsers();
      setEditingId(null);
    } catch (err) {
      showToast(
        err.response?.data?.message || "Failed to update limit",
        "error",
      );
    }
  };

  return (
    <div>
      <div style={{ marginBottom: 16 }}>
        <h2 style={{ color: textClr, fontSize: "1.2rem", fontWeight: 700 }}>
          User Withdrawal Limits
        </h2>
        <p style={{ color: muted, fontSize: "0.75rem", marginTop: 2 }}>
          Set custom daily withdrawal limits for individual users (default:
          $300)
        </p>
      </div>

      <div
        style={{
          background: cardBg,
          border: `1px solid ${border}`,
          borderRadius: 18,
          overflow: "hidden",
        }}
      >
        <div style={{ overflowX: "auto" }}>
          <div style={{ minWidth: 600 }}>
            <div
              style={{
                display: "grid",
                gridTemplateColumns: "2fr 2fr 120px 100px",
                gap: 12,
                padding: "12px 18px",
                color: muted,
                fontSize: "0.65rem",
                fontWeight: 700,
                borderBottom: `1px solid ${divLine}`,
              }}
            >
              <div>User</div>
              <div>Email</div>
              <div>Daily Limit ($)</div>
              <div>Actions</div>
            </div>

            {loading ? (
              Array.from({ length: 5 }).map((_, i) => (
                <div
                  key={i}
                  style={{
                    padding: "14px 18px",
                    borderBottom: `1px solid ${divLine}`,
                  }}
                >
                  <Skel h={12} dark={darkMode} />
                </div>
              ))
            ) : users.length === 0 ? (
              <div
                style={{ padding: "60px", textAlign: "center", color: muted }}
              >
                <Users size={48} style={{ marginBottom: 16, opacity: 0.5 }} />
                <div>No users found</div>
              </div>
            ) : (
              users.map((user) => (
                <div
                  key={user._id}
                  style={{
                    display: "grid",
                    gridTemplateColumns: "2fr 2fr 120px 100px",
                    gap: 12,
                    padding: "12px 18px",
                    borderBottom: `1px solid ${divLine}`,
                    alignItems: "center",
                  }}
                >
                  <div>
                    <div style={{ color: textClr, fontWeight: 600 }}>
                      {user.firstName} {user.lastName}
                    </div>
                    <div style={{ color: muted, fontSize: "0.68rem" }}>
                      @{user.username || "no username"}
                    </div>
                  </div>
                  <div style={{ color: textClr, fontSize: "0.8rem" }}>
                    {user.email}
                  </div>
                  <div>
                    {editingId === user._id ? (
                      <input
                        type="number"
                        value={editValue}
                        onChange={(e) => setEditValue(e.target.value)}
                        style={{
                          width: "100%",
                          padding: "6px 8px",
                          borderRadius: 8,
                          border: `1px solid ${border}`,
                          background: inputBg,
                          color: textClr,
                          fontSize: "0.8rem",
                        }}
                        autoFocus
                      />
                    ) : (
                      <span
                        style={{
                          color: "#f59e0b",
                          fontWeight: 600,
                          fontSize: "0.9rem",
                        }}
                      >
                        ${user.withdrawalLimit ?? 300}
                      </span>
                    )}
                  </div>
                  <div>
                    {editingId === user._id ? (
                      <div style={{ display: "flex", gap: 6 }}>
                        <button
                          onClick={() =>
                            updateLimit(user._id, parseFloat(editValue))
                          }
                          style={{
                            padding: "4px 8px",
                            borderRadius: 6,
                            border: "none",
                            background: "#34d399",
                            color: "#fff",
                            cursor: "pointer",
                          }}
                          title="Save"
                        >
                          <Save size={12} />
                        </button>
                        <button
                          onClick={() => setEditingId(null)}
                          style={{
                            padding: "4px 8px",
                            borderRadius: 6,
                            border: `1px solid ${border}`,
                            background: "transparent",
                            color: muted,
                            cursor: "pointer",
                          }}
                          title="Cancel"
                        >
                          <X size={12} />
                        </button>
                      </div>
                    ) : (
                      <button
                        onClick={() => {
                          setEditingId(user._id);
                          setEditValue(
                            user.withdrawalLimit?.toString() || "300",
                          );
                        }}
                        style={{
                          padding: "4px 8px",
                          borderRadius: 6,
                          border: `1px solid ${border}`,
                          background: "transparent",
                          cursor: "pointer",
                          color: "#f59e0b",
                        }}
                        title="Edit Limit"
                      >
                        <Edit2 size={12} />
                      </button>
                    )}
                  </div>
                </div>
              ))
            )}
          </div>
        </div>
      </div>
    </div>
  );
}
