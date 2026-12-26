import { createContext, useCallback, useContext, useEffect, useMemo, useState } from "react";
import { api } from "../api";
import { decodeToken } from "../utils";

const AuthContext = createContext(null);
const TOKEN_KEY = "newsly_token";

export function AuthProvider({ children }) {
  const [token, setToken] = useState(() => localStorage.getItem(TOKEN_KEY));
  const [bookmarkIds, setBookmarkIds] = useState(new Set());

  const user = useMemo(() => {
    if (!token) return null;
    const payload = decodeToken(token);
    if (!payload) return null;
    if (payload.exp && payload.exp * 1000 < Date.now()) return null;
    return payload; // { id, email, role }
  }, [token]);

  const logout = useCallback(() => {
    localStorage.removeItem(TOKEN_KEY);
    setToken(null);
    setBookmarkIds(new Set());
  }, []);

  // Drop an invalid/expired token
  useEffect(() => {
    if (token && !user) logout();
  }, [token, user, logout]);

  // Load bookmark ids once logged in so cards can show a filled icon
  useEffect(() => {
    if (!token) return;
    api
      .bookmarks(token)
      .then((list) =>
        setBookmarkIds(new Set(list.map((b) => b.articleId?._id).filter(Boolean)))
      )
      .catch(() => {});
  }, [token]);

  const login = async (email, password) => {
    const data = await api.login({ email, password });
    // Backend answers failed logins with 200 and no token, so check for it.
    if (!data?.Token) throw new Error(data?.message || "Login failed");
    localStorage.setItem(TOKEN_KEY, data.Token);
    setToken(data.Token);
  };

  const toggleBookmark = async (articleId) => {
    if (!token) throw new Error("Log in to save articles.");
    const saved = bookmarkIds.has(articleId);
    // optimistic update
    setBookmarkIds((prev) => {
      const next = new Set(prev);
      saved ? next.delete(articleId) : next.add(articleId);
      return next;
    });
    try {
      if (saved) await api.removeBookmark(articleId, token);
      else await api.addBookmark(articleId, token);
      return !saved;
    } catch (err) {
      setBookmarkIds((prev) => {
        const next = new Set(prev);
        saved ? next.add(articleId) : next.delete(articleId);
        return next;
      });
      throw err;
    }
  };

  const value = {
    token,
    user,
    isLoggedIn: Boolean(user),
    login,
    logout,
    bookmarkIds,
    toggleBookmark,
    setBookmarkIds,
  };

  return <AuthContext.Provider value={value}>{children}</AuthContext.Provider>;
}

export const useAuth = () => useContext(AuthContext);
