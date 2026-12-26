import { Link, useNavigate } from "react-router-dom";
import { useAuth } from "../context/AuthContext.jsx";
import { useToast } from "../context/ToastContext.jsx";
import { timeAgo } from "../utils";
import { BookmarkIcon } from "./Icons.jsx";

export default function ArticleCard({ article, featured = false }) {
  const { isLoggedIn, bookmarkIds, toggleBookmark } = useAuth();
  const toast = useToast();
  const navigate = useNavigate();
  const saved = bookmarkIds.has(article._id);

  const onBookmark = async (e) => {
    e.preventDefault();
    e.stopPropagation();
    if (!isLoggedIn) {
      toast("Log in to save articles for later.");
      navigate("/login", { state: { from: "/articles" } });
      return;
    }
    try {
      const nowSaved = await toggleBookmark(article._id);
      toast(nowSaved ? "Saved" : "Removed from saved", "success");
    } catch (err) {
      toast(err.message, "error");
    }
  };

  return (
    <article className={`card ${featured ? "card-featured" : ""}`}>
      <Link to={`/articles/${article._id}`} className="card-link">
        {article.imageUrl ? (
          <div className="card-media">
            <img src={article.imageUrl} alt="" loading="lazy" onError={(e) => (e.currentTarget.parentElement.style.display = "none")} />
          </div>
        ) : null}
        <div className="card-body">
          <div className="card-meta">
            <span className="tag">{article.category}</span>
            <span className="muted">{article.sourceName}</span>
            <span className="muted">{timeAgo(article.publishedAt)}</span>
          </div>
          <h3 className="card-title">{article.title}</h3>
          {article.description && <p className="card-desc">{article.description}</p>}
        </div>
      </Link>
      <button
        className={`bookmark-btn ${saved ? "is-saved" : ""}`}
        onClick={onBookmark}
        aria-pressed={saved}
        aria-label={saved ? "Remove bookmark" : "Save article"}
      >
        <BookmarkIcon filled={saved} />
      </button>
    </article>
  );
}
