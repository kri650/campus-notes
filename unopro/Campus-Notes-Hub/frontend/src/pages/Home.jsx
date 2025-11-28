import React, { useEffect, useState } from "react";
import { Link, useNavigate } from "react-router-dom";
import NoteCard from "../components/NoteCard.jsx";
import { apiGet } from "../api/api.js";
import "./Home.css";

const Home = () => {
  const [notes, setNotes] = useState([]);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState("");
  const navigate = useNavigate();

  useEffect(() => {
    (async () => {
      try {
        setLoading(true);
        const res = await apiGet("/notes?limit=12");
        setNotes(res.notes || []);
      } catch (err) {
        console.error("fetch notes:", err);
        setError("Failed to load notes");
      } finally {
        setLoading(false);
      }
    })();
  }, []);

  const topRated = [...notes].sort((a, b) => (b.avgRating || 0) - (a.avgRating || 0)).slice(0, 6);

  return (
    <div className="home-page">
      <div className="page-container">
        {/* Hero Section */}
        <section className="hero-section">
          <div className="hero-content">
            <h1>Campus Notes Hub</h1>
            <p>A professional platform for sharing and accessing academic resources</p>
            <div className="hero-actions">
              <button className="btn btn-primary" onClick={() => navigate('/notes')}>
                Browse Notes
              </button>
              <button className="btn btn-outline" onClick={() => navigate('/create-note')}>
                Upload Notes
              </button>
            </div>
          </div>
        </section>

        {/* Top Rated Notes */}
        <section className="notes-section">
          <div className="section-header">
            <h2>Top Rated Notes</h2>
            <Link to="/notes" className="view-all-link">View All</Link>
          </div>
          
          {loading ? (
            <div className="loading-state">
              <div className="loading-spinner"></div>
              <p>Loading notes...</p>
            </div>
          ) : error ? (
            <div className="error-state">
              <p>{error}</p>
            </div>
          ) : (
            <div className="notes-grid">
              {topRated.length > 0 ? topRated.map((note) => (
                <NoteCard key={note._id} note={note} />
              )) : (
                <div className="empty-state">
                  <p>No notes available yet</p>
                </div>
              )}
            </div>
          )}
        </section>

        {/* Recently Added */}
        <section className="notes-section">
          <div className="section-header">
            <h2>Recently Added</h2>
            <Link to="/notes" className="view-all-link">View All</Link>
          </div>
          
          <div className="notes-grid">
            {loading ? (
              <div className="loading-state">
                <div className="loading-spinner"></div>
                <p>Loading notes...</p>
              </div>
            ) : notes.length > 0 ? notes.slice(0, 6).map((note) => (
              <NoteCard key={note._id} note={note} />
            )) : (
              <div className="empty-state">
                <p>No notes available yet</p>
              </div>
            )}
          </div>
        </section>
      </div>
    </div>
  );
};

export default Home;
