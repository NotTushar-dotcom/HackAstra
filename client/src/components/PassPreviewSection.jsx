import React, { useRef, useState } from "react";
import { Link } from "react-router-dom";
import {
  CARD_DIMENSIONS,
  CARD_TRACKS,
  DEFAULT_CARD_DATA,
  DEFAULT_CARD_OPTIONS,
} from "../lib/idCardConfig.js";
import { downloadStudioPassPng } from "../lib/idCardRenderer.js";
import { useSite } from "../context/SiteContext.jsx";
import IdCardStage3D from "./IdCardStage3D.jsx";
import "../styles/idcard-studio.css";

function resizeUploadedImage(file, maxSide = 1200) {
  return new Promise((resolve, reject) => {
    const reader = new FileReader();
    reader.onerror = () => reject(new Error("Could not read image file."));
    reader.onload = () => {
      const img = new Image();
      img.onerror = () => reject(new Error("Invalid image file."));
      img.onload = () => {
        const scale = Math.min(1, maxSide / Math.max(img.width, img.height));
        const w = Math.max(1, Math.round(img.width * scale));
        const h = Math.max(1, Math.round(img.height * scale));
        const c = document.createElement("canvas");
        c.width = w;
        c.height = h;
        const ctx = c.getContext("2d");
        ctx.drawImage(img, 0, 0, w, h);
        resolve(c.toDataURL("image/jpeg", 0.94));
      };
      img.src = reader.result;
    };
    reader.readAsDataURL(file);
  });
}

export default function PassPreviewSection() {
  const { showToast } = useSite();
  const stageRef = useRef(null);
  const fileInputRef = useRef(null);

  const [formData, setFormData] = useState(() => ({ ...DEFAULT_CARD_DATA }));
  const [showingBack, setShowingBack] = useState(false);
  const [exporting, setExporting] = useState(false);

  const options = {
    ...DEFAULT_CARD_OPTIONS,
    cardSize: 0.8,
    strapLength: 0.2,
    breeze: 0.28,
    dropIntro: true,
  };

  const setField = (key, val) => setFormData((prev) => ({ ...prev, [key]: val }));

  const handlePhotoSelect = async (e) => {
    const file = e.target.files?.[0];
    e.target.value = "";
    if (!file) return;
    if (!file.type.startsWith("image/")) {
      showToast("Please upload a PNG, JPG, or WebP photo.");
      return;
    }
    try {
      const dataUrl = await resizeUploadedImage(file);
      setField("photoDataUrl", dataUrl);
      showToast("HD attendee photo added to your live 3D pass!");
    } catch (err) {
      showToast(err.message || "Could not load photo.");
    }
  };

  const handleReset = () => {
    setFormData({ ...DEFAULT_CARD_DATA });
    stageRef.current?.replayDrop();
  };

  const handleDownload4K = async () => {
    setExporting(true);
    try {
      await downloadStudioPassPng({ data: activeData, options });
      showToast("Downloaded ultra-sharp 4K front & back ID card PNG!");
    } catch (err) {
      showToast(err.message || "Could not export 4K PNG.");
    } finally {
      setExporting(false);
    }
  };

  const activeData = {
    ...formData,
    verifyUrl: typeof window !== "undefined" ? `${window.location.origin}/id-card` : "https://hackastra.xyz/id-card",
  };

  return (
    <section id="pass-preview" className="section section-alt pp-section">
      <div className="container">
        <div className="pp-split">
          {/* ==================== LEFT HALF — Editorial Header + Compact Live Customizer ==================== */}
          <div className="pp-left">
            <div className="pp-head">
              <span className="ribbon-tag gold">
                <span>Live 3D Pass Studio</span>
              </span>
              <h2 className="section-title pp-title">
                <span className="light">Preview Your</span> Digital Pass
              </h2>
              <p className="pp-sub">
                Personalize your official <strong>HackAstra 1.0</strong> badge live in 3D, inspect front &amp; back, and download in crisp 4K UHD.
              </p>
            </div>

            <div className="pp-editor-card">
              {/* Compact Photo Upload Row */}
              <div className="pp-photo-row">
                <input
                  ref={fileInputRef}
                  type="file"
                  accept="image/*"
                  style={{ display: "none" }}
                  onChange={handlePhotoSelect}
                />
                <div className="pp-photo-thumb" aria-hidden="true">
                  {formData.photoDataUrl ? (
                    <img src={formData.photoDataUrl} alt="" />
                  ) : (
                    <span>+</span>
                  )}
                </div>
                <div className="pp-photo-meta">
                  <button
                    type="button"
                    className="pp-upload-btn"
                    onClick={() => fileInputRef.current?.click()}
                  >
                    ↑ {formData.photoDataUrl ? "Change Attendee Photo" : "Upload Attendee Photo"}
                  </button>
                  <span className="pp-micro">Stays on your device · Never uploaded</span>
                </div>
                {formData.photoDataUrl && (
                  <button
                    type="button"
                    className="idcs-icon-btn"
                    title="Remove photo"
                    aria-label="Remove photo"
                    onClick={() => setField("photoDataUrl", "")}
                  >
                    ✕
                  </button>
                )}
              </div>

              <div className="pp-rule" />

              {/* Compact 2-Column Live Fields (all 6 slots visible without scrolling!) */}
              <div className="pp-grid">
                <div className="pp-field">
                  <label htmlFor="pp-name">Full Name</label>
                  <input
                    id="pp-name"
                    className="idcs-input"
                    maxLength={36}
                    placeholder="e.g. Aarav Sharma"
                    value={formData.name}
                    onChange={(e) => setField("name", e.target.value)}
                  />
                </div>

                <div className="pp-field">
                  <label htmlFor="pp-id">Roll / Badge No.</label>
                  <input
                    id="pp-id"
                    className="idcs-input"
                    maxLength={24}
                    placeholder="HA1-27-XXXXX"
                    value={formData.participantId}
                    onChange={(e) => setField("participantId", e.target.value)}
                  />
                </div>

                <div className="pp-field full">
                  <label htmlFor="pp-college">College / Institute</label>
                  <input
                    id="pp-college"
                    className="idcs-input"
                    maxLength={60}
                    placeholder="GL Bajaj Group of Institutions, Mathura"
                    value={formData.college}
                    onChange={(e) => setField("college", e.target.value)}
                  />
                </div>

                <div className="pp-field">
                  <label htmlFor="pp-branch">Branch &amp; Year</label>
                  <input
                    id="pp-branch"
                    className="idcs-input"
                    maxLength={30}
                    placeholder="CSE · 2nd Year"
                    value={formData.branchYear}
                    onChange={(e) => setField("branchYear", e.target.value)}
                  />
                </div>

                <div className="pp-field">
                  <label htmlFor="pp-track">Track</label>
                  <select
                    id="pp-track"
                    className="idcs-select"
                    value={formData.track}
                    onChange={(e) => setField("track", e.target.value)}
                  >
                    <option value="">Select track</option>
                    {CARD_TRACKS.map((t) => (
                      <option key={t} value={t}>{t}</option>
                    ))}
                  </select>
                </div>

                <div className="pp-field full">
                  <label htmlFor="pp-team">Team Name</label>
                  <input
                    id="pp-team"
                    className="idcs-input"
                    maxLength={28}
                    placeholder="Not Assigned"
                    value={formData.teamName}
                    onChange={(e) => setField("teamName", e.target.value)}
                  />
                </div>
              </div>

              {/* Compact Primary Action Row */}
              <div className="pp-actions">
                <button
                  type="button"
                  className="btn btn-primary btn-sm pp-dl-btn"
                  disabled={exporting}
                  onClick={handleDownload4K}
                >
                  {exporting ? "Rendering 4K…" : "↓ Download 4K PNG"}
                </button>
                <button
                  type="button"
                  className="idcs-icon-btn pp-reset-btn"
                  title="Reset preview"
                  aria-label="Reset preview"
                  onClick={handleReset}
                >
                  ↺
                </button>
              </div>

              <div className="pp-links">
                <Link to="/id-card">Open Fullscreen 3D Studio ↗</Link>
                <span aria-hidden="true">·</span>
                <Link to="/dashboard">Get Official Pass →</Link>
              </div>
            </div>
          </div>

          {/* ==================== RIGHT HALF — Full-Height Live HD 3D Lanyard Stage ==================== */}
          <div className="pp-right">
            <div className="pp-stage">
              <div className="idcs-top-bar">
                <div className="idcs-pill-row">
                  <button
                    type="button"
                    className="idcs-glass-pill"
                    onClick={() => stageRef.current?.replayDrop()}
                  >
                    ↻ Replay drop
                  </button>
                  <button
                    type="button"
                    className="idcs-glass-pill"
                    onClick={() => stageRef.current?.flip()}
                  >
                    ⇄ {showingBack ? "Front" : "Back"}
                  </button>
                </div>
                <span className="idcs-glass-pill pp-hd-chip" aria-hidden="true">
                  {CARD_DIMENSIONS.label}
                </span>
              </div>

              <IdCardStage3D
                ref={stageRef}
                data={activeData}
                options={options}
                dropOnMount={true}
                onSideChange={setShowingBack}
              />

              <div className="idcs-bottom-bar" style={{ justifyContent: "center" }}>
                <span className="idcs-hint">Drag to swing and stretch · Click to flip</span>
              </div>
            </div>
          </div>
        </div>
      </div>
    </section>
  );
}
