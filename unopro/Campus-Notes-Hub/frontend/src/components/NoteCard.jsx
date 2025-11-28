import React, { useState, useEffect } from "react";
import { Link } from "react-router-dom";
import "./NoteCard.css";
import CommentSection from "./CommentSection.jsx";
import PDFViewer from "./PDFViewer.jsx";
import { apiPost } from "../api/api.js";
import { FaHeart, FaRegHeart, FaDownload, FaBookmark, FaRegBookmark, FaComment, FaEye, FaFilePdf } from "react-icons/fa";

const favKey = "eduhive_favs";

const getFavs = () => {
  try {
    return JSON.parse(localStorage.getItem(favKey)) || [];
  } catch {
    return [];
  }
};

const setFavs = (arr) => localStorage.setItem(favKey, JSON.stringify(arr));

const NoteCard = ({ note: initialNote }) => {
  const [note, setNote] = useState(initialNote || {});
  const [showComments, setShowComments] = useState(false);
  const [liked, setLiked] = useState(false);
  const [favorited, setFavorited] = useState(false);
  const [showPdfViewer, setShowPdfViewer] = useState(false);

  useEffect(() => {
    if (initialNote) {
      setNote(initialNote);
      const likedBy = initialNote?.likedBy || [];
      const userId = localStorage.getItem("userId") || localStorage.getItem("user_id");
      setLiked(!!(userId && likedBy.includes(userId)));
      setFavorited(getFavs().includes(initialNote?._id));
      console.log("Note initialized:", { 
        noteId: initialNote._id, 
        userId, 
        liked: !!(userId && likedBy.includes(userId)),
        likedBy: likedBy.length 
      });
    }
  }, [initialNote]);

  const toggleLike = async () => {
    const userId = localStorage.getItem("userId");
    if (!userId) {
      alert("Please log in to like notes");
      return;
    }

    // Optimistic UI update
    const wasLiked = liked;
    setLiked(!wasLiked);
    setNote((n) => ({ 
      ...n, 
      likesCount: (n.likesCount || 0) + (wasLiked ? -1 : 1),
      likedBy: wasLiked 
        ? (n.likedBy || []).filter(id => id !== userId)
        : [...(n.likedBy || []), userId]
    }));

    try {
      const res = await apiPost(`/notes/${note._id}/like`, {});
      console.log("Like response:", res);
      
      if (res.success && res.note) {
        setNote(res.note);
        setLiked(res.note.likedBy?.includes(userId));
      } else if (res.message) {
        console.log("Like message:", res.message);
        // Keep optimistic update if server responds positively
      }
    } catch (err) {
      console.error("Like error:", err);
      // Revert optimistic update on error
      setLiked(wasLiked);
      setNote((n) => ({ 
        ...n, 
        likesCount: (n.likesCount || 0) + (wasLiked ? 1 : -1),
        likedBy: wasLiked 
          ? [...(n.likedBy || []), userId]
          : (n.likedBy || []).filter(id => id !== userId)
      }));
      alert("Failed to update like. Please try again.");
    }
  };

  const toggleFavorite = () => {
    const id = note._id;
    const current = getFavs();
    if (current.includes(id)) {
      const next = current.filter((x) => x !== id);
      setFavs(next);
      setFavorited(false);
      // Dispatch custom event for dashboard to listen
      window.dispatchEvent(new CustomEvent('noteUnsaved', { detail: { noteId: id } }));
    } else {
      const next = [id, ...current];
      setFavs(next);
      setFavorited(true);
      // Dispatch custom event for dashboard to listen
      window.dispatchEvent(new CustomEvent('noteSaved', { detail: { noteId: id } }));
    }
  };

  const openDownload = async () => {
    // increment download on backend
    try {
      await apiPost(`/notes/${note._id}/download`, {});
    } catch (err) {
      // ignore
    }
    if (note.fileUrl) window.open(note.fileUrl, "_blank");
  };

  return (
    <article className="note-card">
      <Link to={`/notes/${note._id}`} className="note-thumb-link">
        <div className="note-thumb">
          <img src={note.thumbnail || note.owner?.avatar || "/placeholder-note.png"} alt={note.title} />
          <div className="thumb-overlay">
            <FaEye /> View Details
          </div>
        </div>
      </Link>

      <div className="note-body">
        <Link to={`/notes/${note._id}`} className="note-title-link">
          <h3>{note.title}</h3>
        </Link>
        <p className="muted">{note.subject || "General"} · {note.semester || "—"}</p>
        <p className="desc">{note.description ? note.description.slice(0, 160) : "No description"}</p>

        <div className="note-meta">
          <span>By {note.owner?.name || "Unknown"}</span>

          <div className="meta-actions">
            <button 
              className={`btn-icon ${liked ? "liked" : ""}`} 
              onClick={toggleLike}
              title="Like"
            >
              {liked ? <FaHeart /> : <FaRegHeart />}
              <span>{note.likesCount || 0}</span>
            </button>

            <button className="btn-icon" onClick={openDownload} title="Download">
              <FaDownload />
            </button>

            <button 
              className="btn-icon" 
              onClick={() => setShowPdfViewer(true)}
              title="Preview PDF"
            >
              <FaFilePdf />
            </button>

            <button 
              className={`btn-icon ${favorited ? "favorited" : ""}`} 
              onClick={toggleFavorite}
              title={favorited ? "Saved" : "Save"}
            >
              {favorited ? <FaBookmark /> : <FaRegBookmark />}
            </button>

            <button 
              className={`btn-icon ${showComments ? "active" : ""}`} 
              onClick={() => setShowComments((s) => !s)}
              title="Comments"
            >
              <FaComment />
              {note.commentsCount > 0 && <span>{note.commentsCount}</span>}
            </button>
          </div>
        </div>

        <CommentSection noteId={note._id} isExpanded={showComments} onToggle={() => setShowComments((s) => !s)} />
      </div>

      {showPdfViewer && note.fileUrl && (
        <PDFViewer 
          pdfUrl={note.fileUrl} 
          title={note.title}
          onClose={() => setShowPdfViewer(false)} 
        />
      )}
    </article>
  );
};

export default NoteCard;