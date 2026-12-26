import { useEffect, useState } from "react";
import { useSearchParams } from "react-router-dom";
import { api } from "../api";
import ArticleCard from "../components/ArticleCard.jsx";
import { EmptyState, ErrorState, SkeletonGrid } from "../components/States.jsx";

export default function SearchPage() {
  const [params] = useSearchParams();
  const q = params.get("q")?.trim() || "";
  const [results, setResults] = useState([]);
  const [loading, setLoading] = useState(false);
  const [error, setError] = useState("");

  useEffect(() => {
    if (!q) return setResults([]);
    setLoading(true);
    setError("");
    api
      .search(q)
      .then((d) => setResults(Array.isArray(d) ? d : []))
      .catch((e) => setError(e.message))
      .finally(() => setLoading(false));
  }, [q]);

  return (
    <>
      <section className="page-head">
        <h1>{q ? `Results for “${q}”` : "Search"}</h1>
        {q && !loading && !error && (
          <p className="lede">{results.length} {results.length === 1 ? "article" : "articles"} found</p>
        )}
      </section>

      {!q ? (
        <EmptyState title="Search the headlines">Type a topic in the search bar above, like “climate” or “cricket”.</EmptyState>
      ) : loading ? (
        <SkeletonGrid count={3} />
      ) : error ? (
        <ErrorState message={error} />
      ) : results.length === 0 ? (
        <EmptyState title="No matches">Nothing matched “{q}”. Try a shorter or different keyword.</EmptyState>
      ) : (
        <div className="grid">
          {results.map((a) => <ArticleCard key={a._id} article={a} />)}
        </div>
      )}
    </>
  );
}
