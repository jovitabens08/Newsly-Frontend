import { useCallback, useEffect, useState } from "react";
import { Link } from "react-router-dom";
import { api } from "../api";
import { useAuth } from "../context/AuthContext.jsx";
import { EmptyState, ErrorState, SkeletonGrid } from "../components/States.jsx";
import { timeAgo } from "../utils";

export default function History() {
  const { token } = useAuth();
  const [items, setItems] = useState([]);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState("");

  const load = useCallback(() => {
    setLoading(true);
    setError("");
    api
      .history(token)
      .then((d) => setItems((Array.isArray(d) ? d : []).filter((h) => h.articleId)))
      .catch((e) => setError(e.message))
      .finally(() => setLoading(false));
  }, [token]);

  useEffect(load, [load]);

  return (
    <>
      <section className="page-head">
        <h1>Reading history</h1>
        <p className="lede">Articles you've opened, most recent first.</p>
      </section>
      {loading ? (
        <SkeletonGrid count={3} />
      ) : error ? (
        <ErrorState message={error} onRetry={load} />
      ) : items.length === 0 ? (
        <EmptyState title="No history yet">
          Articles you open will show up here. <Link to="/articles">Start reading</Link>
        </EmptyState>
      ) : (
        <ul className="history">
          {items.map((h) => (
            <li key={h._id}>
              <Link to={`/articles/${h.articleId._id}`}>
                <span className="history-title">{h.articleId.title}</span>
                <span className="muted">{h.articleId.sourceName} · read {timeAgo(h.readAt)}</span>
              </Link>
            </li>
          ))}
        </ul>
      )}
    </>
  );
}
