import { useEffect, useState } from "react";
import { Link, useNavigate, useParams } from "react-router-dom";
import { api } from "../api";
import { useAuth } from "../context/AuthContext.jsx";
import { useToast } from "../context/ToastContext.jsx";
import { ArrowLeftIcon, BookmarkIcon, ClockIcon, ExternalIcon } from "../components/Icons.jsx";
import { ErrorState } from "../components/States.jsx";
import { formatDate, readingTime } from "../utils";

export default function ArticleDetail() {
  const { id } = useParams();
  const { token, isLoggedIn, bookmarkIds, toggleBookmark } = useAuth();
  const toast = useToast();
  const navigate = useNavigate();
  const [article, setArticle] = useState(null);
  const [error, setError] = useState("");
  const [loading, setLoading] = useState(true);

  useEffect(() => {
    setLoading(true);
    setError("");
    api
      .article(id)
      .then(setArticle)
      .catch((e) => setError(e.message))
      .finally(() => setLoading(false));
  }, [id]);

  // Record in reading history for logged-in users
  useEffect(() => {
    if (token && article?._id) api.addHistory(article._id, token).catch(() => {});
  }, [token, article?._id]);

  const saved = article && bookmarkIds.has(article._id);

  const onBookmark = async () => {
    if (!isLoggedIn) {
      toast("Log in to save articles for later.");
      navigate("/login", { state: { from: `/articles/${id}` } });
      return;
    }
    try {
      const nowSaved = await toggleBookmark(article._id);
      toast(nowSaved ? "Saved" : "Removed from saved", "success");
    } catch (e) {
      toast(e.message, "error");
    }
  };

  if (loading) {
    return (
      <div className="reader" aria-busy="true">
        <div className="sk sk-line short" />
        <div className="sk sk-title" />
        <div className="sk sk-line" />
        <div className="sk sk-line mid" />
      </div>
    );
  }
  if (error) return <ErrorState message={error} />;

  const body = article.content || article.description;
  const paragraphs = body ? body.split(/\n{1,}/).filter(Boolean) : [];

  return (
    <article className="reader">
      <button className="back" onClick={() => navigate(-1)}>
        <ArrowLeftIcon /> Back
      </button>

      <div className="card-meta">
        <span className="tag">{article.category}</span>
        <span className="muted">{article.sourceName}</span>
      </div>
      <h1 className="reader-title">{article.title}</h1>
      <p className="byline">
        By {article.author} · {formatDate(article.publishedAt)}
        <span className="dot-sep">
          <ClockIcon width={15} height={15} /> {readingTime(body)} min read
        </span>
      </p>

      <div className="reader-actions">
        <button className={`btn ${saved ? "btn-secondary" : "btn-primary"}`} onClick={onBookmark}>
          <BookmarkIcon filled={saved} /> {saved ? "Saved" : "Save for later"}
        </button>
        <a className="btn btn-ghost" href={article.url} target="_blank" rel="noopener noreferrer">
          Read original <ExternalIcon />
        </a>
      </div>

      {article.imageUrl && (
        <img className="reader-img" src={article.imageUrl} alt="" onError={(e) => (e.currentTarget.style.display = "none")} />
      )}

      {article.summary && (
        <aside className="summary">
          <strong>Summary</strong>
          <p>{article.summary}</p>
        </aside>
      )}

      <div className="prose">
        {paragraphs.length ? paragraphs.map((p, i) => <p key={i}>{p}</p>) : (
          <p className="muted">
            Full text isn't stored for this article. <a href={article.url} target="_blank" rel="noopener noreferrer">Read it at {article.sourceName}</a>.
          </p>
        )}
      </div>

      <p className="back-link"><Link to="/articles">← All headlines</Link></p>
    </article>
  );
}
