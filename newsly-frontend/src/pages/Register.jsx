import { useState } from "react";
import { Link, Navigate, useNavigate } from "react-router-dom";
import { api } from "../api";
import { useAuth } from "../context/AuthContext.jsx";
import { useToast } from "../context/ToastContext.jsx";
import { Logo } from "../components/Icons.jsx";

export default function Register() {
  const { isLoggedIn } = useAuth();
  const toast = useToast();
  const navigate = useNavigate();
  const [form, setForm] = useState({ name: "", email: "", password: "" });
  const [error, setError] = useState("");
  const [busy, setBusy] = useState(false);

  if (isLoggedIn) return <Navigate to="/articles" replace />;

  const set = (k) => (e) => setForm({ ...form, [k]: e.target.value });

  const submit = async (e) => {
    e.preventDefault();
    setError("");
    if (form.password.length < 6) return setError("Use a password with at least 6 characters.");
    setBusy(true);
    try {
      await api.register({ name: form.name.trim(), email: form.email.trim(), password: form.password });
      toast("Account created. Please log in.", "success");
      navigate("/login");
    } catch (err) {
      setError(err.message);
    } finally {
      setBusy(false);
    }
  };

  return (
    <div className="auth">
      <Logo size={40} />
      <h1>Create your account</h1>
      <p className="lede">Save articles and pick up where you left off.</p>
      <form onSubmit={submit} className="form">
        <label>
          Name
          <input required autoComplete="name" value={form.name} onChange={set("name")} />
        </label>
        <label>
          Email
          <input type="email" required autoComplete="email" value={form.email} onChange={set("email")} />
        </label>
        <label>
          Password
          <input type="password" required autoComplete="new-password" value={form.password} onChange={set("password")} />
        </label>
        {error && <div className="form-error" role="alert">{error}</div>}
        <button className="btn btn-primary btn-block" disabled={busy}>
          {busy ? "Creating account…" : "Create account"}
        </button>
      </form>
      <p className="muted">Already have an account? <Link to="/login">Log in</Link></p>
    </div>
  );
}
