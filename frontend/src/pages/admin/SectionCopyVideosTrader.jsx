// frontend/src/pages/admin/SectionTraderStories.jsx
import React, { useState, useEffect, useRef } from "react";
import {
  Plus,
  Edit3,
  Trash2,
  Eye,
  EyeOff,
  Play,
  Image,
  X,
  ChevronDown,
  Upload,
  Star,
  Users,
} from "lucide-react";
import api from "../../services/apiService";
import { Skel } from "./AdminShared";

// Custom Select Component
function CustomSelect({
  value,
  onChange,
  options,
  darkMode,
  border,
  textClr,
  muted,
  placeholder = "Select",
}) {
  const [isOpen, setIsOpen] = useState(false);
  const selectRef = useRef(null);

  useEffect(() => {
    const handleClickOutside = (event) => {
      if (selectRef.current && !selectRef.current.contains(event.target)) {
        setIsOpen(false);
      }
    };
    document.addEventListener("mousedown", handleClickOutside);
    return () => document.removeEventListener("mousedown", handleClickOutside);
  }, []);

  const selectedOption = options.find((opt) => opt.value === value);

  return (
    <div ref={selectRef} style={{ position: "relative", minWidth: 130 }}>
      <div
        onClick={() => setIsOpen(!isOpen)}
        style={{
          padding: "8px 12px",
          borderRadius: 12,
          border: `1px solid ${border}`,
          background: darkMode ? "#1e293b" : "#ffffff",
          color: textClr,
          fontSize: "0.8rem",
          cursor: "pointer",
          display: "flex",
          alignItems: "center",
          justifyContent: "space-between",
          gap: 8,
        }}
      >
        <span>{selectedOption?.label || placeholder}</span>
        <ChevronDown
          style={{
            width: 14,
            height: 14,
            color: muted,
            transition: "transform 0.2s",
            transform: isOpen ? "rotate(180deg)" : "rotate(0deg)",
          }}
        />
      </div>
      {isOpen && (
        <div
          style={{
            position: "absolute",
            top: "100%",
            left: 0,
            right: 0,
            marginTop: 4,
            background: darkMode ? "#1e293b" : "#ffffff",
            border: `1px solid ${border}`,
            borderRadius: 12,
            overflow: "hidden",
            zIndex: 100,
            boxShadow: darkMode
              ? "0 4px 12px rgba(0,0,0,0.3)"
              : "0 4px 12px rgba(0,0,0,0.1)",
          }}
        >
          {options.map((opt) => (
            <div
              key={opt.value}
              onClick={() => {
                onChange(opt.value);
                setIsOpen(false);
              }}
              style={{
                padding: "8px 12px",
                cursor: "pointer",
                color: textClr,
                fontSize: "0.8rem",
                background:
                  value === opt.value
                    ? darkMode
                      ? "#f59e0b20"
                      : "#f59e0b10"
                    : "transparent",
                transition: "background 0.15s",
              }}
              onMouseEnter={(e) => {
                e.currentTarget.style.background = darkMode
                  ? "#f59e0b30"
                  : "#f59e0b20";
              }}
              onMouseLeave={(e) => {
                e.currentTarget.style.background =
                  value === opt.value
                    ? darkMode
                      ? "#f59e0b20"
                      : "#f59e0b10"
                    : "transparent";
              }}
            >
              {opt.label}
            </div>
          ))}
        </div>
      )}
    </div>
  );
}

// Create/Edit Trader Modal
function TraderModal({
  trader,
  onClose,
  onSave,
  darkMode,
  cardBg,
  textClr,
  muted,
  border,
  inputBg,
  showToast,
}) {
  const [form, setForm] = useState({
    name: trader?.name || "",
    role: trader?.role || "Online Trader",
    roi: trader?.roi || "",
    copiers: trader?.copiers || "",
    rating: trader?.rating || 5.0,
    isActive: trader?.isActive !== undefined ? trader.isActive : true,
    videoFile: null,
    thumbnailFile: null,
    existingVideoUrl: trader?.videoUrl || "",
    existingThumbnail: trader?.thumbnail || "",
  });
  const [saving, setSaving] = useState(false);
  const [error, setError] = useState("");
  const [videoPreview, setVideoPreview] = useState(trader?.videoUrl || "");
  const [thumbnailPreview, setThumbnailPreview] = useState(
    trader?.thumbnail || "",
  );

  const handleVideoChange = (e) => {
    const file = e.target.files[0];
    if (file) {
      setForm({ ...form, videoFile: file });
      setVideoPreview(URL.createObjectURL(file));
    }
  };

  const handleThumbnailChange = (e) => {
    const file = e.target.files[0];
    if (file) {
      setForm({ ...form, thumbnailFile: file });
      setThumbnailPreview(URL.createObjectURL(file));
    }
  };

  const iStyle = {
    width: "100%",
    padding: "9px 11px",
    borderRadius: 12,
    border: `1px solid ${border}`,
    background: inputBg,
    color: textClr,
    fontSize: "0.85rem",
    boxSizing: "border-box",
    outline: "none",
  };

  const handleSubmit = async () => {
    if (!form.name.trim()) {
      setError("Name is required");
      return;
    }

    setSaving(true);
    setError("");

    try {
      const formData = new FormData();
      formData.append("name", form.name);
      formData.append("role", form.role);
      formData.append("roi", form.roi);
      formData.append("copiers", form.copiers);
      formData.append("rating", form.rating);
      formData.append("isActive", form.isActive);

      if (form.videoFile) formData.append("video", form.videoFile);
      if (form.thumbnailFile) formData.append("thumbnail", form.thumbnailFile);
      if (form.existingVideoUrl && !form.videoFile)
        formData.append("videoUrl", form.existingVideoUrl);

      if (trader) {
        await api.put(`/trader-stories/admin/${trader._id}`, formData);
        showToast("Story updated successfully", "success");
      } else {
        await api.post("/trader-stories/admin", formData);
        showToast("Story created successfully", "success");
      }
      onSave();
      onClose();
    } catch (err) {
      setError(err.response?.data?.message || "Failed to save story");
    } finally {
      setSaving(false);
    }
  };

  return (
    <div
      style={{
        position: "fixed",
        inset: 0,
        zIndex: 9999,
        display: "flex",
        alignItems: "center",
        justifyContent: "center",
        padding: "20px",
      }}
    >
      <div
        style={{
          position: "absolute",
          inset: 0,
          background: "rgba(0,0,0,0.6)",
          backdropFilter: "blur(4px)",
        }}
        onClick={onClose}
      />
      <div
        style={{
          position: "relative",
          zIndex: 1,
          background: cardBg,
          border: `1px solid ${border}`,
          borderRadius: 24,
          width: "100%",
          maxWidth: 550,
          maxHeight: "85vh",
          overflowY: "auto",
          padding: "24px",
        }}
      >
        <div
          style={{
            display: "flex",
            justifyContent: "space-between",
            alignItems: "center",
            marginBottom: 20,
          }}
        >
          <h2 style={{ color: textClr, fontSize: "1.2rem", fontWeight: 700 }}>
            {trader ? "Edit Story" : "Create Story"}
          </h2>
          <button
            onClick={onClose}
            style={{
              background: "none",
              border: "none",
              cursor: "pointer",
              color: muted,
            }}
          >
            <X size={20} />
          </button>
        </div>

        <div style={{ marginBottom: 12 }}>
          <label
            style={{
              color: muted,
              fontSize: "0.7rem",
              fontWeight: 600,
              display: "block",
              marginBottom: 4,
            }}
          >
            Name *
          </label>
          <input
            style={iStyle}
            value={form.name}
            onChange={(e) => setForm({ ...form, name: e.target.value })}
            placeholder="e.g., Tina Smith"
          />
        </div>

        <div style={{ marginBottom: 12 }}>
          <label
            style={{
              color: muted,
              fontSize: "0.7rem",
              fontWeight: 600,
              display: "block",
              marginBottom: 4,
            }}
          >
            Role
          </label>
          <input
            style={iStyle}
            value={form.role}
            onChange={(e) => setForm({ ...form, role: e.target.value })}
            placeholder="e.g., Crypto Specialist"
          />
        </div>

        <div
          style={{
            display: "grid",
            gridTemplateColumns: "1fr 1fr",
            gap: 12,
            marginBottom: 12,
          }}
        >
          <div>
            <label
              style={{
                color: muted,
                fontSize: "0.7rem",
                fontWeight: 600,
                display: "block",
                marginBottom: 4,
              }}
            >
              ROI (%)
            </label>
            <input
              style={iStyle}
              value={form.roi}
              onChange={(e) => setForm({ ...form, roi: e.target.value })}
              placeholder="+142%"
            />
          </div>
          <div>
            <label
              style={{
                color: muted,
                fontSize: "0.7rem",
                fontWeight: 600,
                display: "block",
                marginBottom: 4,
              }}
            >
              Copiers
            </label>
            <input
              style={iStyle}
              value={form.copiers}
              onChange={(e) => setForm({ ...form, copiers: e.target.value })}
              placeholder="3.2K"
            />
          </div>
        </div>

        <div style={{ marginBottom: 12 }}>
          <label
            style={{
              color: muted,
              fontSize: "0.7rem",
              fontWeight: 600,
              display: "block",
              marginBottom: 4,
            }}
          >
            Rating (1-5)
          </label>
          <input
            type="number"
            step="0.1"
            min="1"
            max="5"
            style={iStyle}
            value={form.rating}
            onChange={(e) =>
              setForm({ ...form, rating: parseFloat(e.target.value) || 5 })
            }
          />
        </div>

        <div style={{ marginBottom: 12 }}>
          <label
            style={{
              color: muted,
              fontSize: "0.7rem",
              fontWeight: 600,
              display: "block",
              marginBottom: 4,
            }}
          >
            Video
          </label>
          <div
            style={{
              border: `1px dashed ${border}`,
              borderRadius: 12,
              padding: "12px",
              textAlign: "center",
              cursor: "pointer",
            }}
            onClick={() => document.getElementById("videoInput").click()}
          >
            <input
              id="videoInput"
              type="file"
              accept="video/*"
              style={{ display: "none" }}
              onChange={handleVideoChange}
            />
            {videoPreview ? (
              <div>
                <video
                  src={videoPreview}
                  style={{ maxHeight: 100, borderRadius: 8 }}
                  controls={false}
                />
                <p style={{ color: muted, fontSize: "0.7rem", marginTop: 4 }}>
                  Click to change
                </p>
              </div>
            ) : (
              <div>
                <Upload style={{ color: muted, marginBottom: 4 }} />
                <p style={{ color: muted, fontSize: "0.7rem" }}>Upload video</p>
              </div>
            )}
          </div>
        </div>

        <div style={{ marginBottom: 12 }}>
          <label
            style={{
              color: muted,
              fontSize: "0.7rem",
              fontWeight: 600,
              display: "block",
              marginBottom: 4,
            }}
          >
            Thumbnail
          </label>
          <div
            style={{
              border: `1px dashed ${border}`,
              borderRadius: 12,
              padding: "12px",
              textAlign: "center",
              cursor: "pointer",
            }}
            onClick={() => document.getElementById("thumbnailInput").click()}
          >
            <input
              id="thumbnailInput"
              type="file"
              accept="image/*"
              style={{ display: "none" }}
              onChange={handleThumbnailChange}
            />
            {thumbnailPreview ? (
              <div>
                <img
                  src={thumbnailPreview}
                  style={{ maxHeight: 80, borderRadius: 8 }}
                  alt="thumbnail"
                />
                <p style={{ color: muted, fontSize: "0.7rem", marginTop: 4 }}>
                  Click to change
                </p>
              </div>
            ) : (
              <div>
                <Image style={{ color: muted, marginBottom: 4 }} />
                <p style={{ color: muted, fontSize: "0.7rem" }}>
                  Upload thumbnail
                </p>
              </div>
            )}
          </div>
        </div>

        <div style={{ marginBottom: 12 }}>
          <label
            style={{
              display: "flex",
              alignItems: "center",
              gap: 8,
              cursor: "pointer",
            }}
          >
            <input
              type="checkbox"
              checked={form.isActive}
              onChange={(e) => setForm({ ...form, isActive: e.target.checked })}
            />
            <span style={{ color: textClr, fontSize: "0.8rem" }}>
              Active (visible on landing page)
            </span>
          </label>
        </div>

        {error && (
          <div
            style={{ color: "#f87171", fontSize: "0.75rem", marginBottom: 12 }}
          >
            {error}
          </div>
        )}

        <div
          style={{
            display: "grid",
            gridTemplateColumns: "1fr 1fr",
            gap: 10,
            marginTop: 16,
          }}
        >
          <button
            onClick={onClose}
            style={{
              padding: "10px",
              borderRadius: 12,
              border: `1px solid ${border}`,
              background: "transparent",
              color: textClr,
              cursor: "pointer",
            }}
          >
            Cancel
          </button>
          <button
            onClick={handleSubmit}
            disabled={saving}
            style={{
              padding: "10px",
              borderRadius: 12,
              border: "none",
              background: "linear-gradient(135deg,#f59e0b,#d97706)",
              color: "#fff",
              fontWeight: 600,
              cursor: saving ? "not-allowed" : "pointer",
              opacity: saving ? 0.7 : 1,
            }}
          >
            {saving ? "Saving..." : trader ? "Update" : "Create"}
          </button>
        </div>
      </div>
    </div>
  );
}

// Delete Confirmation Modal
function DeleteModal({
  onClose,
  onConfirm,
  traderName,
  darkMode,
  cardBg,
  textClr,
  muted,
  border,
}) {
  return (
    <div
      style={{
        position: "fixed",
        inset: 0,
        zIndex: 9999,
        display: "flex",
        alignItems: "center",
        justifyContent: "center",
        padding: "20px",
      }}
    >
      <div
        style={{
          position: "absolute",
          inset: 0,
          background: "rgba(0,0,0,0.6)",
          backdropFilter: "blur(4px)",
        }}
        onClick={onClose}
      />
      <div
        style={{
          position: "relative",
          zIndex: 1,
          background: cardBg,
          border: `1px solid ${border}`,
          borderRadius: 20,
          width: "100%",
          maxWidth: 400,
          padding: "24px",
        }}
      >
        <h3
          style={{
            color: textClr,
            fontSize: "1.1rem",
            fontWeight: 700,
            marginBottom: 12,
          }}
        >
          Delete Story
        </h3>
        <p style={{ color: muted, marginBottom: 24 }}>
          Are you sure you want to delete "{traderName}"? This action cannot be
          undone.
        </p>
        <div style={{ display: "flex", gap: 12 }}>
          <button
            onClick={onClose}
            style={{
              flex: 1,
              padding: "10px",
              borderRadius: 8,
              border: `1px solid ${border}`,
              background: "transparent",
              color: textClr,
              cursor: "pointer",
            }}
          >
            Cancel
          </button>
          <button
            onClick={onConfirm}
            style={{
              flex: 1,
              padding: "10px",
              borderRadius: 8,
              border: "none",
              background: "#f87171",
              color: "#fff",
              fontWeight: 600,
              cursor: "pointer",
            }}
          >
            Delete
          </button>
        </div>
      </div>
    </div>
  );
}

// Main Component
export default function SectionTraderStories({
  darkMode,
  cardBg,
  textClr,
  muted,
  border,
  divLine,
  inputBg,
  showToast,
}) {
  const [stories, setStories] = useState([]);
  const [loading, setLoading] = useState(true);
  const [showModal, setShowModal] = useState(false);
  const [editing, setEditing] = useState(null);
  const [deleting, setDeleting] = useState(null);
  const [filterActive, setFilterActive] = useState("");

  const loadStories = async () => {
    setLoading(true);
    try {
      const res = await api.get("/trader-stories/admin");
      let storiesList = res.data || [];
      if (filterActive !== "") {
        storiesList = storiesList.filter(
          (t) => t.isActive === (filterActive === "active"),
        );
      }
      setStories(storiesList);
    } catch (err) {
      console.error("Failed to load stories:", err);
      showToast("Failed to load stories", "error");
    } finally {
      setLoading(false);
    }
  };

  useEffect(() => {
    loadStories();
  }, [filterActive]);

  const deleteStory = async () => {
    try {
      await api.delete(`/trader-stories/admin/${deleting._id}`);
      setDeleting(null);
      loadStories();
      showToast("Story deleted successfully", "success");
    } catch (err) {
      setDeleting(null);
      showToast(err.response?.data?.message || "Failed to delete", "error");
    }
  };

  const toggleActive = async (story) => {
    try {
      await api.put(`/trader-stories/admin/${story._id}`, {
        isActive: !story.isActive,
      });
      loadStories();
      showToast(
        `Story ${!story.isActive ? "activated" : "deactivated"}`,
        "success",
      );
    } catch (err) {
      showToast("Failed to update status", "error");
    }
  };

  return (
    <div>
      {showModal && (
        <TraderModal
          trader={editing}
          onClose={() => {
            setShowModal(false);
            setEditing(null);
          }}
          onSave={loadStories}
          darkMode={darkMode}
          cardBg={cardBg}
          textClr={textClr}
          muted={muted}
          border={border}
          inputBg={inputBg}
          showToast={showToast}
        />
      )}

      {deleting && (
        <DeleteModal
          onClose={() => setDeleting(null)}
          onConfirm={deleteStory}
          traderName={deleting.name}
          darkMode={darkMode}
          cardBg={cardBg}
          textClr={textClr}
          muted={muted}
          border={border}
        />
      )}

      <div
        style={{
          display: "flex",
          justifyContent: "space-between",
          alignItems: "flex-start",
          marginBottom: 16,
          flexWrap: "wrap",
          gap: 12,
        }}
      >
        <div>
          <h2 style={{ color: textClr, fontSize: "1.2rem", fontWeight: 700 }}>
            Trader Stories Management
          </h2>
          <p style={{ color: muted, fontSize: "0.75rem", marginTop: 2 }}>
            Create and manage trader stories with videos for the landing page
          </p>
        </div>
        <div
          style={{
            display: "flex",
            gap: 8,
            flexWrap: "wrap",
            alignItems: "center",
          }}
        >
          <CustomSelect
            value={filterActive}
            onChange={setFilterActive}
            options={[
              { value: "", label: "All Stories" },
              { value: "active", label: "Active Only" },
              { value: "inactive", label: "Inactive Only" },
            ]}
            darkMode={darkMode}
            border={border}
            textClr={textClr}
            muted={muted}
            placeholder="Filter"
          />
          <button
            onClick={() => {
              setEditing(null);
              setShowModal(true);
            }}
            style={{
              padding: "8px 16px",
              borderRadius: 12,
              border: "none",
              background: "linear-gradient(135deg,#f59e0b,#d97706)",
              color: "#fff",
              fontWeight: 600,
              cursor: "pointer",
              display: "flex",
              alignItems: "center",
              gap: 6,
              whiteSpace: "nowrap",
            }}
          >
            <Plus size={14} /> Create Story
          </button>
        </div>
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
          <div style={{ minWidth: 900 }}>
            <div
              style={{
                display: "grid",
                gridTemplateColumns:
                  "80px 150px 120px 100px 120px 80px 100px 100px",
                gap: 12,
                padding: "12px 18px",
                color: muted,
                fontSize: "0.65rem",
                fontWeight: 700,
                borderBottom: `1px solid ${divLine}`,
              }}
            >
              <div>Status</div>
              <div>Name</div>
              <div>Role</div>
              <div>ROI</div>
              <div>Copiers</div>
              <div>Rating</div>
              <div>Video</div>
              <div>Actions</div>
            </div>

            {loading ? (
              Array.from({ length: 3 }).map((_, i) => (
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
            ) : stories.length === 0 ? (
              <div
                style={{ padding: "60px", textAlign: "center", color: muted }}
              >
                <Users size={48} style={{ marginBottom: 16, opacity: 0.5 }} />
                <div>No stories found</div>
                <div style={{ fontSize: "0.75rem", marginTop: 4 }}>
                  Click "Create Story" to add your first trader story
                </div>
              </div>
            ) : (
              stories.map((story) => (
                <div
                  key={story._id}
                  style={{
                    display: "grid",
                    gridTemplateColumns:
                      "80px 150px 120px 100px 120px 80px 100px 100px",
                    gap: 12,
                    padding: "12px 18px",
                    borderBottom: `1px solid ${divLine}`,
                    alignItems: "center",
                  }}
                >
                  <div>
                    <button
                      onClick={() => toggleActive(story)}
                      style={{
                        padding: "4px 10px",
                        borderRadius: 20,
                        border: "none",
                        background: story.isActive
                          ? "rgba(52,211,153,0.15)"
                          : "rgba(100,116,139,0.15)",
                        color: story.isActive ? "#34d399" : "#94a3b8",
                        fontSize: "0.7rem",
                        fontWeight: 600,
                        cursor: "pointer",
                        display: "flex",
                        alignItems: "center",
                        gap: 4,
                      }}
                    >
                      {story.isActive ? (
                        <Eye size={10} />
                      ) : (
                        <EyeOff size={10} />
                      )}
                      {story.isActive ? "Active" : "Inactive"}
                    </button>
                  </div>
                  <div>
                    <div style={{ color: textClr, fontWeight: 600 }}>
                      {story.name}
                    </div>
                    {story.thumbnail && (
                      <img
                        src={story.thumbnail}
                        alt={story.name}
                        style={{
                          width: 30,
                          height: 30,
                          borderRadius: 6,
                          marginTop: 4,
                          objectFit: "cover",
                        }}
                      />
                    )}
                  </div>
                  <div style={{ color: muted, fontSize: "0.75rem" }}>
                    {story.role}
                  </div>
                  <div style={{ color: "#34d399", fontWeight: 600 }}>
                    {story.roi || "—"}
                  </div>
                  <div style={{ color: textClr }}>{story.copiers || "—"}</div>
                  <div
                    style={{ display: "flex", alignItems: "center", gap: 2 }}
                  >
                    <Star size={12} fill="#f59e0b" stroke="#f59e0b" />{" "}
                    <span>{story.rating}</span>
                  </div>
                  <div>
                    {story.videoUrl ? (
                      <Play size={16} style={{ color: "#f59e0b" }} />
                    ) : (
                      <span style={{ color: muted }}>No</span>
                    )}
                  </div>
                  <div style={{ display: "flex", gap: 6 }}>
                    <button
                      onClick={() => {
                        setEditing(story);
                        setShowModal(true);
                      }}
                      style={{
                        padding: "4px 8px",
                        borderRadius: 6,
                        border: `1px solid ${border}`,
                        background: "transparent",
                        cursor: "pointer",
                        color: muted,
                      }}
                    >
                      <Edit3 size={12} />
                    </button>
                    <button
                      onClick={() => setDeleting(story)}
                      style={{
                        padding: "4px 8px",
                        borderRadius: 6,
                        border: `1px solid ${border}`,
                        background: "transparent",
                        cursor: "pointer",
                        color: "#f87171",
                      }}
                    >
                      <Trash2 size={12} />
                    </button>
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