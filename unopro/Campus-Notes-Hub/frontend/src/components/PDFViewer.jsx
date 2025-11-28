import React from 'react';
import { FaTimes, FaExternalLinkAlt, FaDownload } from 'react-icons/fa';
import './PDFViewer.css';

const PDFViewer = ({ pdfUrl, onClose, title }) => {
  const handleDownload = () => {
    window.open(pdfUrl, '_blank');
  };

  const handleOpenNewTab = () => {
    window.open(pdfUrl, '_blank');
  };

  return (
    <div className="pdf-viewer-overlay" onClick={onClose}>
      <div className="pdf-viewer-modal" onClick={(e) => e.stopPropagation()}>
        {/* Header */}
        <div className="pdf-viewer-header">
          <h3 className="pdf-title">{title || 'PDF Preview'}</h3>
          <button className="pdf-close-btn" onClick={onClose}>
            <FaTimes />
          </button>
        </div>

        {/* PDF Embed using iframe */}
        <div className="pdf-document-container">
          <iframe
            src={pdfUrl}
            title={title || 'PDF Preview'}
            className="pdf-iframe"
          />
        </div>

        {/* Action Buttons */}
        <div className="pdf-controls">
          <button onClick={handleOpenNewTab} className="pdf-action-btn">
            <FaExternalLinkAlt /> Open in New Tab
          </button>
          <button onClick={handleDownload} className="pdf-action-btn">
            <FaDownload /> Download
          </button>
        </div>
      </div>
    </div>
  );
};

export default PDFViewer;
