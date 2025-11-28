import React from "react";
import "./Footer.css";

const Footer = () => (
  <footer className="footer">
    <div className="footer-container">
      <div className="footer-content">
        <div className="footer-section">
          <h3>Campus Notes Hub</h3>
          <p>A professional platform for sharing and accessing academic resources. Built by students, for students. Join our community and discover a better way to learn and share knowledge.</p>
        </div>
        
        <div className="footer-section">
          <h3>Quick Links</h3>
          <ul className="footer-links">
            <li><a href="/notes">Browse Notes</a></li>
            <li><a href="/create-note">Upload Notes</a></li>
            <li><a href="/dashboard">Dashboard</a></li>
            <li><a href="/admin">Admin Panel</a></li>
          </ul>
        </div>
        
        <div className="footer-section">
          <h3>Resources</h3>
          <ul className="footer-links">
            <li><a href="/help">Help Center</a></li>
            <li><a href="/guidelines">Community Guidelines</a></li>
            <li><a href="/privacy">Privacy Policy</a></li>
            <li><a href="/terms">Terms of Service</a></li>
          </ul>
        </div>
        
        <div className="footer-section">
          <h3>Connect</h3>
          <ul className="footer-links">
            <li><a href="https://github.com/campus-notes-hub" target="_blank" rel="noopener noreferrer">GitHub</a></li>
            <li><a href="https://twitter.com/campusnoteshub" target="_blank" rel="noopener noreferrer">Twitter</a></li>
            <li><a href="mailto:contact@campusnoteshub.com">Contact Us</a></li>
            <li><a href="/feedback">Send Feedback</a></li>
          </ul>
        </div>
      </div>
      
      <div className="footer-bottom">
        <div className="footer-bottom-content">
          <p>© {new Date().getFullYear()} Campus Notes Hub. All rights reserved.</p>
          <div className="footer-social">
            <a href="https://github.com/campus-notes-hub" target="_blank" rel="noopener noreferrer" title="GitHub">
              📁
            </a>
            <a href="https://twitter.com/campusnoteshub" target="_blank" rel="noopener noreferrer" title="Twitter">
              🐦
            </a>
            <a href="mailto:contact@campusnoteshub.com" title="Email">
              ✉️
            </a>
            <a href="/rss" title="RSS Feed">
              📡
            </a>
          </div>
        </div>
      </div>
    </div>
  </footer>
);

export default Footer;
