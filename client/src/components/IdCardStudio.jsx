import React, { useMemo, useRef, useState } from "react";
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

export default function IdCardStudio({
  mode = "preview",
  initialData,
  backTo = "/",
  backLabel = "Back",
  lockIdentity = false,
  embedded = false,
  defaultDrawerOpen = true,
}) {
  const { showToast } = useSite();
  const stageRef = useRef(null);
  const fileInputRef = useRef(null);

  const [tab, setTab] = useState("card");
  const [drawerOpen, setDrawerOpen] = useState(defaultDrawerOpen);
  const [showingBack, setShowingBack] = useState(false);
  const [exporting, setExporting] = useState(false);

  const [customData, setCustomData] = useState(() => ({
    ...DEFAULT_CARD_DATA,
    ...(initialData || {}),
  }));
  const [options, setOptions] = useState(() => ({
    ...DEFAULT_CARD_OPTIONS,
    dropIntro: true,
  }));

  const activeData = useMemo(() => {
    if (lockIdentity && initialData) {
      return {
        ...customData,
        ...initialData,
        photoDataUrl: customData.photoDataUrl || initialData.photoDataUrl || "",
      };
    }
    return {
      ...customData,
      verifyUrl:
        customData.verifyUrl ||
        (typeof window !== "undefined" ? `${window.location.origin}/id-card` : "https://hackastra.xyz/id-card"),
    };
  }, [lockIdentity, initialData, customData]);

  const setOpt = (key, val) => setOptions((prev) => ({ ...prev, [key]: val }));
  const setField = (key, val) => setCustomData((prev) => ({ ...prev, [key]: val }));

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
      showToast("HD attendee photo added! Drag or flip the card to inspect.");
    } catch (err) {
      showToast(err.message || "Could not load photo.");
    }
  };

  const handleReset = () => {
    setOptions({ ...DEFAULT_CARD_OPTIONS, dropIntro: true });
    if (!lockIdentity) {
      setCustomData({ ...DEFAULT_CARD_DATA, ...(initialData || {}) });
    } else {
      setField("photoDataUrl", "");
    }
    stageRef.current?.replayDrop();
    showToast("ID card studio reset to defaults.");
  };

  const handleDownload4K = async () => {
    setExporting(true);
    try {
      await downloadStudioPassPng({ data: activeData, options });
      showToast("Downloaded ultra-sharp 4K front & back ID card PNG (3840 × 2880)!");
    } catch (err) {
      showToast(err.message || "Could not export 4K PNG.");
    } finally {
      setExporting(false);
    }
  };

  const handleShare = async () => {
    const url = activeData.verifyUrl || (typeof window !== "undefined" ? window.location.href : "https://hackastra.xyz/id-card");
    const text =
      mode === "dashboard" && activeData.participantId
        ? "I'm officially attending HackAstra 1.0 (Kurukshetra of Code)! Verify my ID pass:"
        : "Check out my HackAstra 1.0 — Kurukshetra of Code interactive 3D ID Card:";
    if (navigator.share) {
      try {
        await navigator.share({ title: "HackAstra 1.0 Digital ID Card", text, url });
        return;
      } catch (err) {
        if (err?.name === "AbortError") return;
      }
    }
    try {
      await navigator.clipboard.writeText(url);
      showToast("Share link copied to clipboard!");
    } catch {
      showToast(`Share URL: ${url}`);
    }
  };

  return (
    <div className={`idcs-shell ${embedded ? "embedded" : ""}`}>
      <aside className={`idcs-drawer ${drawerOpen ? "" : "collapsed"}`} aria-label="Customize ID card">
        <div className="idcs-drawer-head">
          <div style={{ minWidth: 0 }}>
            <h2 className="idcs-drawer-title">Customize pass</h2>
            <p className="idcs-drawer-sub">
              {activeData.participantId || "HA1-27-XXXXX"} · hackastra.xyz
            </p>
          </div>
          <button
            type="button"
            className="idcs-icon-btn"
            title="Hide customize panel"
            aria-label="Hide customize panel"
            onClick={() => setDrawerOpen(false)}
          >
            ◧
          </button>
        </div>

        <div className="idcs-tabs" role="tablist" aria-label="Customization sections">
          {[
            { id: "card", label: "Card" },
            { id: "physics", label: "Size & Physics" },
          ].map((t) => (
            <button
              key={t.id}
              type="button"
              role="tab"
              aria-selected={tab === t.id}
              className={`idcs-tab ${tab === t.id ? "active" : ""}`}
              onClick={() => setTab(t.id)}
            >
              {t.label}
            </button>
          ))}
        </div>

        <div className="idcs-drawer-body">
          {tab === "card" && (
            <>
              <div className="idcs-field">
                <span className="idcs-label">Attendee photo (stays on your device)</span>
                <input
                  ref={fileInputRef}
                  type="file"
                  accept="image/*"
                  style={{ display: "none" }}
                  onChange={handlePhotoSelect}
                />
                <div className="idcs-upload-row">
                  <button
                    type="button"
                    className="idcs-upload-btn"
                    onClick={() => fileInputRef.current?.click()}
                  >
                    ↑ {activeData.photoDataUrl ? "Change photo" : "Upload attendee photo"}
                  </button>
                  {activeData.photoDataUrl && (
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
              </div>

              <div className="idcs-field">
                <label className="idcs-label" htmlFor="idcs-name">Full Name</label>
                <input
                  id="idcs-name"
                  className="idcs-input"
                  maxLength={36}
                  disabled={lockIdentity}
                  value={activeData.name}
                  placeholder="Enter full name"
                  onChange={(e) => setField("name", e.target.value)}
                />
              </div>

              <div className="idcs-field">
                <label className="idcs-label" htmlFor="idcs-college">College / Institute</label>
                <input
                  id="idcs-college"
                  className="idcs-input"
                  maxLength={60}
                  disabled={lockIdentity}
                  value={activeData.college}
                  placeholder="GL Bajaj Group of Institutions, Mathura"
                  onChange={(e) => setField("college", e.target.value)}
                />
              </div>

              <div className="idcs-field">
                <label className="idcs-label" htmlFor="idcs-branch">Branch &amp; Year</label>
                <input
                  id="idcs-branch"
                  className="idcs-input"
                  maxLength={30}
                  disabled={lockIdentity}
                  value={activeData.branchYear}
                  placeholder="CSE · 2nd Year"
                  onChange={(e) => setField("branchYear", e.target.value)}
                />
              </div>

              <div className="idcs-field">
                <label className="idcs-label" htmlFor="idcs-id">Roll / Badge No.</label>
                <input
                  id="idcs-id"
                  className="idcs-input"
                  maxLength={24}
                  disabled={lockIdentity}
                  value={activeData.participantId}
                  placeholder="HA1-27-XXXXX"
                  onChange={(e) => setField("participantId", e.target.value)}
                />
              </div>

              <div className="idcs-field">
                <label className="idcs-label" htmlFor="idcs-team">Team Name</label>
                <input
                  id="idcs-team"
                  className="idcs-input"
                  maxLength={28}
                  disabled={lockIdentity}
                  value={activeData.teamName}
                  placeholder="Not Assigned"
                  onChange={(e) => setField("teamName", e.target.value)}
                />
              </div>

              <div className="idcs-field">
                <label className="idcs-label" htmlFor="idcs-track">Track</label>
                <select
                  id="idcs-track"
                  className="idcs-select"
                  disabled={lockIdentity}
                  value={activeData.track}
                  onChange={(e) => setField("track", e.target.value)}
                >
                  <option value="">Select track</option>
                  {CARD_TRACKS.map((t) => (
                    <option key={t} value={t}>{t}</option>
                  ))}
                </select>
              </div>

              {mode === "preview" && (
                <p style={{ margin: "2px 0 0", fontSize: "0.72rem", color: "var(--idcs-text-muted)", lineHeight: 1.45 }}>
                  Live preview only — nothing is uploaded or saved. Ready for an official pass?{" "}
                  <Link to="/signup" style={{ color: "var(--idcs-accent)", fontWeight: 600 }}>Register here →</Link>
                </p>
              )}
            </>
          )}

          {tab === "physics" && (
            <>
              <SliderField
                label="Card size"
                value={options.cardSize}
                min={0.3}
                max={0.85}
                step={0.02}
                onChange={(v) => setOpt("cardSize", v)}
              />
              <SliderField
                label="Strap length"
                value={options.strapLength}
                min={0}
                max={1}
                step={0.02}
                onChange={(v) => setOpt("strapLength", v)}
              />
              <SliderField
                label="Strap width"
                value={options.strapWidth}
                min={0.4}
                max={1.6}
                step={0.04}
                onChange={(v) => setOpt("strapWidth", v)}
              />

              <div className="idcs-divider" />

              <SliderField
                label="Gravity"
                value={options.gravity}
                min={0}
                max={2.5}
                step={0.05}
                onChange={(v) => setOpt("gravity", v)}
              />
              <SliderField
                label="Damping"
                value={options.damping}
                min={0}
                max={1}
                step={0.02}
                onChange={(v) => setOpt("damping", v)}
              />
              <SliderField
                label="Elasticity"
                value={options.elasticity}
                min={0}
                max={1}
                step={0.02}
                onChange={(v) => setOpt("elasticity", v)}
              />
              <SliderField
                label="Breeze"
                value={options.breeze}
                min={0}
                max={1}
                step={0.02}
                onChange={(v) => setOpt("breeze", v)}
              />

              <ToggleRow
                label="Interactive drag and flip"
                checked={options.interactive}
                onToggle={() => setOpt("interactive", !options.interactive)}
              />
              <ToggleRow
                label="Drop-in intro animation"
                checked={options.dropIntro}
                onToggle={() => setOpt("dropIntro", !options.dropIntro)}
              />
            </>
          )}
        </div>

        <div className="idcs-drawer-foot">
          <button
            type="button"
            className="idcs-icon-btn"
            title="Reset to defaults"
            aria-label="Reset to defaults"
            onClick={handleReset}
          >
            ↺
          </button>
          <button
            type="button"
            className="idcs-foot-btn primary"
            disabled={exporting}
            onClick={handleDownload4K}
          >
            {exporting ? "Rendering 4K…" : "↓ Download 4K PNG"}
          </button>
        </div>
      </aside>

      <div className="idcs-stage-pane">
        <div className="idcs-top-bar">
          <div className="idcs-pill-row">
            {!embedded && (
              <Link to={backTo} className="idcs-glass-pill">
                ← {backLabel}
              </Link>
            )}
            {!drawerOpen && (
              <button type="button" className="idcs-glass-pill" onClick={() => setDrawerOpen(true)}>
                ⚙ Customize
              </button>
            )}
            <button
              type="button"
              className="idcs-glass-pill"
              onClick={() => stageRef.current?.replayDrop()}
              title="Replay drop-in animation"
            >
              ↻ <span className="idcs-pill-hide-sm">Replay drop</span>
            </button>
            <button
              type="button"
              className="idcs-glass-pill"
              onClick={() => stageRef.current?.flip()}
              title="Flip card front / back"
            >
              ⇄ {showingBack ? "Front" : "Back"}
            </button>
          </div>

          <div className="idcs-pill-row">
            <button type="button" className="idcs-glass-pill idcs-pill-hide-sm" onClick={handleShare}>
              Share ↗
            </button>
            <button
              type="button"
              className="idcs-glass-pill accent"
              disabled={exporting}
              onClick={handleDownload4K}
            >
              {exporting ? "Rendering 4K…" : "Download 4K PNG"}
            </button>
          </div>
        </div>

        <IdCardStage3D
          ref={stageRef}
          data={activeData}
          options={options}
          dropOnMount={options.dropIntro}
          onSideChange={setShowingBack}
        />

        <div className="idcs-bottom-bar" style={{ justifyContent: "center", gap: 20 }}>
          <span className="idcs-hint">Drag to swing and stretch · Click to flip</span>
          <span className="idcs-res">{CARD_DIMENSIONS.label}</span>
        </div>
      </div>
    </div>
  );
}

function SliderField({ label, value, min, max, step, onChange }) {
  return (
    <div className="idcs-field">
      <div className="idcs-label-row">
        <span className="idcs-label">{label}</span>
        <span className="idcs-val-readout">{Number(value).toFixed(2)}</span>
      </div>
      <input
        type="range"
        className="idcs-slider"
        min={min}
        max={max}
        step={step}
        value={value}
        onChange={(e) => onChange(parseFloat(e.target.value))}
      />
    </div>
  );
}

function ToggleRow({ label, checked, onToggle }) {
  return (
    <button type="button" className="idcs-toggle-row" aria-pressed={checked} onClick={onToggle}>
      <span>{label}</span>
      <span className={`idcs-switch ${checked ? "on" : ""}`} aria-hidden="true" />
    </button>
  );
}
