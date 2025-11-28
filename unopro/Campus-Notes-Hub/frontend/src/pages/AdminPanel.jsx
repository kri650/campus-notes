import React, { useState, useEffect } from 'react';
import { useNavigate } from 'react-router-dom';
import { FaUsers, FaFileAlt, FaFlag, FaChartLine } from 'react-icons/fa';
import './AdminPanel.css';

const AdminPanel = () => {
  const [users, setUsers] = useState([]);
  const [notes, setNotes] = useState([]);
  const [reports, setReports] = useState([]);
  const [stats, setStats] = useState({});
  const [loading, setLoading] = useState(true);
  const [activeTab, setActiveTab] = useState('stats');
  const navigate = useNavigate();

  const API_URL = process.env.REACT_APP_API_URL || 'http://localhost:5000/api';
  const token = localStorage.getItem('token');
  const userRole = localStorage.getItem('userRole'); // You'd need to add role to user model

  useEffect(() => {
    // Check if user is admin
    if (!token || userRole !== 'admin') {
      navigate('/');
      return;
    }
    fetchAdminData();
  }, [token, userRole, navigate]);

  const fetchAdminData = async () => {
    try {
      setLoading(true);
      // Fetch users
      const usersRes = await fetch(`${API_URL}/admin/users`, {
        headers: { 'Authorization': `Bearer ${token}` }
      });
      if (usersRes.ok) {
        const usersData = await usersRes.json();
        setUsers(usersData.users || []);
      }

      // Fetch all notes
      const notesRes = await fetch(`${API_URL}/notes?limit=100`);
      if (notesRes.ok) {
        const notesData = await notesRes.json();
        setNotes(notesData.notes || []);
      }

      // Calculate stats
      setStats({
        totalUsers: users.length,
        totalNotes: notes.length,
        totalDownloads: notes.reduce((sum, note) => sum + (note.downloads || 0), 0),
        avgRating: (notes.reduce((sum, note) => sum + (note.avgRating || 0), 0) / notes.length).toFixed(1)
      });
    } catch (error) {
      console.error('Error fetching admin data:', error);
    } finally {
      setLoading(false);
    }
  };

  const handleDeleteUser = async (userId) => {
    if (!window.confirm('Are you sure you want to delete this user?')) return;
    
    try {
      const res = await fetch(`${API_URL}/admin/users/${userId}`, {
        method: 'DELETE',
        headers: { 'Authorization': `Bearer ${token}` }
      });
      if (res.ok) {
        alert('User deleted successfully');
        fetchAdminData();
      }
    } catch (error) {
      console.error('Error deleting user:', error);
      alert('Failed to delete user');
    }
  };

  const handleApproveNote = async (noteId) => {
    try {
      const res = await fetch(`${API_URL}/admin/notes/${noteId}/approve`, {
        method: 'PUT',
        headers: { 'Authorization': `Bearer ${token}` }
      });
      if (res.ok) {
        alert('Note approved');
        fetchAdminData();
      }
    } catch (error) {
      console.error('Error approving note:', error);
    }
  };

  const handleDeleteNote = async (noteId) => {
    if (!window.confirm('Are you sure you want to delete this note?')) return;
    
    try {
      const res = await fetch(`${API_URL}/notes/${noteId}`, {
        method: 'DELETE',
        headers: { 'Authorization': `Bearer ${token}` }
      });
      if (res.ok) {
        alert('Note deleted successfully');
        fetchAdminData();
      }
    } catch (error) {
      console.error('Error deleting note:', error);
      alert('Failed to delete note');
    }
  };

  if (loading) {
    return <div className="admin-loading">Loading admin panel...</div>;
  }

  return (
    <div className="admin-panel">
      <div className="admin-container">
        <h1 className="admin-title">Admin Panel</h1>
        
        {/* Tabs */}
        <div className="admin-tabs">
          <button
            className={`admin-tab ${activeTab === 'stats' ? 'active' : ''}`}
            onClick={() => setActiveTab('stats')}
          >
            <FaChartLine /> Statistics
          </button>
          <button
            className={`admin-tab ${activeTab === 'users' ? 'active' : ''}`}
            onClick={() => setActiveTab('users')}
          >
            <FaUsers /> Users ({users.length})
          </button>
          <button
            className={`admin-tab ${activeTab === 'notes' ? 'active' : ''}`}
            onClick={() => setActiveTab('notes')}
          >
            <FaFileAlt /> Notes ({notes.length})
          </button>
          <button
            className={`admin-tab ${activeTab === 'reports' ? 'active' : ''}`}
            onClick={() => setActiveTab('reports')}
          >
            <FaFlag /> Reports ({reports.length})
          </button>
        </div>

        {/* Statistics Tab */}
        {activeTab === 'stats' && (
          <div className="admin-content">
            <div className="stats-grid">
              <div className="stat-card">
                <FaUsers className="stat-icon" />
                <h3>{stats.totalUsers || 0}</h3>
                <p>Total Users</p>
              </div>
              <div className="stat-card">
                <FaFileAlt className="stat-icon" />
                <h3>{stats.totalNotes || 0}</h3>
                <p>Total Notes</p>
              </div>
              <div className="stat-card">
                <FaChartLine className="stat-icon" />
                <h3>{stats.totalDownloads || 0}</h3>
                <p>Total Downloads</p>
              </div>
              <div className="stat-card">
                <FaChartLine className="stat-icon" />
                <h3>{stats.avgRating || 0}</h3>
                <p>Average Rating</p>
              </div>
            </div>
          </div>
        )}

        {/* Users Tab */}
        {activeTab === 'users' && (
          <div className="admin-content">
            <div className="admin-table-container">
              <table className="admin-table">
                <thead>
                  <tr>
                    <th>Name</th>
                    <th>Email</th>
                    <th>Joined</th>
                    <th>Notes</th>
                    <th>Actions</th>
                  </tr>
                </thead>
                <tbody>
                  {users.map(user => (
                    <tr key={user._id}>
                      <td>{user.name}</td>
                      <td>{user.email}</td>
                      <td>{new Date(user.createdAt).toLocaleDateString()}</td>
                      <td>{user.notesCount || 0}</td>
                      <td>
                        <button 
                          className="btn-delete"
                          onClick={() => handleDeleteUser(user._id)}
                        >
                          Delete
                        </button>
                      </td>
                    </tr>
                  ))}
                </tbody>
              </table>
            </div>
          </div>
        )}

        {/* Notes Tab */}
        {activeTab === 'notes' && (
          <div className="admin-content">
            <div className="admin-table-container">
              <table className="admin-table">
                <thead>
                  <tr>
                    <th>Title</th>
                    <th>Uploader</th>
                    <th>Subject</th>
                    <th>Date</th>
                    <th>Downloads</th>
                    <th>Rating</th>
                    <th>Actions</th>
                  </tr>
                </thead>
                <tbody>
                  {notes.map(note => (
                    <tr key={note._id}>
                      <td>{note.title}</td>
                      <td>{note.uploadedBy?.name || 'Unknown'}</td>
                      <td>{note.subject}</td>
                      <td>{new Date(note.uploadedAt).toLocaleDateString()}</td>
                      <td>{note.downloads || 0}</td>
                      <td>{note.avgRating?.toFixed(1) || 'N/A'}</td>
                      <td>
                        <button 
                          className="btn-approve"
                          onClick={() => handleApproveNote(note._id)}
                        >
                          Approve
                        </button>
                        <button 
                          className="btn-delete"
                          onClick={() => handleDeleteNote(note._id)}
                        >
                          Delete
                        </button>
                      </td>
                    </tr>
                  ))}
                </tbody>
              </table>
            </div>
          </div>
        )}

        {/* Reports Tab */}
        {activeTab === 'reports' && (
          <div className="admin-content">
            <p style={{ textAlign: 'center', padding: '40px', color: 'var(--text-medium)' }}>
              No reports at this time. This feature will display reported content for review.
            </p>
          </div>
        )}
      </div>
    </div>
  );
};

export default AdminPanel;
