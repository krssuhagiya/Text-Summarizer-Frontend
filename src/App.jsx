import React, { useState, useRef } from "react";
import axios from "axios";
import { jsPDF } from "jspdf";
import { 
  FileText, 
  Upload, 
  Settings, 
  Copy, 
  Download, 
  X, 
  Loader2, 
  Sparkles,
  FileUp,
  BrainCircuit,
  AlertCircle
} from "lucide-react";
import "./App.css";

function App() {
  const [inputText, setInputText] = useState("");
  const [file, setFile] = useState(null);
  const [summary, setSummary] = useState("");
  const [loading, setLoading] = useState(false);
  const [error, setError] = useState("");
  const [summaryLength, setSummaryLength] = useState("medium");
  const [isDragging, setIsDragging] = useState(false);
  const [activeTab, setActiveTab] = useState("text"); // "text" or "file"
  
  const fileInputRef = useRef(null);

  const handleSummarize = async () => {
    if (activeTab === "text" && !inputText) {
      setError("Please provide some text to summarize.");
      return;
    }
    if (activeTab === "file" && !file) {
      setError("Please upload a document (PDF/DOCX).");
      return;
    }

    setLoading(true);
    setError("");
    setSummary("");

    const formData = new FormData();
    formData.append("length", summaryLength);
    
    if (activeTab === "file" && file) {
      formData.append("file", file);
    } else {
      formData.append("text", inputText);
    }

    try {
      const apiUrl = import.meta.env.VITE_API_URL || "http://localhost:5000";
      const res = await axios.post(`${apiUrl}/summarize`, formData);
      setSummary(res.data.summary);
    } catch (err) {
      console.error(err);
      setError(err.response?.data?.error || "Failed to fetch summary. Make sure the backend is running.");
    } finally {
      setLoading(false);
    }
  };

  const handleFileChange = (e) => {
    const selectedFile = e.target.files[0];
    if (selectedFile) {
      setFile(selectedFile);
      setError("");
    }
  };

  const handleDragOver = (e) => {
    e.preventDefault();
    setIsDragging(true);
  };

  const handleDragLeave = () => {
    setIsDragging(false);
  };

  const handleDrop = (e) => {
    e.preventDefault();
    setIsDragging(false);
    const droppedFile = e.dataTransfer.files[0];
    if (droppedFile && (droppedFile.type === "application/pdf" || droppedFile.name.endsWith(".docx"))) {
      setFile(droppedFile);
      setActiveTab("file");
      setError("");
    } else {
      setError("Please upload a PDF or DOCX file.");
    }
  };

  const handleExportPDF = () => {
    const doc = new jsPDF();
    const margin = 20;
    const width = doc.internal.pageSize.getWidth() - (margin * 2);
    
    doc.setFontSize(22);
    doc.setTextColor(139, 92, 246); // Primary color (Violet-500)
    doc.text("AI Generated Summary", margin, 30);
    
    doc.setFontSize(12);
    doc.setTextColor(31, 41, 55); // Dark text color
    
    const splitText = doc.splitTextToSize(summary, width);
    doc.text(splitText, margin, 50);
    
    doc.save(`Summary_${file ? file.name.split(".")[0] : "Text"}.pdf`);
  };

  return (
    <div className="app-wrapper">
      <div 
        className="container"
        onDragOver={handleDragOver}
        onDragLeave={handleDragLeave}
        onDrop={handleDrop}
      >
        <header className="header">
          <h1>
            <BrainCircuit className="inline-icon" size={48} strokeWidth={2.5} style={{ verticalAlign: 'middle', marginRight: '16px', color: '#8b5cf6' }} />
            AI Summarizer
          </h1>
          <p>Condense complex documents and long articles into clear, actionable insights using state-of-the-art AI.</p>
        </header>

        <main className="main-content">
          <div className="input-section card">
            <div className="tab-group">
              <button 
                className={`tab ${activeTab === "text" ? "active" : ""}`} 
                onClick={() => { setActiveTab("text"); setError(""); }}
              >
                <FileText size={18} />
                Paste Text
              </button>
              <button 
                className={`tab ${activeTab === "file" ? "active" : ""}`} 
                onClick={() => { setActiveTab("file"); setError(""); }}
              >
                <FileUp size={18} />
                Upload Document
              </button>
            </div>

            {activeTab === "text" ? (
              <textarea
                className="text-input"
                placeholder="Paste your long article or text here..."
                value={inputText}
                onChange={(e) => setInputText(e.target.value)}
              />
            ) : (
              <div 
                className={`file-upload-zone ${isDragging ? "dragging" : ""}`}
                onClick={() => fileInputRef.current.click()}
              >
                <input 
                  type="file" 
                  ref={fileInputRef}
                  accept=".pdf,.docx" 
                  onChange={handleFileChange} 
                  hidden 
                />
                <div className="file-upload-content">
                  {file ? (
                    <div className="file-selected">
                      <FileText size={24} className="text-primary" />
                      <span className="file-name">{file.name}</span>
                      <button className="remove-file" onClick={(e) => { e.stopPropagation(); setFile(null); }}>
                        <X size={14} />
                      </button>
                    </div>
                  ) : (
                    <>
                      <div className="upload-icon-container">
                        <Upload size={32} />
                      </div>
                      <p style={{ fontWeight: 600, marginBottom: '4px' }}>Click to upload or drag & drop</p>
                      <p style={{ color: 'var(--text-muted)', fontSize: '0.9rem' }}>Supports PDF and DOCX files</p>
                    </>
                  )}
                </div>
              </div>
            )}

            <div className="options-section">
              <div className="options-label">
                <Settings size={18} className="text-muted" />
                Summary Length
              </div>
              <div className="length-selector">
                {["short", "medium", "long"].map((l) => (
                  <button 
                    key={l}
                    className={`length-btn ${summaryLength === l ? "active" : ""}`}
                    onClick={() => setSummaryLength(l)}
                  >
                    {l.charAt(0).toUpperCase() + l.slice(1)}
                  </button>
                ))}
              </div>
            </div>

            {error && (
              <div className="error-message">
                <AlertCircle size={18} />
                {error}
              </div>
            )}

            <button 
              className="summarize-btn" 
              onClick={handleSummarize} 
              disabled={loading}
            >
              {loading ? (
                <>
                  <Loader2 className="loader" />
                  Processing...
                </>
              ) : (
                <>
                  <Sparkles size={20} />
                  Summarize Now
                </>
              )}
            </button>
          </div>

          {summary && (
            <div className="output-section card fade-in">
              <div className="output-header">
                <h2>
                  <Sparkles size={24} style={{ color: 'var(--secondary)' }} />
                  Summary
                </h2>
                <div className="output-actions">
                  <button className="action-btn copy" onClick={() => navigator.clipboard.writeText(summary)}>
                    <Copy size={16} />
                    Copy
                  </button>
                  <button className="action-btn export" onClick={handleExportPDF}>
                    <Download size={16} />
                    Export PDF
                  </button>
                </div>
              </div>
              <div className="summary-text">
                {summary}
              </div>
            </div>
          )}
        </main>

      </div>
    </div>
  );
}

export default App;
