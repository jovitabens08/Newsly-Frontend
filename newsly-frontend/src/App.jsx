import { Navigate, Route, Routes, useLocation } from "react-router-dom";
import Navbar from "./components/Navbar.jsx";
import Home from "./pages/Home.jsx";
import ArticleDetail from "./pages/ArticleDetail.jsx";
import SearchPage from "./pages/SearchPage.jsx";
import Login from "./pages/Login.jsx";
import Register from "./pages/Register.jsx";
import Bookmarks from "./pages/Bookmarks.jsx";
import History from "./pages/History.jsx";
import { useAuth } from "./context/AuthContext.jsx";

function Protected({ children }) {
  const { isLoggedIn } = useAuth();
  const location = useLocation();
  if (!isLoggedIn) return <Navigate to="/login" replace state={{ from: location.pathname }} />;
  return children;
}

export default function App() {
  return (
    <>
      <Navbar />
      <main className="container">
        <Routes>
          <Route path="/" element={<Navigate to="/articles" replace />} />
          <Route path="/articles" element={<Home />} />
          <Route path="/articles/:id" element={<ArticleDetail />} />
          <Route path="/search" element={<SearchPage />} />
          <Route path="/login" element={<Login />} />
          <Route path="/register" element={<Register />} />
          <Route path="/bookmarks" element={<Protected><Bookmarks /></Protected>} />
          <Route path="/history" element={<Protected><History /></Protected>} />
          <Route path="*" element={<NotFound />} />
        </Routes>
      </main>
      <footer className="footer">
        <span>Newsly</span>
        <span className="muted">News from many sources, in one calm place.</span>
      </footer>
    </>
  );
}

function NotFound() {
  return (
    <div className="empty">
      <h2>Page not found</h2>
      <p>The page you're looking for doesn't exist. Try the latest headlines instead.</p>
    </div>
  );
}
