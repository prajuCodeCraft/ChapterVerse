
import { useEffect, useState } from "react";
import "./index.css";
import Community from "./Community.jsx";

const API = "http://localhost:5000/api";

export default function App() {
  const [page, setPage] = useState("Home");
  const [token, setToken] = useState(localStorage.getItem("cv_token") || "");
  const [user, setUser] = useState(null);
  const [books, setBooks] = useState([]);
  const [loading, setLoading] = useState(false);
  const [message, setMessage] = useState("");
  const [authMode, setAuthMode] = useState("login");
  const [form, setForm] = useState({ name: "", email: "", password: "" });
  const [bookForm, setBookForm] = useState({ title: "", description: "" });
  const [editingId, setEditingId] = useState(null);
  const [poems, setPoems] = useState(() => {
    try {
      return JSON.parse(localStorage.getItem("cv_poems") || "[]");
    } catch {
      return [];
    }
  });
  const [poem, setPoem] = useState({ title: "", content: "" });

  const request = async (path, options = {}) => {
    const response = await fetch(`${API}${path}`, {
      ...options,
      headers: {
        "Content-Type": "application/json",
        ...(token ? { Authorization: `Bearer ${token}` } : {}),
        ...options.headers
      }
    });

    const data = await response.json().catch(() => ({}));

    if (!response.ok) {
      throw new Error(data.message || data.error || `Request failed: ${response.status}`);
    }

    return data;
  };

  const loadBooks = async () => {
    if (!token) return;
    try {
      setLoading(true);
      const data = await request("/books");
      const list = Array.isArray(data)
  ? data
  : data.books || data.data?.books || data.data || [];

console.log("Books API response:", data);
console.log("Books list:", list);

setBooks(Array.isArray(list) ? list : []);
    } catch (error) {
      setMessage(error.message);
    } finally {
      setLoading(false);
    }
  };

  useEffect(() => {
    if (token) loadBooks();
  }, [token]);

  useEffect(() => {
    localStorage.setItem("cv_poems", JSON.stringify(poems));
  }, [poems]);

  const handleAuth = async (e) => {
    e.preventDefault();
    setMessage("");

    try {
      setLoading(true);
      const endpoint = authMode === "login" ? "/auth/login" : "/auth/register";
      const payload = authMode === "login"
        ? { email: form.email, password: form.password }
        : form;

      const data = await request(endpoint, {
        method: "POST",
        body: JSON.stringify(payload)
      });

      if (authMode === "register" && !data.token) {
        setMessage("Registration successful! Please log in.");
        setAuthMode("login");
        return;
      }

      if (!data.token) {
        throw new Error("Login response did not contain a token.");
      }

      localStorage.setItem("cv_token", data.token);
      setToken(data.token);
      setUser(data.user || { name: form.name || form.email.split("@")[0], email: form.email });
      setPage("Dashboard");
      setMessage("Welcome to ChapterVerse!");
      setForm({ name: "", email: "", password: "" });
    } catch (error) {
      setMessage(error.message);
    } finally {
      setLoading(false);
    }
  };

  const logout = () => {
    localStorage.removeItem("cv_token");
    setToken("");
    setUser(null);
    setBooks([]);
    setPage("Home");
    setMessage("You have logged out.");
  };

  const saveBook = async (e) => {
    e.preventDefault();
    setMessage("");

    try {
      const path = editingId ? `/books/${editingId}` : "/books";
      await request(path, {
        method: editingId ? "PUT" : "POST",
        body: JSON.stringify(bookForm)
      });

      setBookForm({ title: "", description: "" });
      setEditingId(null);
      setMessage(editingId ? "Book updated!" : "Book added!");
      await loadBooks();
    } catch (error) {
      setMessage(error.message);
    }
  };

  const editBook = (book) => {
    setEditingId(book.id);
    setBookForm({
      title: book.title || "",
      description: book.description || ""
    });
    setPage("Bookshelf");
    window.scrollTo(0, 0);
  };

  const deleteBook = async (id) => {
    if (!window.confirm("Are you sure you want to delete this book?")) return;

    try {
      await request(`/books/${id}`, { method: "DELETE" });
      setMessage("Book deleted successfully!");
      await loadBooks();
    } catch (error) {
      setMessage(error.message);
    }
  };

  const savePoem = (e) => {
    e.preventDefault();
    if (!poem.title.trim() || !poem.content.trim()) {
      setMessage("Please enter a poem title and content.");
      return;
    }
    setPoems(prev => [...prev, { ...poem, id: Date.now() }]);
    setPoem({ title: "", content: "" });
    setMessage("Your poem has been saved!");
  };

  const navItems = ["Home", "Discover", "Dashboard", "Bookshelf", "Poetry Studio", "Community", "Quotes", "Profile"];

  const goTo = (item) => {
    if (["Dashboard", "Bookshelf", "Profile"].includes(item) && !token) {
      setPage("Login");
      setMessage("Please log in first.");
      return;
    }
    setPage(item);
    setMessage("");
    if (item === "Bookshelf" || item === "Discover") loadBooks();
    window.scrollTo(0, 0);
  };

  const renderBooks = () => (
    <div className="book-grid">
      {loading && <p>Loading books...</p>}
      {!loading && books.length === 0 && <p className="empty">No books yet. Add your first story!</p>}
      {books.map(book => (
        <article className="book-card" key={book.id}>
          <div className="book-cover">✦</div>
          <div>
            <h3>{book.title}</h3>
            <p>{book.description}</p>
            <div className="actions">
              <button className="small-btn" onClick={() => editBook(book)}>Edit</button>
              <button className="small-btn danger" onClick={() => deleteBook(book.id)}>Delete</button>
            </div>
          </div>
        </article>
      ))}
    </div>
  );

  return (
    <div className="app">
      <header className="navbar">
        <button className="brand" onClick={() => goTo("Home")}>ChapterVerse<span>.</span></button>
        <nav>
          {navItems.map(item => (
            <button
              key={item}
              className={page === item ? "nav-link active" : "nav-link"}
              onClick={() => goTo(item)}
            >
              {item}
            </button>
          ))}
        </nav>
        <div className="nav-actions">
          {token
            ? <button className="outline-btn" onClick={logout}>Logout</button>
            : <button className="primary-btn" onClick={() => goTo("Login")}>Join Us</button>}
        </div>
      </header>

      <main>
        {message && (
          <div className="notice">
            {message}
            <button onClick={() => setMessage("")}>×</button>
          </div>
        )}

        {page === "Home" && (
          <>
            <section className="hero">
              <div className="hero-copy">
                <span className="eyebrow">A LITTLE WORLD OF WORDS</span>
                <h1>Every story deserves <em>a place.</em></h1>
                <p>Discover beautiful books, write your own poetry and connect with people who love words as much as you do.</p>
                <div className="hero-actions">
                  <button className="primary-btn" onClick={() => goTo("Discover")}>Explore Books ↗</button>
                  <button className="outline-btn" onClick={() => goTo("Poetry Studio")}>Write a Poem</button>
                </div>
                <div className="hero-note">Read slowly. Feel deeply. Write freely.</div>
              </div>
              <div className="hero-art">
                <div className="art-circle"></div>
                <div className="art-book">CHAPTER<br/><span>&</span><br/>VERSE</div>
                <div className="art-flower">✿</div>
                <div className="art-caption">Your next chapter starts here.</div>
              </div>
            </section>

            <section className="section">
              <div className="section-heading">
                <span className="eyebrow">EXPLORE YOUR WORLD</span>
                <h2>More than just reading.</h2>
                <p>A cozy corner for every kind of storyteller.</p>
              </div>
              <div className="feature-grid">
                {[
                  ["01", "Discover Books", "Find stories that stay with you.", "Discover"],
                  ["02", "Your Bookshelf", "Keep your favourite reads close.", "Bookshelf"],
                  ["03", "Poetry Studio", "Turn your feelings into words.", "Poetry Studio"],
                  ["04", "Community", "Meet people who speak your language.", "Community"]
                ].map(([number, title, desc, target]) => (
                  <button className="feature-card" key={number} onClick={() => goTo(target)}>
                    <span>{number}</span><h3>{title}</h3><p>{desc}</p><b>Explore ↗</b>
                  </button>
                ))}
              </div>
            </section>

            <section className="quote-banner">
              <span>✦ A THOUGHT TO KEEP</span>
              <h2>“Some stories are read.<br/>Some are felt.”</h2>
              <p>Find your words. Find your people.</p>
            </section>
          </>
        )}

        {page === "Login" && (
          <section className="auth-section">
            <div className="auth-card">
              <span className="eyebrow">WELCOME TO YOUR LITTLE WORLD</span>
              <h1>{authMode === "login" ? "Welcome back." : "Create your account."}</h1>
              <p>{authMode === "login" ? "Your next chapter is waiting." : "Let's begin a beautiful chapter together."}</p>
              <form onSubmit={handleAuth}>
                {authMode === "register" && (
                  <label>Full name<input required value={form.name} onChange={e => setForm({ ...form, name: e.target.value })} placeholder="Your name"/></label>
                )}
                <label>Email address<input required type="email" value={form.email} onChange={e => setForm({ ...form, email: e.target.value })} placeholder="you@example.com"/></label>
                <label>Password<input required minLength="6" type="password" value={form.password} onChange={e => setForm({ ...form, password: e.target.value })} placeholder="At least 6 characters"/></label>
                <button className="primary-btn full" disabled={loading}>{loading ? "Please wait..." : authMode === "login" ? "Login →" : "Create Account →"}</button>
              </form>
              <p className="switch-auth">
                {authMode === "login" ? "New to ChapterVerse?" : "Already have an account?"}
                <button onClick={() => { setAuthMode(authMode === "login" ? "register" : "login"); setMessage(""); }}>
                  {authMode === "login" ? " Sign up" : " Login"}
                </button>
              </p>
            </div>
          </section>
        )}

        {page === "Dashboard" && (
          <section className="section page-section">
            <span className="eyebrow">YOUR PERSONAL SPACE</span>
            <h1>Hello, {user?.name || "Reader"}!</h1>
            <p>Welcome to your ChapterVerse dashboard.</p>
            <div className="stats-grid">
              <div className="stat-card"><strong>{books.length}</strong><span>Books in library</span></div>
              <div className="stat-card"><strong>{poems.length}</strong><span>Poems saved</span></div>
              <div className="stat-card"><strong>∞</strong><span>Stories to discover</span></div>
            </div>
            <button className="primary-btn" onClick={() => goTo("Bookshelf")}>Open my bookshelf →</button>
          </section>
        )}

        {(page === "Discover" || page === "Bookshelf") && (
          <section className="section page-section">
            <span className="eyebrow">{page === "Discover" ? "FIND YOUR NEXT READ" : "YOUR PERSONAL LIBRARY"}</span>
            <h1>{page === "Discover" ? "Discover stories." : "My Bookshelf."}</h1>
            <p>{page === "Discover" ? "Explore the books available in ChapterVerse." : "Collect and manage your favourite stories."}</p>
            {page === "Bookshelf" && (
              <form className="book-form" onSubmit={saveBook}>
                <h3>{editingId ? "Update your book" : "Add a new book"}</h3>
                <input required placeholder="Book title" value={bookForm.title} onChange={e => setBookForm({ ...bookForm, title: e.target.value })}/>
                <textarea placeholder="A short description..." value={bookForm.description} onChange={e => setBookForm({ ...bookForm, description: e.target.value })}/>
                <div className="actions">
                  <button className="primary-btn">{editingId ? "Save Changes" : "Add Book"} →</button>
                  {editingId && <button type="button" className="outline-btn" onClick={() => { setEditingId(null); setBookForm({ title: "", description: "" }); }}>Cancel</button>}
                </div>
              </form>
            )}
            {renderBooks()}
          </section>
        )}

        {page === "Poetry Studio" && (
          <section className="section page-section">
            <span className="eyebrow">LET YOUR WORDS BREATHE</span>
            <h1>Poetry Studio.</h1>
            <p>A quiet place for everything you cannot say aloud.</p>
            <form className="book-form poetry-form" onSubmit={savePoem}>
              <input required placeholder="Give your poem a title..." value={poem.title} onChange={e => setPoem({ ...poem, title: e.target.value })}/>
              <textarea required rows="8" placeholder="Start writing your thoughts..." value={poem.content} onChange={e => setPoem({ ...poem, content: e.target.value })}/>
              <button className="primary-btn">Save My Poem ♡</button>
            </form>
            <h2 className="subheading">Your saved poems</h2>
            <div className="poem-grid">
              {poems.map(item => (
                <article className="poem-card" key={item.id}>
                  <h3>{item.title}</h3><p>{item.content}</p>
                  <button className="small-btn danger" onClick={() => setPoems(prev => prev.filter(p => p.id !== item.id))}>Delete</button>
                </article>
              ))}
              {poems.length === 0 && <p className="empty">Your poetry collection begins with one line.</p>}
            </div>
          </section>
        )}

         {page === "Community" && (
            <Community books={books} />
          )}

        {page === "Quotes" && (
          <section className="section page-section">
            <span className="eyebrow">WORDS TO REMEMBER</span>
            <h1>Little reminders.</h1>
            <div className="quote-list">
              {["You are allowed to begin again.", "Somewhere, a story is waiting for you.", "Your words deserve to be heard.", "Even quiet hearts have loud stories."].map(q => <div key={q}>“{q}”</div>)}
            </div>
          </section>
        )}

        {page === "Profile" && (
          <section className="section page-section">
            <span className="eyebrow">YOUR CHAPTERVERSE ACCOUNT</span>
            <h1>Your profile.</h1>
            <div className="profile-card">
              <div className="avatar">✿</div>
              <h2>{user?.name || "Reader"}</h2>
              <p>{user?.email || "Your account"}</p>
              <p>{books.length} books · {poems.length} poems</p>
              <button className="outline-btn" onClick={logout}>Log out</button>
            </div>
          </section>
        )}
      </main>

      <footer className="footer">
        <h2>ChapterVerse<span>.</span></h2>
        <p>Read. Write. Feel. Connect.</p>
        <small>© 2026 ChapterVerse. Made for the love of words.</small>
      </footer>
    </div>
  );
}
