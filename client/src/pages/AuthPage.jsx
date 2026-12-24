import React, { useState } from "react";
import { Navigate, useLocation, useNavigate } from "react-router-dom";
import { useAuth } from "../context/AuthContext.jsx";
import { useSite } from "../context/SiteContext.jsx";
import PageHero from "../components/PageHero.jsx";
import MarqueeTapes from "../components/MarqueeTapes.jsx";

export default function AuthPage({ defaultMode = "login" }) {
  const { isAuthenticated, login, signup } = useAuth();
  const { showToast } = useSite();
  const navigate = useNavigate();
  const location = useLocation();
  const [mode, setMode] = useState(defaultMode);
  const [form, setForm] = useState({ name: "", email: "", password: "" });
  const [busy, setBusy] = useState(false);

  if (isAuthenticated) {
    return <Navigate to={location.state?.from || "/dashboard"} replace />;
  }

  const handleSubmit = async (e) => {
    e.preventDefault();
    setBusy(true);
    try {
      if (mode === "signup") {
        await signup(form);
        showToast("Account created! Complete registration to unlock your Digital Pass.");
      } else {
        await login({ email: form.email, password: form.password });
        showToast("Welcome back to HackAstra 1.0!");
      }
      navigate("/dashboard");
    } catch (err) {
      showToast(err.message || "Authentication failed.");
    } finally {
      setBusy(false);
    }
  };

  return (
    <>
      <PageHero
        crumb={mode === "signup" ? "Sign Up" : "Login"}
        tag="Participant Portal"
        tagVariant="gold"
        title="Claim Your"
        highlight="HackAstra Pass"
        description="Sign in or create an account to register, form your team, and unlock your personalized QR Digital ID Card."
      />

      <section className="section" style={{ paddingTop: 36 }}>
        <div className="container">
          <div className="paper-card taped" style={{ maxWidth: 480, marginInline: "auto" }}>
            <div className="pill-group" style={{ justifyContent: "center", marginBottom: 20 }}>
              <button
                type="button"
                className={`pill ${mode === "login" ? "active" : ""}`}
                onClick={() => setMode("login")}
              >
                Sign In
              </button>
              <button
                type="button"
                className={`pill ${mode === "signup" ? "active" : ""}`}
                onClick={() => setMode("signup")}
              >
                Create Account
              </button>
            </div>

            <form className="form-grid" onSubmit={handleSubmit}>
              {mode === "signup" && (
                <div className="field full">
                  <label htmlFor="auth-name">Full Name *</label>
                  <input
                    id="auth-name"
                    required
                    placeholder="Your name as on your ID card"
                    value={form.name}
                    onChange={(e) => setForm({ ...form, name: e.target.value })}
                  />
                </div>
              )}

              <div className="field full">
                <label htmlFor="auth-email">Email Address *</label>
                <input
                  id="auth-email"
                  type="email"
                  required
                  placeholder="you@college.edu"
                  value={form.email}
                  onChange={(e) => setForm({ ...form, email: e.target.value })}
                />
              </div>

              <div className="field full">
                <label htmlFor="auth-password">Password *</label>
                <input
                  id="auth-password"
                  type="password"
                  required
                  minLength={6}
                  placeholder={mode === "signup" ? "Minimum 6 characters" : "Enter your password"}
                  value={form.password}
                  onChange={(e) => setForm({ ...form, password: e.target.value })}
                />
              </div>

              <div className="field full">
                <button type="submit" className="btn btn-primary" style={{ width: "100%" }} disabled={busy}>
                  {busy
                    ? "Please wait..."
                    : mode === "signup"
                    ? "Create Account & Continue →"
                    : "Sign In to Dashboard →"}
                </button>
              </div>
            </form>
          </div>
        </div>
      </section>

      <MarqueeTapes />
    </>
  );
}
