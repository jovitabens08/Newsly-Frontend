const BASE = import.meta.env.VITE_API_URL || "/api";

async function request(path, { method = "GET", body, token } = {}) {
  const headers = {};
  if (body) headers["Content-Type"] = "application/json";
  if (token) headers.Authorization = `Bearer ${token}`;

  let res;
  try {
    res = await fetch(`${BASE}${path}`, {
      method,
      headers,
      body: body ? JSON.stringify(body) : undefined,
    });
  } catch {
    throw new Error("Can't reach the server. Check that the backend is running on port 3001.");
  }

  let data = null;
  try {
    data = await res.json();
  } catch {
    /* empty body */
  }

  if (!res.ok) {
    throw new Error(data?.message || `Request failed (${res.status})`);
  }
  return data;
}

export const api = {
  register: (user) => request("/register", { method: "POST", body: user }),
  login: (cred) => request("/login", { method: "POST", body: cred }),
  articles: () => request("/articles"),
  article: (id) => request(`/articles/${id}`),
  search: (q) => request(`/articles/search?q=${encodeURIComponent(q)}`),
  bookmarks: (token) => request("/bookmarks", { token }),
  addBookmark: (id, token) => request(`/bookmarks/${id}`, { method: "POST", token }),
  removeBookmark: (id, token) => request(`/bookmarks/${id}`, { method: "DELETE", token }),
  history: (token) => request("/history", { token }),
  addHistory: (id, token) => request(`/history/${id}`, { method: "POST", token }),
};
