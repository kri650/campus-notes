import React, { useState, useEffect } from "react";
import { useNavigate } from "react-router-dom";
import { apiUpload } from "../api/api.js";
import { showToast } from "../components/Toast";
import { 
  FaFileUpload, 
  FaInfoCircle, 
  FaTags, 
  FaCheckCircle,
  FaFilePdf,
  FaFileWord,
  FaFileImage,
  FaFile
} from "react-icons/fa";
import "./CreateNote.css";

const CreateNote = () => {
  const [step, setStep] = useState(1);
  const [formData, setFormData] = useState({
    title: "",
    subject: "",
    semester: "",
    tags: "",
    college: "",
    professor: "",
    description: "",
  });
  const [file, setFile] = useState(null);
  const [filePreview, setFilePreview] = useState(null);
  const [loading, setLoading] = useState(false);
  const [error, setError] = useState("");
  const [uploadProgress, setUploadProgress] = useState(0);
  const [isLoggedIn, setIsLoggedIn] = useState(false);
  const nav = useNavigate();

  useEffect(() => {
    const token = localStorage.getItem("token");
    if (!token) {
      nav("/auth");
    } else {
      setIsLoggedIn(true);
    }
  }, [nav]);

  const handleInputChange = (e) => {
    setFormData({ ...formData, [e.target.name]: e.target.value });
    setError("");
  };

  const handleFileChange = (e) => {
    const selectedFile = e.target.files[0];
    if (selectedFile) {
      setFile(selectedFile);
      setError("");
      
      // Create preview for images
      if (selectedFile.type.startsWith("image/")) {
        const reader = new FileReader();
        reader.onloadend = () => {
          setFilePreview(reader.result);
        };
        reader.readAsDataURL(selectedFile);
      } else {
        setFilePreview(null);
      }
    }
  };

  const getFileIcon = () => {
    if (!file) return <FaFile />;
    const type = file.type;
    if (type.includes("pdf")) return <FaFilePdf className="file-icon-pdf" />;
    if (type.includes("word") || type.includes("document")) return <FaFileWord className="file-icon-word" />;
    if (type.startsWith("image/")) return <FaFileImage className="file-icon-image" />;
    return <FaFile />;
  };

  const validateStep = () => {
    if (step === 1 && !file) {
      setError("Please select a file to upload");
      return false;
    }
    if (step === 2 && !formData.title.trim()) {
      setError("Title is required");
      return false;
    }
    return true;
  };

  const nextStep = () => {
    if (validateStep()) {
      setStep(step + 1);
      setError("");
    }
  };

  const prevStep = () => {
    setStep(step - 1);
    setError("");
  };

  const submit = async (e) => {
    e.preventDefault();
    
    if (!validateStep()) return;

    const fd = new FormData();
    fd.append("file", file);
    Object.keys(formData).forEach(key => {
      if (formData[key]) fd.append(key, formData[key]);
    });

    try {
      setLoading(true);
      setUploadProgress(0);

      // Simulate progress
      const progressInterval = setInterval(() => {
        setUploadProgress(prev => {
          if (prev >= 90) {
            clearInterval(progressInterval);
            return prev;
          }
          return prev + 10;
        });
      }, 200);

      const res = await apiUpload("/notes", fd);
      
      clearInterval(progressInterval);
      setUploadProgress(100);

      if (res && res.note) {
        showToast("Document uploaded successfully!", "success");
        setTimeout(() => {
          nav("/dashboard");
        }, 1000);
      } else {
        setError(res.message || "Upload failed");
        showToast(res.message || "Upload failed", "error");
        setUploadProgress(0);
      }
    } catch (err) {
      console.error("Upload error:", err);
      const errorMsg = err.message || "Failed to upload. Please ensure you're logged in.";
      setError(errorMsg);
      showToast(errorMsg, "error");
      setUploadProgress(0);
    } finally {
      setLoading(false);
    }
  };

  if (!isLoggedIn) {
    return null;
  }

  return (
    <div className="create-note-container">
      <div className="create-note-card">
        {/* Enhanced Header */}
        <div className="create-note-header">
          <FaFileUpload className="header-icon" />
          <h1>Share Your Knowledge</h1>
          <p>Upload your notes and help fellow students succeed. Create a comprehensive resource that makes learning easier for everyone.</p>
        </div>

        {/* Progress Indicator */}
        <div className="upload-progress-bar">
          <div className={`progress-step ${step >= 1 ? "active" : ""}`}>
            <div className="step-circle">1</div>
            <span>Upload File</span>
          </div>
          <div className={`progress-line ${step >= 2 ? "active" : ""}`}></div>
          <div className={`progress-step ${step >= 2 ? "active" : ""}`}>
            <div className="step-circle">2</div>
            <span>Basic Info</span>
          </div>
          <div className={`progress-line ${step >= 3 ? "active" : ""}`}></div>
          <div className={`progress-step ${step >= 3 ? "active" : ""}`}>
            <div className="step-circle">3</div>
            <span>Details</span>
          </div>
        </div>

        {error && (
          <div className="upload-error">
            <FaInfoCircle /> {error}
          </div>
        )}

        <form onSubmit={submit} className="upload-form-modern">
          {/* Step 1: File Upload */}
          {step === 1 && (
            <div className="upload-step">
              <h2 className="step-title">
                <FaFileUpload /> Select Document
              </h2>
              <p className="step-description">
                Upload your notes, lecture materials, or study guides. Supported formats: PDF, Word, Images
              </p>

              <div className="file-upload-area">
                <input
                  type="file"
                  id="file-input"
                  onChange={handleFileChange}
                  accept=".pdf,.doc,.docx,.txt,image/*"
                  className="file-input-hidden"
                />
                <label htmlFor="file-input" className="file-upload-label">
                  {file ? (
                    <div className="file-selected">
                      <div className="file-icon-large">{getFileIcon()}</div>
                      <div className="file-info">
                        <h3>{file.name}</h3>
                        <p>{(file.size / 1024 / 1024).toFixed(2)} MB</p>
                      </div>
                      {filePreview && (
                        <div className="image-preview">
                          <img src={filePreview} alt="Preview" />
                        </div>
                      )}
                    </div>
                  ) : (
                    <div className="file-upload-prompt">
                      <FaFileUpload className="upload-icon" />
                      <div className="upload-text">
                        <h3>Click to browse or drag & drop</h3>
                        <p>Upload your study materials and share knowledge</p>
                        <div className="upload-formats">
                          Supported: PDF, Word, Images • Max 50MB
                        </div>
                      </div>
                    </div>
                  )}
                </label>
              </div>

              <div className="step-actions">
                <button type="button" className="btn-secondary" onClick={() => nav("/notes")}>
                  Cancel
                </button>
                <button type="button" className="btn-primary" onClick={nextStep}>
                  Next: Basic Information
                </button>
              </div>
            </div>
          )}

          {/* Step 2: Basic Information */}
          {step === 2 && (
            <div className="upload-step">
              <h2 className="step-title">
                <FaInfoCircle /> Basic Information
              </h2>
              <p className="step-description">
                Provide essential details to help others find your notes
              </p>

              <div className="form-grid">
                <div className="form-group full-width">
                  <label htmlFor="title">Document Title *</label>
                  <input
                    id="title"
                    name="title"
                    value={formData.title}
                    onChange={handleInputChange}
                    placeholder="e.g., Data Structures Lecture Notes"
                    required
                  />
                </div>

                <div className="form-group">
                  <label htmlFor="subject">Subject *</label>
                  <input
                    id="subject"
                    name="subject"
                    value={formData.subject}
                    onChange={handleInputChange}
                    placeholder="e.g., Computer Science"
                    required
                  />
                </div>

                <div className="form-group">
                  <label htmlFor="semester">Semester</label>
                  <select
                    id="semester"
                    name="semester"
                    value={formData.semester}
                    onChange={handleInputChange}
                  >
                    <option value="">Select Semester</option>
                    {[1, 2, 3, 4, 5, 6, 7, 8].map(sem => (
                      <option key={sem} value={`Semester ${sem}`}>Semester {sem}</option>
                    ))}
                  </select>
                </div>

                <div className="form-group">
                  <label htmlFor="college">College/University</label>
                  <input
                    id="college"
                    name="college"
                    value={formData.college}
                    onChange={handleInputChange}
                    placeholder="Your institution name"
                  />
                </div>

                <div className="form-group">
                  <label htmlFor="professor">Professor/Instructor</label>
                  <input
                    id="professor"
                    name="professor"
                    value={formData.professor}
                    onChange={handleInputChange}
                    placeholder="Professor name (optional)"
                  />
                </div>
              </div>

              <div className="step-actions">
                <button type="button" className="btn-secondary" onClick={prevStep}>
                  Back
                </button>
                <button type="button" className="btn-primary" onClick={nextStep}>
                  Next: Additional Details
                </button>
              </div>
            </div>
          )}

          {/* Step 3: Additional Details */}
          {step === 3 && (
            <div className="upload-step">
              <h2 className="step-title">
                <FaTags /> Additional Details
              </h2>
              <p className="step-description">
                Add tags and description to make your notes more discoverable
              </p>

              <div className="form-grid">
                <div className="form-group full-width">
                  <label htmlFor="description">Description</label>
                  <textarea
                    id="description"
                    name="description"
                    value={formData.description}
                    onChange={handleInputChange}
                    placeholder="Describe the content of your notes (topics covered, exam preparation, etc.)"
                    rows={5}
                  />
                </div>

                <div className="form-group full-width">
                  <label htmlFor="tags">Tags</label>
                  <input
                    id="tags"
                    name="tags"
                    value={formData.tags}
                    onChange={handleInputChange}
                    placeholder="e.g., algorithms, data-structures, exam-prep (comma separated)"
                  />
                  <small className="field-hint">Separate tags with commas</small>
                </div>
              </div>

              {/* Summary */}
              <div className="upload-summary">
                <h3>Upload Summary</h3>
                <div className="summary-grid">
                  <div className="summary-item">
                    <strong>File:</strong> {file?.name}
                  </div>
                  <div className="summary-item">
                    <strong>Title:</strong> {formData.title}
                  </div>
                  <div className="summary-item">
                    <strong>Subject:</strong> {formData.subject}
                  </div>
                  {formData.semester && (
                    <div className="summary-item">
                      <strong>Semester:</strong> {formData.semester}
                    </div>
                  )}
                </div>
              </div>

              {loading && (
                <div className="upload-progress">
                  <div className="progress-bar-container">
                    <div className="progress-bar-fill" style={{ width: `${uploadProgress}%` }}>
                      {uploadProgress}%
                    </div>
                  </div>
                  <p className="progress-text">Uploading your document...</p>
                </div>
              )}

              <div className="step-actions">
                <button type="button" className="btn-secondary" onClick={prevStep} disabled={loading}>
                  Back
                </button>
                <button type="submit" className="btn-success" disabled={loading}>
                  {loading ? (
                    <>Uploading...</>
                  ) : (
                    <>
                      <FaCheckCircle /> Publish Document
                    </>
                  )}
                </button>
              </div>
            </div>
          )}
        </form>
      </div>
    </div>
  );
};

export default CreateNote;
