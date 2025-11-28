import React, { useEffect, useState } from "react";
import { useLocation } from "react-router-dom";
import NoteCard from "../components/NoteCard.jsx";
import { FaFilter, FaSearch, FaSortAmountDown, FaTimes } from "react-icons/fa";
import "./Notes.css";

function useQuery() {
  return new URLSearchParams(useLocation().search);
}

const Notes = () => {
  const query = useQuery();
  const [notes, setNotes] = useState([]);
  const [loading, setLoading] = useState(true);
  const [filters, setFilters] = useState({
    q: query.get("q") || "",
    college: query.get("college") || "",
    subject: "",
    semester: "",
    professor: "",
    sort: "newest"
  });
  const [showFilters, setShowFilters] = useState(false);
  const [totalResults, setTotalResults] = useState(0);

  useEffect(() => {
    fetchNotes();
  }, [filters]);

  const fetchNotes = async () => {
    setLoading(true);
    try {
      const base = process.env.REACT_APP_API_URL || "http://localhost:5000/api";
      const params = new URLSearchParams();
      
      Object.keys(filters).forEach(key => {
        if (filters[key]) params.append(key, filters[key]);
      });

      const res = await fetch(`${base}/notes?${params.toString()}`);
      const json = await res.json();
      setNotes(json.notes || []);
      setTotalResults(json.total || json.notes?.length || 0);
    } catch (err) {
      console.error("Error fetching notes:", err);
      setNotes([]);
    } finally {
      setLoading(false);
    }
  };

  const handleSearch = (e) => {
    e.preventDefault();
    fetchNotes();
  };

  const handleFilterChange = (key, value) => {
    setFilters({ ...filters, [key]: value });
  };

  const clearFilters = () => {
    setFilters({
      q: "",
      college: "",
      subject: "",
      semester: "",
      professor: "",
      sort: "newest"
    });
  };

  const hasActiveFilters = Object.values(filters).some(val => val && val !== "newest");

  return (
    <div className="notes-page">
      <div className="notes-container">
        {/* Search and Filter Bar */}
                <div className="notes-header">
          <div className="page-title-section">
            <h1>Browse Academic Resources</h1>
            <p>Discover {notes.length} notes, study materials, and lecture resources</p>
          </div>

          <div className="search-filter-section">
            <form className="search-form" onSubmit={handleSearch}>
              <div className="form-group">
                <label>Search Notes</label>
                <input
                  type="text"
                  placeholder="Search by title, topic, or keyword..."
                  value={filters.q}
                  onChange={(e) => handleFilterChange("q", e.target.value)}
                />
              </div>
              <div className="form-group">
                <label>College</label>
                <input
                  type="text"
                  placeholder="Enter college name..."
                  value={filters.college}
                  onChange={(e) => handleFilterChange("college", e.target.value)}
                />
              </div>
              <button type="submit" className="search-btn">
                <FaSearch /> Search
              </button>
            </form>

            <div className="filter-toggle">
              <button
                className={showFilters ? "active" : ""}
                onClick={() => setShowFilters(!showFilters)}
              >
                <FaFilter /> Filters
                {hasActiveFilters && <span className="filter-badge"></span>}
              </button>
            </div>
          </div>
        </div>

        {/* Filter Panel */}
        {showFilters && (
          <div className="filter-panel">
            <div className="filter-grid">
              <div className="filter-group">
                <label>College/University</label>
                <input
                  type="text"
                  placeholder="Enter college name"
                  value={filters.college}
                  onChange={(e) => handleFilterChange("college", e.target.value)}
                />
              </div>

              <div className="filter-group">
                <label>Subject</label>
                <input
                  type="text"
                  placeholder="e.g., Computer Science"
                  value={filters.subject}
                  onChange={(e) => handleFilterChange("subject", e.target.value)}
                />
              </div>

              <div className="filter-group">
                <label>Semester</label>
                <select
                  value={filters.semester}
                  onChange={(e) => handleFilterChange("semester", e.target.value)}
                >
                  <option value="">All Semesters</option>
                  {[1, 2, 3, 4, 5, 6, 7, 8].map(sem => (
                    <option key={sem} value={`Semester ${sem}`}>Semester {sem}</option>
                  ))}
                </select>
              </div>

              <div className="filter-group">
                <label>Professor</label>
                <input
                  type="text"
                  placeholder="Professor name"
                  value={filters.professor}
                  onChange={(e) => handleFilterChange("professor", e.target.value)}
                />
              </div>

              <div className="filter-group">
                <label>
                  <FaSortAmountDown /> Sort By
                </label>
                <select
                  value={filters.sort}
                  onChange={(e) => handleFilterChange("sort", e.target.value)}
                >
                  <option value="newest">Newest First</option>
                  <option value="popular">Most Popular</option>
                  <option value="oldest">Oldest First</option>
                </select>
              </div>

              <div className="filter-actions">
                <button className="clear-filters-btn" onClick={clearFilters}>
                  <FaTimes /> Clear All
                </button>
              </div>
            </div>
          </div>
        )}

        {/* Active Filters Display */}
        {hasActiveFilters && (
          <div className="active-filters">
            <span className="active-filters-label">Active Filters:</span>
            {filters.college && (
              <span className="filter-tag">
                College: {filters.college}
                <button onClick={() => handleFilterChange("college", "")}>×</button>
              </span>
            )}
            {filters.subject && (
              <span className="filter-tag">
                Subject: {filters.subject}
                <button onClick={() => handleFilterChange("subject", "")}>×</button>
              </span>
            )}
            {filters.semester && (
              <span className="filter-tag">
                {filters.semester}
                <button onClick={() => handleFilterChange("semester", "")}>×</button>
              </span>
            )}
            {filters.professor && (
              <span className="filter-tag">
                Prof: {filters.professor}
                <button onClick={() => handleFilterChange("professor", "")}>×</button>
              </span>
            )}
          </div>
        )}

        {/* Notes Grid */}
        <div className="notes-content">
          {loading ? (
            <div className="loading-state">
              <div className="loader"></div>
              <p>Loading resources...</p>
            </div>
          ) : notes.length > 0 ? (
            <div className="notes-grid">
              {notes.map(note => (
                <NoteCard key={note._id} note={note} />
              ))}
            </div>
          ) : (
            <div className="empty-state">
              <div className="empty-icon">📚</div>
              <h3>No Resources Found</h3>
              <p>
                {hasActiveFilters
                  ? "Try adjusting your filters or search terms"
                  : "Be the first to upload notes for your institution"}
              </p>
              <button className="btn-primary" onClick={() => window.location.href = "/create-note"}>
                Upload Notes
              </button>
            </div>
          )}
        </div>
      </div>
    </div>
  );
};

export default Notes;