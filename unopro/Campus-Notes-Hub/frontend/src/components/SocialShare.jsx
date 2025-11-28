import React from 'react';
import { FaWhatsapp, FaTwitter, FaFacebook, FaLink, FaQrcode } from 'react-icons/fa';
import './SocialShare.css';

const SocialShare = ({ noteId, noteTitle }) => {
  const shareUrl = `${window.location.origin}/notes/${noteId}`;
  const encodedUrl = encodeURIComponent(shareUrl);
  const encodedTitle = encodeURIComponent(noteTitle || 'Check out this note');

  const copyToClipboard = async () => {
    try {
      await navigator.clipboard.writeText(shareUrl);
      alert('Link copied to clipboard!');
    } catch (err) {
      console.error('Failed to copy:', err);
    }
  };

  const shareViaWhatsApp = () => {
    window.open(`https://wa.me/?text=${encodedTitle}%20${encodedUrl}`, '_blank');
  };

  const shareViaTwitter = () => {
    window.open(`https://twitter.com/intent/tweet?text=${encodedTitle}&url=${encodedUrl}`, '_blank');
  };

  const shareViaFacebook = () => {
    window.open(`https://www.facebook.com/sharer/sharer.php?u=${encodedUrl}`, '_blank');
  };

  const generateQR = () => {
    // Simple QR code generation using Google Charts API
    const qrUrl = `https://chart.googleapis.com/chart?cht=qr&chs=300x300&chl=${encodedUrl}`;
    window.open(qrUrl, '_blank');
  };

  return (
    <div className="social-share">
      <h4>Share this note</h4>
      <div className="share-buttons">
        <button onClick={shareViaWhatsApp} className="share-btn whatsapp" title="Share on WhatsApp">
          <FaWhatsapp /> WhatsApp
        </button>
        <button onClick={shareViaTwitter} className="share-btn twitter" title="Share on Twitter">
          <FaTwitter /> Twitter
        </button>
        <button onClick={shareViaFacebook} className="share-btn facebook" title="Share on Facebook">
          <FaFacebook /> Facebook
        </button>
        <button onClick={copyToClipboard} className="share-btn copy" title="Copy Link">
          <FaLink /> Copy Link
        </button>
        <button onClick={generateQR} className="share-btn qr" title="Generate QR Code">
          <FaQrcode /> QR Code
        </button>
      </div>
    </div>
  );
};

export default SocialShare;
