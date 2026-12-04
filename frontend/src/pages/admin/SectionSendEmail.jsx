import React, { useEffect, useRef, useState, useCallback } from "react";
import {
  Mail,
  Search,
  Send,
  X,
  CheckCircle2,
  XCircle,
  ChevronDown,
  ChevronUp,
  User as UserIcon,
  Loader2,
  Trash2,
} from "lucide-react";
import api from "../../services/apiService";

const SUBJECT_MAX = 150;
const MESSAGE_MAX = 5000;

const QUICK_TEMPLATES = [
  {
    label: "KYC reminder",
    subject: "Complete your identity verification",
    message:
      "We noticed your identity verification (KYC) is not complete yet.\n\nPlease log in to your dashboard and upload your documents so you can enjoy full access to deposits, withdrawals and trading.\n\nIt only takes a few minutes.",
  },
  {
    label: "Deposit received",
    subject: "Your deposit has been received",
    message:
      "Good news! We have received your deposit and it has been credited to your account.\n\nYou can now start trading from your dashboard.",
  },
  {
    label: "Withdrawal processed",
    subject: "Your withdrawal has been processed",
    message:
      "Your withdrawal request has been processed successfully. Depending on your payment method, the funds should arrive shortly.\n\nThank you for trading with us.",
  },
];

const fmtDate = (d) =>
  new Date(d).toLocaleString(undefined, {
    day: "numeric",
    month: "short",
    year: "numeric",
    hour: "2-digit",
    minute: "2-digit",
  });

export default function SectionSendEmail({
  darkMode,
  cardBg,
  textClr,
  muted,
  border,
  inputBg,
  showToast,
}) {
  // ── Compose state
  const [query, setQuery] = useState("");
  const [results, setResults] = useState([]);
  const [searching, setSearching] = useState(false);
  const [dropOpen, setDropOpen] = useState(false);
  const [selected, setSelected] = useState(null);
  const [subject, setSubject] = useState("");
  const [message, setMessage] = useState("");
  const [confirmOpen, setConfirmOpen] = useState(false);
  const [sending, setSending] = useState(false);
  const boxRef = useRef(null);

  // ── History state
  const [history, setHistory] = useState([]);
  const [hPage, setHPage] = useState(1);
  const [hPages, setHPages] = useState(1);
  const [hLoading, setHLoading] = useState(true);
  const [openId, setOpenId] = useState(null);
  const [delTarget, setDelTarget] = useState(null); // history item waiting for delete confirm
  const [deleting, setDeleting] = useState(false);

  const gold = "#f59e0b";
  const lStyle = {
    color: muted,
    fontSize: "0.7rem",
    fontWeight: 600,
    textTransform: "uppercase",
    letterSpacing: "0.06em",
    display: "block",
    marginBottom: 6,
  };
  const inputStyle = {
    width: "100%",
    padding: "11px 14px",
    borderRadius: 12,
    border: `1px solid ${border}`,
    background: inputBg,
    color: textClr,
    fontSize: "0.88rem",
    boxSizing: "border-box",
    fontFamily: "inherit",
    outline: "none",
  };

  // ── User search (debounced)
  useEffect(() => {
    if (selected) return;
    const q = query.trim();
    if (q.length < 2) {
      setResults([]);
      return;
    }
    setSearching(true);
    const timer = setTimeout(async () => {
      try {
        const params = new URLSearchParams({ page: 1, limit: 8, search: q });
        const res = await api.get(`/admin/users?${params}`);
        setResults(res.data?.data || []);
        setDropOpen(true);
      } catch {
        setResults([]);
      } finally {
        setSearching(false);
      }
    }, 350);
    return () => clearTimeout(timer);
  }, [query, selected]);

  // close dropdown on outside click
  useEffect(() => {
    const onDown = (e) => {
      if (boxRef.current && !boxRef.current.contains(e.target)) setDropOpen(false);
    };
    document.addEventListener("mousedown", onDown);
    return () => document.removeEventListener("mousedown", onDown);
  }, []);

  // ── History
  const loadHistory = useCallback(async (page = 1) => {
    setHLoading(true);
    try {
      const res = await api.get(`/admin/emails?page=${page}&limit=10`);
      setHistory(res.data?.data?.emails || []);
      setHPages(res.data?.data?.pagination?.pages || 1);
      setHPage(page);
    } catch {
      setHistory([]);
    } finally {
      setHLoading(false);
    }
  }, []);

  useEffect(() => {
    loadHistory(1);
  }, [loadHistory]);

  const deleteEmail = async () => {
    if (!delTarget) return;
    setDeleting(true);
    try {
      await api.delete(`/admin/emails/${delTarget._id}`);
      showToast("Email removed from history");
      setDelTarget(null);
      if (openId === delTarget._id) setOpenId(null);
      // Go back a page if this was the last item on it
      const page = history.length === 1 && hPage > 1 ? hPage - 1 : hPage;
      loadHistory(page);
    } catch (err) {
      showToast(err.response?.data?.message || "Could not delete", "error");
    } finally {
      setDeleting(false);
    }
  };

  const canSend =
    selected && subject.trim().length >= 3 && message.trim().length >= 5 && !sending;

  const send = async () => {
    if (!canSend) return;
    setSending(true);
    try {
      await api.post("/admin/emails", {
        userId: selected._id,
        subject: subject.trim(),
        message: message.trim(),
      });
      showToast(`Email sent to ${selected.email}`);
      setConfirmOpen(false);
      setSubject("");
      setMessage("");
      setSelected(null);
      setQuery("");
      loadHistory(1);
    } catch (err) {
      showToast(err.response?.data?.message || "Email could not be sent", "error");
      setConfirmOpen(false);
      loadHistory(1);
    } finally {
      setSending(false);
    }
  };

  const fullName = (u) => `${u.firstName || ""} ${u.lastName || ""}`.trim() || u.username || u.email;

  return (
    <div>
      {/* Header */}
      <div style={{ display: "flex", alignItems: "center", gap: 12, marginBottom: 18 }}>
        <div
          style={{
            width: 42,
            height: 42,
            borderRadius: 12,
            background: "rgba(245,158,11,0.12)",
            border: "1px solid rgba(245,158,11,0.3)",
            display: "flex",
            alignItems: "center",
            justifyContent: "center",
            flexShrink: 0,
          }}
        >
          <Mail style={{ width: 20, height: 20, color: gold }} />
        </div>
        <div>
          <div style={{ color: textClr, fontWeight: 800, fontSize: "1.1rem" }}>Send Email</div>
          <div style={{ color: muted, fontSize: "0.78rem" }}>
            Email one user from your no-reply address. It arrives in your branded template.
          </div>
        </div>
      </div>

      {/* Compose card */}
      <div
        style={{
          background: cardBg,
          border: `1px solid ${border}`,
          borderRadius: 18,
          padding: 20,
          marginBottom: 22,
        }}
      >
        {/* Recipient */}
        <label style={lStyle}>To *</label>
        <div ref={boxRef} style={{ position: "relative", marginBottom: 16 }}>
          {selected ? (
            <div
              style={{
                display: "flex",
                alignItems: "center",
                gap: 10,
                padding: "9px 12px",
                borderRadius: 12,
                border: "1px solid rgba(245,158,11,0.4)",
                background: "rgba(245,158,11,0.07)",
              }}
            >
              <div
                style={{
                  width: 30,
                  height: 30,
                  borderRadius: "50%",
                  background: "linear-gradient(135deg,#d97706,#f59e0b)",
                  color: "#020617",
                  fontWeight: 800,
                  fontSize: "0.75rem",
                  display: "flex",
                  alignItems: "center",
                  justifyContent: "center",
                  flexShrink: 0,
                }}
              >
                {(selected.firstName?.[0] || selected.email[0]).toUpperCase()}
              </div>
              <div style={{ minWidth: 0, flex: 1 }}>
                <div style={{ color: textClr, fontWeight: 700, fontSize: "0.85rem" }}>
                  {fullName(selected)}
                </div>
                <div
                  style={{
                    color: muted,
                    fontSize: "0.75rem",
                    overflow: "hidden",
                    textOverflow: "ellipsis",
                    whiteSpace: "nowrap",
                  }}
                >
                  {selected.email}
                </div>
              </div>
              <button
                type="button"
                onClick={() => {
                  setSelected(null);
                  setQuery("");
                }}
                aria-label="Change user"
                style={{
                  background: "transparent",
                  border: "none",
                  color: muted,
                  cursor: "pointer",
                  padding: 4,
                  display: "flex",
                }}
              >
                <X style={{ width: 16, height: 16 }} />
              </button>
            </div>
          ) : (
            <>
              <div style={{ position: "relative" }}>
                <Search
                  style={{
                    position: "absolute",
                    left: 13,
                    top: "50%",
                    transform: "translateY(-50%)",
                    width: 15,
                    height: 15,
                    color: muted,
                  }}
                />
                <input
                  value={query}
                  onChange={(e) => setQuery(e.target.value)}
                  onFocus={() => results.length && setDropOpen(true)}
                  placeholder="Search by name, email or username…"
                  style={{ ...inputStyle, paddingLeft: 38 }}
                />
                {searching && (
                  <Loader2
                    style={{
                      position: "absolute",
                      right: 13,
                      top: "50%",
                      marginTop: -8,
                      width: 16,
                      height: 16,
                      color: gold,
                      animation: "spin 1s linear infinite",
                    }}
                  />
                )}
              </div>
              {dropOpen && query.trim().length >= 2 && (
                <div
                  style={{
                    position: "absolute",
                    top: "calc(100% + 6px)",
                    left: 0,
                    right: 0,
                    zIndex: 30,
                    background: darkMode ? "#0f172a" : "#ffffff",
                    border: `1px solid ${border}`,
                    borderRadius: 14,
                    boxShadow: "0 16px 40px rgba(0,0,0,0.35)",
                    maxHeight: 300,
                    overflowY: "auto",
                    padding: 6,
                  }}
                >
                  {results.length === 0 && !searching ? (
                    <div style={{ color: muted, fontSize: "0.8rem", padding: "12px 10px" }}>
                      No users found
                    </div>
                  ) : (
                    results.map((u) => (
                      <button
                        key={u._id}
                        type="button"
                        onClick={() => {
                          setSelected(u);
                          setDropOpen(false);
                        }}
                        style={{
                          width: "100%",
                          display: "flex",
                          alignItems: "center",
                          gap: 10,
                          padding: "9px 10px",
                          borderRadius: 10,
                          border: "none",
                          background: "transparent",
                          cursor: "pointer",
                          textAlign: "left",
                        }}
                        onMouseEnter={(e) =>
                          (e.currentTarget.style.background = "rgba(245,158,11,0.08)")
                        }
                        onMouseLeave={(e) => (e.currentTarget.style.background = "transparent")}
                      >
                        <UserIcon style={{ width: 15, height: 15, color: gold, flexShrink: 0 }} />
                        <div style={{ minWidth: 0 }}>
                          <div style={{ color: textClr, fontSize: "0.83rem", fontWeight: 600 }}>
                            {fullName(u)}
                          </div>
                          <div
                            style={{
                              color: muted,
                              fontSize: "0.72rem",
                              overflow: "hidden",
                              textOverflow: "ellipsis",
                              whiteSpace: "nowrap",
                            }}
                          >
                            {u.email}
                          </div>
                        </div>
                      </button>
                    ))
                  )}
                </div>
              )}
            </>
          )}
        </div>

        {/* Quick templates */}
        <label style={lStyle}>Quick start (optional)</label>
        <div style={{ display: "flex", flexWrap: "wrap", gap: 8, marginBottom: 16 }}>
          {QUICK_TEMPLATES.map((tpl) => (
            <button
              key={tpl.label}
              type="button"
              onClick={() => {
                setSubject(tpl.subject);
                setMessage(tpl.message);
              }}
              style={{
                padding: "6px 12px",
                borderRadius: 99,
                border: `1px solid ${border}`,
                background: "transparent",
                color: muted,
                fontSize: "0.75rem",
                cursor: "pointer",
              }}
            >
              {tpl.label}
            </button>
          ))}
        </div>

        {/* Subject */}
        <label style={lStyle}>Subject *</label>
        <input
          value={subject}
          onChange={(e) => setSubject(e.target.value.slice(0, SUBJECT_MAX))}
          placeholder="e.g. Your account update"
          style={{ ...inputStyle, marginBottom: 4 }}
        />
        <div style={{ color: muted, fontSize: "0.68rem", textAlign: "right", marginBottom: 14 }}>
          {subject.length}/{SUBJECT_MAX}
        </div>

        {/* Message */}
        <label style={lStyle}>Message *</label>
        <textarea
          value={message}
          onChange={(e) => setMessage(e.target.value.slice(0, MESSAGE_MAX))}
          rows={8}
          placeholder={"Write your message here.\n\nThe email starts with \"Hello <first name>,\" and ends with your team signature automatically."}
          style={{ ...inputStyle, resize: "vertical", lineHeight: 1.6, marginBottom: 4 }}
        />
        <div style={{ color: muted, fontSize: "0.68rem", textAlign: "right", marginBottom: 16 }}>
          {message.length}/{MESSAGE_MAX}
        </div>

        <button
          type="button"
          onClick={() => canSend && setConfirmOpen(true)}
          disabled={!canSend}
          className="gold-btn"
          style={{
            width: "100%",
            display: "flex",
            alignItems: "center",
            justifyContent: "center",
            gap: 8,
            padding: "12px",
            borderRadius: 12,
            border: "none",
            fontSize: "0.9rem",
            cursor: canSend ? "pointer" : "not-allowed",
            opacity: canSend ? 1 : 0.5,
          }}
        >
          <Send style={{ width: 16, height: 16 }} />
          Review & Send
        </button>
      </div>

      {/* History */}
      <div
        style={{
          background: cardBg,
          border: `1px solid ${border}`,
          borderRadius: 18,
          padding: 20,
        }}
      >
        <div style={{ color: textClr, fontWeight: 700, fontSize: "0.95rem", marginBottom: 12 }}>
          Sent emails
        </div>
        {hLoading ? (
          <div style={{ color: muted, fontSize: "0.82rem", padding: "10px 0" }}>Loading…</div>
        ) : history.length === 0 ? (
          <div style={{ color: muted, fontSize: "0.82rem", padding: "10px 0" }}>
            No emails sent yet.
          </div>
        ) : (
          <div style={{ display: "flex", flexDirection: "column", gap: 8 }}>
            {history.map((h) => {
              const open = openId === h._id;
              const ok = h.status === "sent";
              return (
                <div
                  key={h._id}
                  style={{
                    border: `1px solid ${border}`,
                    borderRadius: 12,
                    overflow: "hidden",
                  }}
                >
                  <div style={{ display: "flex", alignItems: "center" }}>
                  <button
                    type="button"
                    onClick={() => setOpenId(open ? null : h._id)}
                    style={{
                      flex: 1,
                      minWidth: 0,
                      display: "flex",
                      alignItems: "center",
                      gap: 10,
                      padding: "11px 12px",
                      background: "transparent",
                      border: "none",
                      cursor: "pointer",
                      textAlign: "left",
                    }}
                  >
                    {ok ? (
                      <CheckCircle2 style={{ width: 16, height: 16, color: "#34d399", flexShrink: 0 }} />
                    ) : (
                      <XCircle style={{ width: 16, height: 16, color: "#f87171", flexShrink: 0 }} />
                    )}
                    <div style={{ minWidth: 0, flex: 1 }}>
                      <div
                        style={{
                          color: textClr,
                          fontSize: "0.83rem",
                          fontWeight: 600,
                          overflow: "hidden",
                          textOverflow: "ellipsis",
                          whiteSpace: "nowrap",
                        }}
                      >
                        {h.subject}
                      </div>
                      <div
                        style={{
                          color: muted,
                          fontSize: "0.72rem",
                          overflow: "hidden",
                          textOverflow: "ellipsis",
                          whiteSpace: "nowrap",
                        }}
                      >
                        {h.toName ? `${h.toName} · ` : ""}
                        {h.to} · {fmtDate(h.createdAt)}
                      </div>
                    </div>
                    {open ? (
                      <ChevronUp style={{ width: 16, height: 16, color: muted, flexShrink: 0 }} />
                    ) : (
                      <ChevronDown style={{ width: 16, height: 16, color: muted, flexShrink: 0 }} />
                    )}
                  </button>
                  <button
                    type="button"
                    title="Delete from history"
                    onClick={() => setDelTarget(h)}
                    style={{
                      width: 32,
                      height: 32,
                      marginRight: 8,
                      flexShrink: 0,
                      display: "flex",
                      alignItems: "center",
                      justifyContent: "center",
                      borderRadius: 9,
                      border: "1px solid rgba(248,113,113,0.25)",
                      background: "rgba(248,113,113,0.08)",
                      color: "#f87171",
                      cursor: "pointer",
                    }}
                  >
                    <Trash2 style={{ width: 14, height: 14 }} />
                  </button>
                  </div>
                  {open && (
                    <div
                      style={{
                        padding: "0 14px 14px 38px",
                        color: muted,
                        fontSize: "0.8rem",
                        lineHeight: 1.6,
                        whiteSpace: "pre-wrap",
                        wordBreak: "break-word",
                      }}
                    >
                      {h.message}
                      {!ok && h.error && (
                        <div style={{ color: "#f87171", marginTop: 8, fontSize: "0.72rem" }}>
                          Failed: {h.error}
                        </div>
                      )}
                      {h.sentBy && (
                        <div style={{ marginTop: 8, fontSize: "0.7rem" }}>
                          Sent by {h.sentBy.firstName} {h.sentBy.lastName}
                        </div>
                      )}
                    </div>
                  )}
                </div>
              );
            })}
          </div>
        )}

        {hPages > 1 && (
          <div style={{ display: "flex", justifyContent: "center", gap: 8, marginTop: 14 }}>
            {[...Array(hPages)].map((_, i) => (
              <button
                key={i}
                type="button"
                onClick={() => loadHistory(i + 1)}
                style={{
                  minWidth: 32,
                  height: 32,
                  borderRadius: 8,
                  border: `1px solid ${hPage === i + 1 ? gold : border}`,
                  background: hPage === i + 1 ? "rgba(245,158,11,0.12)" : "transparent",
                  color: hPage === i + 1 ? gold : muted,
                  fontSize: "0.78rem",
                  fontWeight: 600,
                  cursor: "pointer",
                }}
              >
                {i + 1}
              </button>
            ))}
          </div>
        )}
      </div>

      {/* Confirm modal */}
      {confirmOpen && selected && (
        <div
          style={{
            position: "fixed",
            inset: 0,
            zIndex: 9999,
            display: "flex",
            alignItems: "center",
            justifyContent: "center",
            padding: 20,
          }}
        >
          <div
            onClick={sending ? undefined : () => setConfirmOpen(false)}
            style={{
              position: "absolute",
              inset: 0,
              background: "rgba(0,0,0,0.6)",
              backdropFilter: "blur(4px)",
            }}
          />
          <div
            style={{
              position: "relative",
              width: "100%",
              maxWidth: 460,
              maxHeight: "85vh",
              overflowY: "auto",
              background: darkMode ? "#0f172a" : "#ffffff",
              border: "1px solid rgba(245,158,11,0.3)",
              borderRadius: 20,
              padding: 22,
              boxShadow: "0 24px 60px rgba(0,0,0,0.5)",
            }}
          >
            <div style={{ color: textClr, fontWeight: 800, fontSize: "1.05rem", marginBottom: 4 }}>
              Send this email?
            </div>
            <div style={{ color: muted, fontSize: "0.8rem", marginBottom: 16 }}>
              To <strong style={{ color: textClr }}>{fullName(selected)}</strong> · {selected.email}
            </div>

            {/* Preview */}
            <div
              style={{
                borderRadius: 14,
                border: `1px solid ${border}`,
                background: darkMode ? "#020617" : "#f8fafc",
                padding: 16,
                marginBottom: 18,
              }}
            >
              <div style={{ color: gold, fontWeight: 700, fontSize: "0.85rem", marginBottom: 10 }}>
                {subject}
              </div>
              <div
                style={{
                  color: textClr,
                  fontSize: "0.82rem",
                  lineHeight: 1.65,
                  whiteSpace: "pre-wrap",
                  wordBreak: "break-word",
                }}
              >
                {`Hello ${selected.firstName || "there"},\n\n${message}\n\nKind regards,\nThe 10xUprunDigitalBase Team`}
              </div>
            </div>

            <div style={{ display: "flex", gap: 10 }}>
              <button
                type="button"
                onClick={() => setConfirmOpen(false)}
                disabled={sending}
                style={{
                  flex: 1,
                  padding: 11,
                  borderRadius: 12,
                  border: `1px solid ${border}`,
                  background: "transparent",
                  color: textClr,
                  fontWeight: 600,
                  fontSize: "0.85rem",
                  cursor: "pointer",
                }}
              >
                Cancel
              </button>
              <button
                type="button"
                onClick={send}
                disabled={sending}
                className="gold-btn"
                style={{
                  flex: 1,
                  padding: 11,
                  borderRadius: 12,
                  border: "none",
                  fontSize: "0.85rem",
                  display: "flex",
                  alignItems: "center",
                  justifyContent: "center",
                  gap: 8,
                  cursor: sending ? "wait" : "pointer",
                  opacity: sending ? 0.7 : 1,
                }}
              >
                <Send style={{ width: 15, height: 15 }} />
                {sending ? "Sending…" : "Send Email"}
              </button>
            </div>
          </div>
        </div>
      )}

      {/* Delete confirm modal */}
      {delTarget && (
        <div
          style={{
            position: "fixed",
            inset: 0,
            zIndex: 9999,
            display: "flex",
            alignItems: "center",
            justifyContent: "center",
            padding: 20,
          }}
        >
          <div
            onClick={deleting ? undefined : () => setDelTarget(null)}
            style={{
              position: "absolute",
              inset: 0,
              background: "rgba(0,0,0,0.6)",
              backdropFilter: "blur(4px)",
            }}
          />
          <div
            style={{
              position: "relative",
              width: "100%",
              maxWidth: 400,
              background: darkMode ? "#0f172a" : "#ffffff",
              border: "1px solid rgba(248,113,113,0.3)",
              borderRadius: 20,
              padding: 22,
              boxShadow: "0 24px 60px rgba(0,0,0,0.5)",
              textAlign: "center",
            }}
          >
            <div
              style={{
                width: 48,
                height: 48,
                margin: "0 auto 12px",
                borderRadius: 14,
                display: "flex",
                alignItems: "center",
                justifyContent: "center",
                background: "rgba(248,113,113,0.12)",
                color: "#f87171",
              }}
            >
              <Trash2 style={{ width: 22, height: 22 }} />
            </div>
            <div style={{ color: textClr, fontWeight: 800, fontSize: "1.02rem", marginBottom: 6 }}>
              Delete this email?
            </div>
            <div style={{ color: muted, fontSize: "0.8rem", lineHeight: 1.55, marginBottom: 18 }}>
              <strong style={{ color: textClr }}>{delTarget.subject}</strong>
              <br />
              to {delTarget.to}
              <br />
              It will be removed from the history only. The user has already received it.
            </div>
            <div style={{ display: "flex", gap: 10 }}>
              <button
                type="button"
                onClick={() => setDelTarget(null)}
                disabled={deleting}
                style={{
                  flex: 1,
                  padding: 11,
                  borderRadius: 12,
                  border: `1px solid ${border}`,
                  background: "transparent",
                  color: textClr,
                  fontWeight: 600,
                  fontSize: "0.85rem",
                  cursor: "pointer",
                }}
              >
                Cancel
              </button>
              <button
                type="button"
                onClick={deleteEmail}
                disabled={deleting}
                style={{
                  flex: 1,
                  padding: 11,
                  borderRadius: 12,
                  border: "none",
                  background: "#ef4444",
                  color: "#fff",
                  fontWeight: 700,
                  fontSize: "0.85rem",
                  display: "flex",
                  alignItems: "center",
                  justifyContent: "center",
                  gap: 8,
                  cursor: deleting ? "wait" : "pointer",
                  opacity: deleting ? 0.7 : 1,
                }}
              >
                <Trash2 style={{ width: 15, height: 15 }} />
                {deleting ? "Deleting…" : "Delete"}
              </button>
            </div>
          </div>
        </div>
      )}

      <style>{`@keyframes spin { to { transform: rotate(360deg); } }`}</style>
    </div>
  );
}