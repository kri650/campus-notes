import React, { useState, useEffect } from "react";
import { FaFileUpload, FaHeart, FaBookmark, FaDownload, FaUser, FaSync, FaPlus, FaFolderOpen, FaClock } from "react-icons/fa";
import "./Dashboard.css";
import NoteCard from "../components/NoteCard";
import { apiGet } from "../api/api";

const Dashboard = () => {
  const [activeTab, setActiveTab] = useState("uploads");
  const [myNotes, setMyNotes] = useState([]);
  const [savedNotes, setSavedNotes] = useState([]);
  const [likedNotes, setLikedNotes] = useState([]);
  const [stats, setStats] = useState({
    totalUploads: 0,
    totalLikes: 0,
    totalDownloads: 0,
    totalViews: 0,
  });
  const [loading, setLoading] = useState(true);
  const [user, setUser] = useState(null);

  // Helper function to get real-time saved notes count
  const getSavedNotesCount = () => {
    const favoritesKey = "eduhive_favs";
    const bookmarksKey = "eduhive_bookmarks";
    const savedIds = [
      ...JSON.parse(localStorage.getItem(favoritesKey) || "[]"),
      ...JSON.parse(localStorage.getItem(bookmarksKey) || "[]")
    ];
    return [...new Set(savedIds)].length; // Remove duplicates
  };

  useEffect(() => {
    loadDashboardData();
  }, []);

  // Listen for localStorage changes to refresh saved notes
  useEffect(() => {
    const handleStorageChange = () => {
      loadDashboardData();
    };

    window.addEventListener('storage', handleStorageChange);
    
    // Also listen for custom events when notes are saved/unsaved
    window.addEventListener('noteSaved', handleStorageChange);
    window.addEventListener('noteUnsaved', handleStorageChange);

    return () => {
      window.removeEventListener('storage', handleStorageChange);
      window.removeEventListener('noteSaved', handleStorageChange);
      window.removeEventListener('noteUnsaved', handleStorageChange);
    };
  }, []);

  const loadDashboardData = async () => {
    setLoading(true);
    try {
      // Load user profile
      let userRes;
      try {
        userRes = await apiGet("/auth/me");
        console.log("User profile:", userRes);
        setUser(userRes.user || userRes);
      } catch (err) {
        console.error("Failed to load user profile:", err);
        // Fallback: check localStorage for user info
        const storedUser = localStorage.getItem("user");
        if (storedUser) {
          try {
            setUser(JSON.parse(storedUser));
          } catch (parseErr) {
            console.error("Failed to parse stored user:", parseErr);
          }
        }
      }

      // Load user's uploaded notes
      const userId = userRes?.user?._id || userRes?._id || localStorage.getItem("userId");
      let userNotes = [];
      
      if (userId) {
        try {
          const notesRes = await apiGet(`/notes?owner=${userId}`);
          console.log("My notes response:", notesRes);
          userNotes = notesRes.notes || notesRes.data || [];
          setMyNotes(userNotes);
        } catch (err) {
          console.error("Failed to load user notes:", err);
          setMyNotes([]);
        }
      }

      // Load saved notes from localStorage and fetch their details
      await loadSavedNotes();

      // Load liked notes
      try {
        const likedNotesRes = await apiGet(`/notes/liked`);
        setLikedNotes(likedNotesRes.notes || []);
        console.log("Loaded liked notes:", likedNotesRes.notes?.length || 0);
      } catch (error) {
        console.error("Failed to load liked notes:", error);
        setLikedNotes([]);
      }

      // Calculate stats using userNotes
      const totalUploads = userNotes.length || 0;
      const totalLikes = userNotes.reduce((sum, note) => sum + (note.likesCount || 0), 0) || 0;
      const totalDownloads = userNotes.reduce((sum, note) => sum + (note.downloadsCount || 0), 0) || 0;
      const totalViews = userNotes.reduce((sum, note) => sum + (note.viewsCount || 0), 0) || 0;

      setStats({
        totalUploads,
        totalLikes,
        totalDownloads,
        totalViews,
      });

    } catch (error) {
      console.error("Failed to load dashboard data:", error);
    } finally {
      setLoading(false);
    }
  };

  // Enhanced function to load saved notes with full details
  const loadSavedNotes = async () => {
    try {
      const favoritesKey = "eduhive_favs";
      const bookmarksKey = "eduhive_bookmarks";
      const favoriteIds = JSON.parse(localStorage.getItem(favoritesKey) || "[]");
      const bookmarkIds = JSON.parse(localStorage.getItem(bookmarksKey) || "[]");
      const allSavedIds = [...new Set([...favoriteIds, ...bookmarkIds])];

      if (allSavedIds.length > 0) {
        // Fetch details for each saved note
        const savedNotesDetails = [];
        for (const noteId of allSavedIds) {
          try {
            const noteRes = await apiGet(`/notes/${noteId}`);
            if (noteRes && noteRes.note) {
              savedNotesDetails.push({
                ...noteRes.note,
                isFavorite: favoriteIds.includes(noteId),
                isBookmarked: bookmarkIds.includes(noteId)
              });
            }
          } catch (err) {
            console.warn(`Failed to load saved note ${noteId}:`, err);
          }
        }
        setSavedNotes(savedNotesDetails);
      } else {
        setSavedNotes([]);
      }
    } catch (error) {
      console.error("Failed to load saved notes:", error);
      setSavedNotes([]);
    }
  };

  const StatCard = ({ icon, label, value, color, trend, subtitle }) => (
    <div className="stat-card">
      <div className="stat-content">
        <div className="stat-icon" style={{ background: `linear-gradient(135deg, ${color} 0%, ${color}CC 100%)` }}>
          {icon}
        </div>
        <div className="stat-info">
          <div className="stat-value">
            {value}
            {trend && (
              <span className="stat-trend" style={{ 
                color: trend > 0 ? '#10b981' : '#ef4444',
                fontSize: '0.75rem',
                marginLeft: '8px'
              }}>
                {trend > 0 ? '↗️' : '↘️'} {Math.abs(trend)}%
              </span>
            )}
          </div>
          <div className="stat-label">{label}</div>
          {subtitle && (
            <div className="stat-subtitle" style={{
              fontSize: '0.75rem',
              color: 'var(--text-light)',
              marginTop: '4px'
            }}>
              {subtitle}
            </div>
          )}
        </div>
      </div>
    </div>
  );

  const getTabTitle = () => {
    switch (activeTab) {
      case "uploads": return "My Uploads";
      case "saved": return "Saved Notes";
      case "liked": return "Liked Notes";
      default: return "My Notes";
    }
  };

  const getTabIcon = () => {
    switch (activeTab) {
      case "uploads": return <FaFileUpload />;
      case "saved": return <FaBookmark />;
      case "liked": return <FaHeart />;
      default: return <FaFileUpload />;
    }
  };

  const renderContent = () => {
    if (loading) {
      return (
        <div className="dashboard-loading">
          <div className="loading-spinner"></div>
          <div className="loading-text">Loading your dashboard...</div>
        </div>
      );
    }

    let notes = [];
    let emptyMessage = "";
    let emptyDescription = "";

    switch (activeTab) {
      case "uploads":
        notes = myNotes;
        emptyMessage = "No uploads yet";
        emptyDescription = "Start sharing your knowledge by uploading your first note!";
        break;
      case "saved":
        notes = savedNotes;
        const savedCount = getSavedNotesCount();
        emptyMessage = savedCount > 0 ? `${savedCount} saved notes found` : "No saved notes yet";
        emptyDescription = savedCount > 0 
          ? "Your saved notes are being loaded. If they don't appear, try refreshing the page or check your internet connection."
          : "Save notes you find interesting by clicking the bookmark icon on any note card. They'll appear here for easy access.";
        break;
      case "liked":
        notes = likedNotes;
        emptyMessage = "No liked notes";
        emptyDescription = "Like notes that you find helpful or interesting.";
        break;
      default:
        notes = myNotes;
    }

    if (notes.length === 0) {
      return (
        <div className="empty-state">
          <div className="empty-state-icon">
            {getTabIcon()}
          </div>
          <h3>{emptyMessage}</h3>
          <p>{emptyDescription}</p>
          
          {/* Debug info for saved notes */}
          {activeTab === "saved" && getSavedNotesCount() > 0 && (
            <div style={{ 
              background: '#f1f5f9', 
              padding: 'var(--space-md)', 
              borderRadius: 'var(--radius-md)',
              margin: 'var(--space-md) 0',
              fontSize: '0.75rem',
              color: 'var(--text-medium)'
            }}>
              <p><strong>Debug Info:</strong></p>
              <p>Saved IDs in localStorage: {JSON.parse(localStorage.getItem("eduhive_favs") || "[]").join(", ") || "None"}</p>
              <p>Loaded notes: {savedNotes.length}</p>
            </div>
          )}
          
          {activeTab === "uploads" && (
            <a href="/create-note" className="btn">
              <FaFileUpload /> Upload Your First Note
            </a>
          )}
          {activeTab === "saved" && (
            <a href="/notes" className="btn">
              <FaBookmark /> Browse Notes to Save
            </a>
          )}
          {activeTab === "liked" && (
            <a href="/notes" className="btn">
              <FaHeart /> Discover Notes
            </a>
          )}
        </div>
      );
    }

    return (
      <div className="notes-grid">
        {notes.map((note) => (
          <NoteCard key={note._id} note={note} />
        ))}
      </div>
    );
  };

  return (
    <div className="dashboard-container">
      <div className="dashboard-content-wrapper">
        {/* Professional Header */}
        <div className="dashboard-header">
          <div className="user-info">
            <div
              className="user-avatar-large"
              style={{
                backgroundImage: `url(${user?.avatar || `https://ui-avatars.com/api/?name=${encodeURIComponent(user?.name || 'User')}&background=2563eb&color=fff&size=80`})`,
                backgroundSize: 'cover',
                backgroundPosition: 'center'
              }}
            >
              {!user?.avatar && (user?.name?.charAt(0)?.toUpperCase() || 'U')}
            </div>
            <div className="user-details">
              <h1>Welcome back, {user?.name || user?.username || "User"}! 👋</h1>
              <p className="user-email">📧 {user?.email}</p>
              {user?.college && <p className="user-college">🎓 {user.college}</p>}
              {user?.bio && <p className="user-bio">💭 "{user.bio}"</p>}
              <p className="user-joined">📅 Joined: {user?.createdAt ? new Date(user.createdAt).toLocaleDateString() : 'Recently'}</p>
            </div>
          </div>
        </div>

        {/* Enhanced Stats Dashboard */}
        <div className="dashboard-stats">
          <StatCard
            icon={<FaFileUpload />}
            label="Total Uploads"
            value={stats.totalUploads}
            color="#3b82f6"
            subtitle={stats.totalUploads > 0 ? "Keep sharing knowledge!" : "Upload your first note"}
          />
          <StatCard
            icon={<FaBookmark />}
            label="Saved Notes"
            value={getSavedNotesCount()}
            color="#10b981"
            subtitle="Notes you bookmarked"
          />
          <StatCard
            icon={<FaHeart />}
            label="Likes Received"
            value={stats.totalLikes}
            color="#f59e0b"
            subtitle="Community appreciation"
          />
          <StatCard
            icon={<FaDownload />}
            label="Total Downloads"
            value={stats.totalDownloads}
            color="#6366f1"
            subtitle="Impact on students"
          />
        </div>

        {/* Quick Actions Section */}
        <div className="quick-actions">
          <div className="quick-actions-header">
            <h3><FaUser /> Quick Actions</h3>
            <p>Manage your notes and activities</p>
          </div>
          <div className="action-buttons">
            <a href="/create-note" className="action-btn primary">
              <FaPlus />
              <span>Create Note</span>
              <small>Upload new content</small>
            </a>
            <a href="/notes" className="action-btn secondary">
              <FaFolderOpen />
              <span>Browse Library</span>
              <small>Explore all notes</small>
            </a>
            <a href="/notes?filter=recent" className="action-btn tertiary">
              <FaClock />
              <span>Recent Updates</span>
              <small>View latest activity</small>
            </a>
            <button onClick={loadDashboardData} className="action-btn refresh">
              <FaSync />
              <span>Refresh Data</span>
              <small>Sync information</small>
            </button>
          </div>
        </div>

        {/* Professional Tabs */}
        <div className="dashboard-tabs">
          <button
            className={`tab-btn ${activeTab === "uploads" ? "active" : ""}`}
            onClick={() => setActiveTab("uploads")}
          >
            <FaFileUpload /> My Uploads
          </button>
          <button
            className={`tab-btn ${activeTab === "saved" ? "active" : ""}`}
            onClick={() => setActiveTab("saved")}
          >
            <FaBookmark /> Saved Notes
          </button>
          <button
            className={`tab-btn ${activeTab === "liked" ? "active" : ""}`}
            onClick={() => setActiveTab("liked")}
          >
            <FaHeart /> Liked Notes
          </button>
        </div>

        {/* Main Content */}
        <div className="dashboard-main">
          <div className="section-header">
            <h2 className="section-title">
              {getTabIcon()}
              {getTabTitle()}
              <span className="section-count">
                {activeTab === "uploads" ? myNotes.length : 
                 activeTab === "saved" ? getSavedNotesCount() : 
                 likedNotes.length}
              </span>
            </h2>
            <div style={{ display: 'flex', gap: 'var(--space-sm)', alignItems: 'center' }}>
              {activeTab === "saved" && (
                <>
                  <button 
                    onClick={loadDashboardData}
                    className="view-all-btn"
                    style={{ background: 'var(--primary)', color: 'white', border: 'none', padding: '6px 12px', borderRadius: 'var(--radius-sm)' }}
                  >
                    🔄 Refresh
                  </button>
                  <button 
                    onClick={() => {
                      // Add test saved notes for demonstration
                      const testIds = ['test1', 'test2', 'test3'];
                      localStorage.setItem('eduhive_favs', JSON.stringify(testIds));
                      loadDashboardData();
                    }}
                    className="view-all-btn"
                    style={{ background: '#8b5cf6', color: 'white', border: 'none', padding: '6px 12px', borderRadius: 'var(--radius-sm)', fontSize: '0.75rem' }}
                  >
                    🧪 Add Test Data
                  </button>
                </>
              )}
              {((activeTab === "uploads" && myNotes.length > 0) ||
                (activeTab === "saved" && getSavedNotesCount() > 0) ||
                (activeTab === "liked" && likedNotes.length > 0)) && (
                <a href="/notes" className="view-all-btn">
                  View All Notes →
                </a>
              )}
            </div>
          </div>
          {renderContent()}
        </div>
      </div>
    </div>
  );
};

export default Dashboard;
