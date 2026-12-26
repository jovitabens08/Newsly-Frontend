import { useCallback, useEffect, useMemo, useState } from "react";
import { api } from "../api";
import ArticleCard from "../components/ArticleCard.jsx";
import { EmptyState, ErrorState, SkeletonGrid } from "../components/States.jsx";

const PAGE_SIZE = 12;

export default function Home() {
  const [articles, setArticles] = useState([]);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState("");
  const [category, setCategory] = useState("All");
  const [visible, setVisible] = useState(PAGE_SIZE);

  const load = useCallback(() => {
    setLoading(true);
    setError("");
    api
      .articles()
      .then((data) => {
        const list = Array.isArray(data) ? data : [];
        list.sort((a, b) => new Date(b.publishedAt) - new Date(a.publishedAt));
        setArticles(list);
      })
      .catch((e) => setError(e.message))
      .finally(() => setLoading(false));
  }, []);

  useEffect(load, [load]);

  const categories = useMemo(
    () => ["All", ...Array.from(new Set(articles.map((a) => a.category).filter(Boolean))).sort()],
    [articles]
  );

  const filtered = useMemo(
    () => (category === "All" ? articles : articles.filter((a) => a.category === category)),
    [articles, category]
  );

  useEffect(() => setVisible(PAGE_SIZE), [category]);

  const [lead, ...rest] = filtered;
  const shown = rest.slice(0, visible - 1);

  return (
    <>
      <section className="page-head">
        <h1>Today's headlines</h1>
        <p className="lede">The latest from every source you follow, gathered in one place.</p>
      </section>

      {categories.length > 1 && (
        <div className="chips" role="tablist" aria-label="Filter by category">
          {categories.map((c) => (
            <button
              key={c}
              role="tab"
              aria-selected={c === category}
              className={`chip ${c === category ? "is-active" : ""}`}
              onClick={() => setCategory(c)}
            >
              {c}
            </button>
          ))}
        </div>
      )}

      {loading ? (
        <SkeletonGrid />
      ) : error ? (
        <ErrorState message={error} onRetry={load} />
      ) : filtered.length === 0 ? (
        <EmptyState title="No articles yet">
          {category === "All"
            ? "Once articles are added to the database they'll appear here."
            : `Nothing in ${category} right now. Try another category.`}
        </EmptyState>
      ) : (
        <>
          <ArticleCard article={lead} featured />
          <div className="grid">
            {shown.map((a) => (
              <ArticleCard key={a._id} article={a} />
            ))}
          </div>
          {rest.length > shown.length && (
            <div className="center">
              <button className="btn btn-secondary" onClick={() => setVisible((v) => v + PAGE_SIZE)}>
                Show more
              </button>
            </div>
          )}
        </>
      )}
    </>
  );
}
