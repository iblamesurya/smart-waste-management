import { useState } from "react";
import axios from "axios";
import "./Auth.css";

const AUTH_API = "/auth";

export default function Auth({ onLoggedIn }) {
  const [mode, setMode] = useState("login"); // login | register | forgot

  const [lUsername, setLUsername] = useState("");
  const [lPassword, setLPassword] = useState("");

  const [rUsername, setRUsername] = useState("");
  const [rEmail, setREmail] = useState("");
  const [rPassword, setRPassword] = useState("");

  const [fEmail, setFEmail] = useState("");
  const [fNewPassword, setFNewPassword] = useState("");

  const [error, setError] = useState("");
  const [notice, setNotice] = useState("");
  const [loading, setLoading] = useState(false);

  const handleLogin = async (e) => {
    e.preventDefault();
    setError("");
    setLoading(true);
    try {
      const res = await axios.post(`${AUTH_API}/login`, {
        username: lUsername,
        password: lPassword,
      });
      localStorage.setItem("swm_user", JSON.stringify(res.data));
      onLoggedIn(res.data);
    } catch (err) {
      setError(err.response?.data?.message || "Login failed");
    } finally {
      setLoading(false);
    }
  };

  const handleRegister = async (e) => {
    e.preventDefault();
    setError("");
    setNotice("");
    setLoading(true);
    try {
      await axios.post(`${AUTH_API}/register`, {
        username: rUsername,
        email: rEmail,
        password: rPassword,
      });
      setNotice("Account created — you can log in now.");
      setMode("login");
      setLUsername(rUsername);
      setRUsername("");
      setREmail("");
      setRPassword("");
    } catch (err) {
      setError(err.response?.data?.message || "Registration failed");
    } finally {
      setLoading(false);
    }
  };

  const handleForgot = async (e) => {
    e.preventDefault();
    setError("");
    setNotice("");
    setLoading(true);
    try {
      await axios.post(`${AUTH_API}/forgot-password`, {
        email: fEmail,
        newPassword: fNewPassword,
      });
      setNotice("Password updated — you can log in now.");
      setMode("login");
      setFEmail("");
      setFNewPassword("");
    } catch (err) {
      setError(err.response?.data?.message || "Reset failed");
    } finally {
      setLoading(false);
    }
  };

  return (
    <div className="auth-screen">
      <div className="auth-card">
        <div className="auth-brand">
          <div className="auth-mark">♻️</div>
          <h1>Smart Waste</h1>
          <p>Municipal Waste Monitoring Dashboard</p>
        </div>

        <div className="auth-tabs">
          <button className={mode === "login" ? "tab active" : "tab"} onClick={() => { setMode("login"); setError(""); setNotice(""); }}>
            Login
          </button>
          <button className={mode === "register" ? "tab active" : "tab"} onClick={() => { setMode("register"); setError(""); setNotice(""); }}>
            Register
          </button>
        </div>

        {error && <div className="auth-msg err">{error}</div>}
        {notice && <div className="auth-msg ok">{notice}</div>}

        {mode === "login" && (
          <form onSubmit={handleLogin} className="auth-form">
            <div className="field">
              <label>Username</label>
              <input value={lUsername} onChange={(e) => setLUsername(e.target.value)} required />
            </div>
            <div className="field">
              <label>Password</label>
              <input type="password" value={lPassword} onChange={(e) => setLPassword(e.target.value)} required />
            </div>
            <button className="btn" type="submit" disabled={loading}>
              {loading ? "Signing in..." : "Sign In"}
            </button>
            <button type="button" className="link-btn" onClick={() => { setMode("forgot"); setError(""); setNotice(""); }}>
              Forgot password?
            </button>
          </form>
        )}

        {mode === "register" && (
          <form onSubmit={handleRegister} className="auth-form">
            <div className="field">
              <label>Username</label>
              <input value={rUsername} onChange={(e) => setRUsername(e.target.value)} required />
            </div>
            <div className="field">
              <label>Email</label>
              <input type="email" value={rEmail} onChange={(e) => setREmail(e.target.value)} required />
            </div>
            <div className="field">
              <label>Password</label>
              <input type="password" value={rPassword} onChange={(e) => setRPassword(e.target.value)} required />
            </div>
            <button className="btn" type="submit" disabled={loading}>
              {loading ? "Creating account..." : "Create Account"}
            </button>
          </form>
        )}

        {mode === "forgot" && (
          <form onSubmit={handleForgot} className="auth-form">
            <div className="field">
              <label>Registered Email</label>
              <input type="email" value={fEmail} onChange={(e) => setFEmail(e.target.value)} required />
            </div>
            <div className="field">
              <label>New Password</label>
              <input type="password" value={fNewPassword} onChange={(e) => setFNewPassword(e.target.value)} required />
            </div>
            <button className="btn" type="submit" disabled={loading}>
              {loading ? "Updating..." : "Reset Password"}
            </button>
            <button type="button" className="link-btn" onClick={() => { setMode("login"); setError(""); setNotice(""); }}>
              Back to login
            </button>
          </form>
        )}
      </div>
    </div>
  );
}