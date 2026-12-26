
import { useEffect, useState } from "react";

export default function Community({ books = [] }) {
  console.log("Books received in Community:", books);

  const [tab, setTab] = useState("reviews");

  const [reviews, setReviews] = useState(() => {
    try {
      return JSON.parse(localStorage.getItem("cv_reviews") || "[]");
    } catch {
      return [];
    }
  });

  const [posts, setPosts] = useState(() => {
    try {
      return JSON.parse(localStorage.getItem("cv_posts") || "[]");
    } catch {
      return [];
    }
  });

  const [review, setReview] = useState({
    bookId: "",
    rating: "5",
    comment: ""
  });

  const [post, setPost] = useState("");

  useEffect(() => {
    localStorage.setItem("cv_reviews", JSON.stringify(reviews));
  }, [reviews]);

  useEffect(() => {
    localStorage.setItem("cv_posts", JSON.stringify(posts));
  }, [posts]);

  const submitReview = (e) => {
    e.preventDefault();

    if (!books.length) {
      alert("Please add a book to your Bookshelf first.");
      return;
    }

    const selectedBook = books.find(
      b => String(b.id) === String(review.bookId)
    );

    if (!selectedBook || !review.comment.trim()) {
      alert("Please select a book and write your review.");
      return;
    }

    setReviews(prev => [{
      id: Date.now(),
      bookId: selectedBook.id,
      bookTitle: selectedBook.title,
      rating: Number(review.rating),
      comment: review.comment.trim(),
      author: "Prajakta",
      date: new Date().toLocaleDateString()
    }, ...prev]);

    setReview({ bookId: "", rating: "5", comment: "" });
  };

  const submitPost = (e) => {
    e.preventDefault();

    if (!post.trim()) return;

    setPosts(prev => [{
      id: Date.now(),
      content: post.trim(),
      author: "Prajakta",
      date: new Date().toLocaleDateString(),
      likes: 0
    }, ...prev]);

    setPost("");
  };

  const deleteReview = (id) => {
    if (window.confirm("Delete this review?")) {
      setReviews(prev => prev.filter(item => item.id !== id));
    }
  };

  const deletePost = (id) => {
    if (window.confirm("Delete this post?")) {
      setPosts(prev => prev.filter(item => item.id !== id));
    }
  };

  const likePost = (id) => {
    setPosts(prev => prev.map(item =>
      item.id === id ? { ...item, likes: item.likes + 1 } : item
    ));
  };

  const averageRating = (bookId) => {
    const matching = reviews.filter(
      r => String(r.bookId) === String(bookId)
    );

    if (!matching.length) return null;

    return (
      matching.reduce((sum, item) => sum + item.rating, 0) /
      matching.length
    ).toFixed(1);
  };

  return (
    <section className="section page-section community-page">
      <span className="eyebrow">READERS · WRITERS · STORY LOVERS</span>
      <h1>Our Community.</h1>
      <p>Every reader has a story. Every opinion deserves a voice.</p>

      <div className="community-tabs">
        <button
          className={tab === "reviews" ? "community-tab selected" : "community-tab"}
          onClick={() => setTab("reviews")}
        >
          ⭐ Book Reviews
        </button>

        <button
          className={tab === "feed" ? "community-tab selected" : "community-tab"}
          onClick={() => setTab("feed")}
        >
          💬 Community Feed
        </button>
      </div>

      {tab === "reviews" && (
        <>
          <form className="community-form" onSubmit={submitReview}>
            <h2>Share your reading experience</h2>

            <label>Select a book</label>
            <select
              required
              value={review.bookId}
              onChange={e => setReview({ ...review, bookId: e.target.value })}
            >
              <option value="">Choose a book</option>
              {books.map(book => (
                <option key={book.id} value={book.id}>
                  {book.title}
                </option>
              ))}
            </select>

            <label>Your rating</label>
            <select
              value={review.rating}
              onChange={e => setReview({ ...review, rating: e.target.value })}
            >
              <option value="5">⭐⭐⭐⭐⭐ - Loved it</option>
              <option value="4">⭐⭐⭐⭐ - Great</option>
              <option value="3">⭐⭐⭐ - Good</option>
              <option value="2">⭐⭐ - Average</option>
              <option value="1">⭐ - Not for me</option>
            </select>

            <label>Your review</label>
            <textarea
              required
              rows="4"
              placeholder="What did you feel while reading this book?"
              value={review.comment}
              onChange={e => setReview({ ...review, comment: e.target.value })}
            />

            <button className="primary-btn" type="submit">
              Publish Review →
            </button>
          </form>

          <h2 className="subheading">Reader Reviews</h2>

          {books.map(book => {
            const avg = averageRating(book.id);

            return (
              <div className="rating-summary" key={book.id}>
                <strong>{book.title}</strong>
                <span>
                  {avg ? `⭐ ${avg} / 5` : "No ratings yet"}
                </span>
              </div>
            );
          })}

          <div className="review-list">
            {reviews.map(item => (
              <article className="review-card" key={item.id}>
                <div className="review-top">
                  <div>
                    <h3>{item.bookTitle}</h3>
                    <small>By {item.author} · {item.date}</small>
                  </div>
                  <strong>{"⭐".repeat(item.rating)}</strong>
                </div>

                <p>{item.comment}</p>
                <button
                  className="small-btn danger"
                  onClick={() => deleteReview(item.id)}
                >
                  Delete
                </button>
              </article>
            ))}

            {!reviews.length && (
              <p className="empty">No reviews yet. Be the first reader to share!</p>
            )}
          </div>
        </>
      )}

      {tab === "feed" && (
        <>
          <form className="community-form" onSubmit={submitPost}>
            <h2>What's on your mind?</h2>
            <textarea
              rows="4"
              required
              maxLength={500}
              placeholder="Share a thought, a reading moment or a little story..."
              value={post}
              onChange={e => setPost(e.target.value)}
            />
            <small>{post.length}/500 characters</small>
            <button className="primary-btn" type="submit">
              Share with Community →
            </button>
          </form>

          <h2 className="subheading">Community Feed</h2>

          <div className="post-list">
            {posts.map(item => (
              <article className="post-card" key={item.id}>
                <div className="post-author">
                  <div className="post-avatar">✿</div>
                  <div>
                    <strong>{item.author}</strong>
                    <small>{item.date}</small>
                  </div>
                </div>

                <p>{item.content}</p>

                <div className="post-actions">
                  <button
                    className="small-btn"
                    onClick={() => likePost(item.id)}
                  >
                    ♥ {item.likes} Likes
                  </button>

                  <button
                    className="small-btn danger"
                    onClick={() => deletePost(item.id)}
                  >
                    Delete
                  </button>
                </div>
              </article>
            ))}

            {!posts.length && (
              <p className="empty">
                The community is waiting for its first story. Start one!
              </p>
            )}
          </div>
        </>
      )}
    </section>
  );
}
