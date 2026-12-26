import { useCallback, useEffect, useState } from "react";
import { Link } from "react-router-dom";
import { api } from "../api";
import { useAuth } from "../context/AuthContext.jsx";
import ArticleCard from "../components/ArticleCard.jsx";
import { EmptyState, ErrorState, SkeletonGrid } from "../components/States.jsx";

export default function Bookmarks() {
  const { token, bookmarkIds } = useAuth();
  const [items, setItems] = useState([]);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState("");

  const load = useCallback(() => {
    setLoading(true);
    setError("");
    api
      .bookmarks(token)
      .then((d) => setItems((Array.isArray(d) ? d : []).map((b) => b.articleId).filter(Boolean).reverse()))
      .catch((e) => setError(e.message))
      .finally(() => setLoading(false));
  }, [token]);

  useEffect(load, [load]);

  // hide cards that were un-saved from this page
  const visible = items.filter((a) => bookmarkIds.has(a._id));

  return (
    <>
      <section className="page-head">
        <h1>Saved articles</h1>
        <p className="lede">Stories you've set aside to read later.</p>
      </section>
      {loading ? (
        <SkeletonGrid count={3} />
      ) : error ? (
        <ErrorState message={error} onRetry={load} />
      ) : visible.length === 0 ? (
        <EmptyState title="Nothing saved yet">
          Tap the bookmark on any story to keep it here. <Link to="/articles">Browse headlines</Link>
        </EmptyState>
      ) : (
        <div className="grid">{visible.map((a) => <ArticleCard key={a._id} article={a} />)}</div>
      )}
    </>
  );
}
