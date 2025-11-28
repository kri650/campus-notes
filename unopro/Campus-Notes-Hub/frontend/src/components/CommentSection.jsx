import React, { useEffect, useState } from "react";
import "./CommentSection.css";
import { apiGet, apiPost, apiDelete } from "../api/api.js";
import { FaHeart, FaRegHeart, FaTrash } from "react-icons/fa";

const Comment = ({ c, onDelete, currentUserId }) => {
  const [liked, setLiked] = useState(false);
  const [likesCount, setLikesCount] = useState(c.likesCount || 0);

  const handleLike = () => {
    setLiked(!liked);
    setLikesCount(prev => liked ? prev - 1 : prev + 1);
  };

  const formatTimeAgo = (date) => {
    const seconds = Math.floor((new Date() - new Date(date)) / 1000);
    if (seconds < 60) return `${seconds}s`;
    if (seconds < 3600) return `${Math.floor(seconds / 60)}m`;
    if (seconds < 86400) return `${Math.floor(seconds / 3600)}h`;
    if (seconds < 604800) return `${Math.floor(seconds / 86400)}d`;
    return new Date(date).toLocaleDateString();
  };

  return (
    <div className="comment-item">
      <div className="comment-avatar">
        <img 
          src={c.user?.avatar || `https://ui-avatars.com/api/?name=${encodeURIComponent(c.user?.name || 'User')}&background=random`} 
          alt={c.user?.name || "User"} 
        />
      </div>
      <div className="comment-content">
        <div className="comment-header">
          <strong className="comment-author">{c.user?.name || "User"}</strong>
          <span className="comment-time">{formatTimeAgo(c.createdAt)}</span>
        </div>
        <p className="comment-text">{c.text}</p>
        <div className="comment-actions">
          <button className="comment-like-btn" onClick={handleLike}>
            {liked ? <FaHeart className="liked" /> : <FaRegHeart />}
            {likesCount > 0 && <span className="likes-count">{likesCount}</span>}
          </button>
          {currentUserId && c.user && c.user._id === currentUserId && (
            <button className="comment-delete-btn" onClick={() => onDelete(c._id)}>
              <FaTrash />
            </button>
          )}
        </div>
      </div>
    </div>
  );
};

const CommentSection = ({ noteId, isExpanded, onToggle }) => {
  const [comments, setComments] = useState([]);
  const [text, setText] = useState("");
  const [loading, setLoading] = useState(false);
  const [currentUserId] = useState(localStorage.getItem("userId"));

  useEffect(() => {
    if (!noteId || !isExpanded) return;
    let mounted = true;

    const load = async () => {
      setLoading(true);
      try {
        const res = await apiGet(`/notes/${noteId}/comments`);
        if (mounted) setComments(res.comments || []);
      } catch (err) {
        console.error("load comments", err);
      } finally {
        if (mounted) setLoading(false);
      }
    };

    load();
    return () => { mounted = false; };
  }, [noteId, isExpanded]);

  const add = async (e) => {
    e.preventDefault();
    if (!text.trim()) return;
    
    if (!currentUserId) {
      alert("Please login to comment");
      return;
    }

    try {
      const res = await apiPost(`/notes/${noteId}/comments`, { text });
      setText("");
      if (res.comment) {
        setComments((s) => [res.comment, ...s]);
      }
    } catch (err) {
      console.error("add comment", err);
      alert("Failed to add comment. Please login.");
    }
  };

  const del = async (id) => {
    if (!window.confirm("Delete this comment?")) return;
    try {
      await apiDelete(`/notes/${noteId}/comments/${id}`);
      setComments((s) => s.filter((c) => c._id !== id));
    } catch (err) {
      console.error("delete comment", err);
    }
  };

  if (!isExpanded) return null;

  return (
    <div className="comment-section-modern">
      <div className="comment-section-header">
        <h4>Comments</h4>
        <button className="close-comments-btn" onClick={onToggle}>×</button>
      </div>

      <div className="comments-list-modern">
        {loading ? (
          <div className="comments-loading">Loading...</div>
        ) : comments.length ? (
          comments.map((c) => (
            <Comment key={c._id} c={c} onDelete={del} currentUserId={currentUserId} />
          ))
        ) : (
          <p className="no-comments">No comments yet. Be the first to comment!</p>
        )}
      </div>

      <form onSubmit={add} className="comment-form-modern">
        <div className="comment-input-wrapper">
          <img 
            className="current-user-avatar"
            src={`https://ui-avatars.com/api/?name=You&background=random`}
            alt="You" 
          />
          <input 
            value={text} 
            onChange={(e) => setText(e.target.value)} 
            placeholder="Add a comment..." 
            className="comment-input-modern"
          />
        </div>
        <button className="comment-submit-btn" type="submit" disabled={!text.trim()}>
          Post
        </button>
      </form>
    </div>
  );
};

export default CommentSection;