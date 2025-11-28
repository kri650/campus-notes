import React, { useState, useEffect } from 'react';
import { useParams, useNavigate, Link } from 'react-router-dom';
import { FaHeart, FaComment, FaDownload, FaShare, FaArrowLeft, FaUser, FaCalendar, FaBook, FaUniversity, FaChalkboardTeacher, FaFilePdf } from 'react-icons/fa';
import CommentSection from '../components/CommentSection';
import SocialShare from '../components/SocialShare';
import PDFViewer from '../components/PDFViewer';
import { showToast } from '../components/Toast';
import './NoteDetail.css';

const NoteDetail = () => {
  const { id } = useParams();
  const navigate = useNavigate();
  const [note, setNote] = useState(null);
  const [loading, setLoading] = useState(true);
  const [relatedNotes, setRelatedNotes] = useState([]);
  const [isLiked, setIsLiked] = useState(false);
  const [commentsExpanded, setCommentsExpanded] = useState(true);
  const [showPdfViewer, setShowPdfViewer] = useState(false);

  const API_URL = process.env.REACT_APP_API_URL || 'http://localhost:5000/api';
  const userId = localStorage.getItem('userId');
  const token = localStorage.getItem('token');

  useEffect(() => {
    fetchNoteDetails();
    // eslint-disable-next-line
  }, [id]);

  const fetchNoteDetails = async () => {
    try {
      setLoading(true);
      const response = await fetch(`${API_URL}/notes/${id}`);
      if (!response.ok) throw new Error('Failed to fetch note');
      const data = await response.json();
      setNote(data.note);
      setIsLiked(data.note.likes?.includes(userId));

      // Fetch related notes
      if (data.note.subject) {
        const relatedResponse = await fetch(`${API_URL}/notes?subject=${data.note.subject}&limit=4`);
        const relatedData = await relatedResponse.json();
        setRelatedNotes(relatedData.notes.filter(n => n._id !== id).slice(0, 3));
      }
    } catch (error) {
      console.error('Error fetching note:', error);
      showToast('Failed to load note details', 'error');
    } finally {
      setLoading(false);
    }
  };

  const handleLike = async () => {
    if (!token) {
      showToast('Please login to like notes', 'error');
      navigate('/auth');
      return;
    }

    try {
      const response = await fetch(`${API_URL}/notes/${id}/like`, {
        method: 'POST',
        headers: {
          'Authorization': `Bearer ${token}`,
          'Content-Type': 'application/json'
        }
      });

      if (!response.ok) throw new Error('Failed to like note');
      
      setIsLiked(!isLiked);
      setNote(prev => ({
        ...prev,
        likesCount: isLiked ? prev.likesCount - 1 : prev.likesCount + 1
      }));
      showToast(isLiked ? 'Removed from likes' : 'Added to likes', 'success');
    } catch (error) {
      console.error('Error liking note:', error);
      showToast('Failed to like note', 'error');
    }
  };

  const handleDownload = () => {
    if (!note.fileUrl) {
      showToast('File not available', 'error');
      return;
    }
    window.open(note.fileUrl, '_blank');
    showToast('Downloading...', 'success');
  };

  const handleShare = () => {
    const url = window.location.href;
    if (navigator.share) {
      navigator.share({
        title: note.title,
        text: note.description,
        url: url
      }).catch(() => {});
    } else {
      navigator.clipboard.writeText(url);
      showToast('Link copied to clipboard!', 'success');
    }
  };

  if (loading) {
    return (
      <div className="note-detail-loading">
        <div className="spinner"></div>
        <p>Loading note details...</p>
      </div>
    );
  }

  if (!note) {
    return (
      <div className="note-detail-error">
        <h2>Note not found</h2>
        <button onClick={() => navigate('/notes')} className="btn-primary">
          <FaArrowLeft /> Back to Notes
        </button>
      </div>
    );
  }

  return (
    <div className="note-detail-container">
      {/* Header with back button */}
      <div className="note-detail-header">
        <button onClick={() => navigate('/notes')} className="back-button">
          <FaArrowLeft /> Back
        </button>
        <div className="breadcrumb">
          <Link to="/">Home</Link>
          <span>/</span>
          <Link to="/notes">Notes</Link>
          <span>/</span>
          <span>{note.title}</span>
        </div>
      </div>

      <div className="note-detail-content">
        {/* Main content */}
        <div className="note-main">
          {/* Title section */}
          <div className="note-title-section">
            <h1>{note.title}</h1>
            <div className="note-actions-bar">
              <button 
                className={`action-btn ${isLiked ? 'liked' : ''}`}
                onClick={handleLike}
              >
                <FaHeart /> {note.likesCount || 0}
              </button>
              <button className="action-btn" onClick={() => setCommentsExpanded(!commentsExpanded)}>
                <FaComment /> {note.commentsCount || 0}
              </button>
              <button className="action-btn" onClick={handleDownload}>
                <FaDownload /> Download
              </button>
              <button className="action-btn" onClick={() => setShowPdfViewer(true)}>
                <FaFilePdf /> Preview PDF
              </button>
              <button className="action-btn" onClick={handleShare}>
                <FaShare /> Share
              </button>
            </div>
          </div>

          {/* Social Share Component */}
          <SocialShare noteId={note._id} noteTitle={note.title} />

          {/* Metadata grid */}
          <div className="note-metadata-grid">
            <div className="metadata-item">
              <FaBook className="metadata-icon" />
              <div>
                <span className="metadata-label">Subject</span>
                <span className="metadata-value">{note.subject || 'N/A'}</span>
              </div>
            </div>
            <div className="metadata-item">
              <FaCalendar className="metadata-icon" />
              <div>
                <span className="metadata-label">Semester</span>
                <span className="metadata-value">{note.semester || 'N/A'}</span>
              </div>
            </div>
            <div className="metadata-item">
              <FaUniversity className="metadata-icon" />
              <div>
                <span className="metadata-label">College</span>
                <span className="metadata-value">{note.college || 'N/A'}</span>
              </div>
            </div>
            <div className="metadata-item">
              <FaChalkboardTeacher className="metadata-icon" />
              <div>
                <span className="metadata-label">Professor</span>
                <span className="metadata-value">{note.professor || 'N/A'}</span>
              </div>
            </div>
          </div>

          {/* Description */}
          <div className="note-description-section">
            <h3>Description</h3>
            <p>{note.description || 'No description provided.'}</p>
          </div>

          {/* Tags */}
          {note.tags && note.tags.length > 0 && (
            <div className="note-tags-section">
              <h3>Tags</h3>
              <div className="tags-list">
                {note.tags.map((tag, index) => (
                  <span key={index} className="tag-badge">{tag}</span>
                ))}
              </div>
            </div>
          )}

          {/* File preview */}
          <div className="note-file-section">
            <h3>File Preview</h3>
            <div className="file-preview-card">
              <div className="file-icon">📄</div>
              <div className="file-info">
                <p className="file-name">{note.title}.pdf</p>
                <p className="file-size">Click download to view</p>
              </div>
              <button className="download-btn" onClick={handleDownload}>
                <FaDownload /> Download
              </button>
            </div>
          </div>

          {/* Comments section */}
          <div className="note-comments-section">
            <CommentSection
              noteId={id}
              isExpanded={commentsExpanded}
              onToggle={() => setCommentsExpanded(!commentsExpanded)}
            />
          </div>
        </div>

        {/* Sidebar */}
        <div className="note-sidebar">
          {/* Uploader info */}
          <div className="sidebar-card uploader-card">
            <h3>Uploaded by</h3>
            <div className="uploader-info">
              <div className="uploader-avatar">
                <FaUser />
              </div>
              <div className="uploader-details">
                <h4>{note.owner?.name || 'Anonymous'}</h4>
                <p>{new Date(note.createdAt).toLocaleDateString('en-US', {
                  year: 'numeric',
                  month: 'long',
                  day: 'numeric'
                })}</p>
              </div>
            </div>
          </div>

          {/* Stats */}
          <div className="sidebar-card stats-card">
            <h3>Statistics</h3>
            <div className="stats-list">
              <div className="stat-item">
                <span className="stat-label">Likes</span>
                <span className="stat-value">{note.likesCount || 0}</span>
              </div>
              <div className="stat-item">
                <span className="stat-label">Comments</span>
                <span className="stat-value">{note.commentsCount || 0}</span>
              </div>
              <div className="stat-item">
                <span className="stat-label">Downloads</span>
                <span className="stat-value">{note.downloadsCount || 0}</span>
              </div>
            </div>
          </div>

          {/* Related notes */}
          {relatedNotes.length > 0 && (
            <div className="sidebar-card related-card">
              <h3>Related Notes</h3>
              <div className="related-notes-list">
                {relatedNotes.map(relatedNote => (
                  <Link 
                    to={`/notes/${relatedNote._id}`} 
                    key={relatedNote._id}
                    className="related-note-item"
                  >
                    <div className="related-note-icon">📄</div>
                    <div className="related-note-info">
                      <h4>{relatedNote.title}</h4>
                      <p>{relatedNote.subject}</p>
                    </div>
                  </Link>
                ))}
              </div>
            </div>
          )}
        </div>
      </div>

      {/* PDF Viewer Modal */}
      {showPdfViewer && note.fileUrl && (
        <PDFViewer 
          pdfUrl={note.fileUrl} 
          title={note.title}
          onClose={() => setShowPdfViewer(false)} 
        />
      )}
    </div>
  );
};

export default NoteDetail;
