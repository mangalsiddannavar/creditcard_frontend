import { useState, useRef } from 'react';
import { uploadDataset } from '../api';
import { UploadCloud, CheckCircle, AlertTriangle } from 'lucide-react';

export default function DatasetUpload() {
  const [file, setFile] = useState(null);
  const [loading, setLoading] = useState(false);
  const [result, setResult] = useState(null);
  const [error, setError] = useState('');
  const fileInputRef = useRef(null);

  const handleFileChange = (e) => {
    const selectedFile = e.target.files[0];
    if (selectedFile && selectedFile.name.endsWith('.csv')) {
      setFile(selectedFile);
      setError('');
    } else {
      setFile(null);
      setError('Please select a valid CSV file.');
    }
  };

  const handleDragOver = (e) => {
    e.preventDefault();
  };

  const handleDrop = (e) => {
    e.preventDefault();
    const droppedFile = e.dataTransfer.files[0];
    if (droppedFile && droppedFile.name.endsWith('.csv')) {
      setFile(droppedFile);
      setError('');
    } else {
      setError('Please drop a valid CSV file.');
    }
  };

  const handleUpload = async () => {
    if (!file) return;
    
    setLoading(true);
    setError('');
    setResult(null);

    const formData = new FormData();
    formData.append('dataset', file);

    try {
      const data = await uploadDataset(formData);
      setResult(data);
      setFile(null);
      if (fileInputRef.current) {
        fileInputRef.current.value = '';
      }
    } catch (err) {
      setError(err.response?.data?.error || 'Upload failed. Check server connection.');
    } finally {
      setLoading(false);
    }
  };

  return (
    <>
      <div className="page-header">
        <h1 className="page-title">Dataset Processing</h1>
        <p className="page-subtitle">Batch process historical datasets (CSV format) through the fraud engine.</p>
      </div>

      <div className="card" style={{ maxWidth: '600px' }}>
        <div 
          style={{
            border: '2px dashed var(--border-color)',
            borderRadius: '12px',
            padding: '3rem 2rem',
            textAlign: 'center',
            cursor: 'pointer',
            transition: 'all 0.2s ease',
            backgroundColor: 'rgba(255,255,255,0.02)'
          }}
          onDragOver={handleDragOver}
          onDrop={handleDrop}
          onClick={() => fileInputRef.current?.click()}
        >
          <input 
            type="file" 
            accept=".csv" 
            style={{ display: 'none' }} 
            ref={fileInputRef}
            onChange={handleFileChange}
          />
          
          <UploadCloud size={48} color="var(--accent-blue)" style={{ marginBottom: '1rem' }} />
          
          <h3 style={{ margin: '0 0 0.5rem 0', fontWeight: '600' }}>
            {file ? file.name : 'Select or drop a CSV dataset here'}
          </h3>
          <p style={{ color: 'var(--text-muted)', fontSize: '0.9rem', margin: '0' }}>
            Ensure your columns contain amount, merchant, and location.
          </p>
        </div>

        {error && <div className="error-message" style={{ marginTop: '1rem', textAlign: 'center' }}>{error}</div>}

        <button 
          className="btn btn-block" 
          style={{ marginTop: '1.5rem' }} 
          disabled={!file || loading}
          onClick={handleUpload}
        >
          {loading ? <div className="spinner" /> : 'Process Dataset Batch'}
        </button>

        {result && (
          <div className="result-card safe" style={{ marginTop: '2rem' }}>
            <CheckCircle size={40} />
            <div className="result-title">Dataset Successfully Processed</div>
            <div style={{ marginTop: '0.5rem' }}>
              <strong>{result.processedCount}</strong> total records ingested.
            </div>
            <div style={{ color: 'var(--color-fraud)', fontWeight: '600', marginTop: '0.25rem' }}>
              <AlertTriangle size={16} style={{ display: 'inline', verticalAlign: 'middle', marginRight: '4px' }} />
              {result.fraudCount} fraudulent activities detected offline.
            </div>
          </div>
        )}
      </div>
    </>
  );
}
