import { useEffect, useState } from "react";
import { Link, NavLink, useLocation, useNavigate } from "react-router-dom";
import { useAuth } from "../context/AuthContext.jsx";
import { Logo, MoonIcon, SearchIcon, SunIcon } from "./Icons.jsx";

function useTheme() {
  const [theme, setTheme] = useState(
    () =>
      localStorage.getItem("newsly_theme") ||
      (window.matchMedia("(prefers-color-scheme: dark)").matches ? "dark" : "light")
  );
  useEffect(() => {
    document.documentElement.dataset.theme = theme;
    localStorage.setItem("newsly_theme", theme);
  }, [theme]);
  return [theme, () => setTheme((t) => (t === "dark" ? "light" : "dark"))];
}

export default function Navbar() {
  const { isLoggedIn, user, logout } = useAuth();
  const [theme, toggleTheme] = useTheme();
  const navigate = useNavigate();
  const location = useLocation();
  const [q, setQ] = useState("");

  // keep the box in sync with the URL on the search page
  useEffect(() => {
    if (location.pathname === "/search") {
      setQ(new URLSearchParams(location.search).get("q") || "");
    }
  }, [location]);

  const submit = (e) => {
    e.preventDefault();
    const term = q.trim();
    if (term) navigate(`/search?q=${encodeURIComponent(term)}`);
  };

  return (
    <header className="nav">
      <div className="nav-inner">
        <Link to="/articles" className="brand" aria-label="Newsly home">
          <Logo />
          <span>Newsly</span>
        </Link>

        <form className="nav-search" onSubmit={submit} role="search">
          <SearchIcon />
          <input
            value={q}
            onChange={(e) => setQ(e.target.value)}
            placeholder="Search headlines"
            aria-label="Search headlines"
          />
        </form>

        <nav className="nav-links">
          {isLoggedIn && (
            <>
              <NavLink to="/bookmarks">Saved</NavLink>
              <NavLink to="/history">History</NavLink>
            </>
          )}
          <button className="icon-btn" onClick={toggleTheme} aria-label="Toggle dark mode">
            {theme === "dark" ? <SunIcon /> : <MoonIcon />}
          </button>
          {isLoggedIn ? (
            <div className="user-chip">
              <span className="avatar" title={user.email}>
                {user.email?.[0]?.toUpperCase()}
              </span>
              <button className="btn btn-ghost btn-sm" onClick={() => { logout(); navigate("/articles"); }}>
                Log out
              </button>
            </div>
          ) : (
            <>
              <Link className="btn btn-ghost btn-sm" to="/login">Log in</Link>
              <Link className="btn btn-primary btn-sm" to="/register">Sign up</Link>
            </>
          )}
        </nav>
      </div>
    </header>
  );
}
