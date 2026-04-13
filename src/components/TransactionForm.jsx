import { useState } from 'react';
import { submitTransaction } from '../api';
import { ShieldAlert, ShieldCheck } from 'lucide-react';

export default function TransactionForm() {
  const [formData, setFormData] = useState({
    amount: '',
    merchant: '',
    location: ''
  });
  const [result, setResult] = useState(null);
  const [loading, setLoading] = useState(false);
  const [error, setError] = useState('');

  const handleSubmit = async (e) => {
    e.preventDefault();
    setLoading(true);
    setError('');
    setResult(null);

    try {
      const data = await submitTransaction({
        amount: parseFloat(formData.amount),
        merchant: formData.merchant,
        location: formData.location
      });
      setResult(data);
    } catch (err) {
      setError(err.response?.data?.error || 'Analysis failed. Please check server connection.');
    } finally {
      setLoading(false);
    }
  };

  return (
    <>
      <div className="page-header">
        <h1 className="page-title">Simulate Transaction</h1>
        <p className="page-subtitle">Test out our heuristic-based fraud analysis engine.</p>
      </div>

      <div className="card" style={{ maxWidth: '600px' }}>
        <form onSubmit={handleSubmit}>
          <div className="form-group">
            <label className="form-label">Transaction Amount ($)</label>
            <input 
              type="number" 
              className="form-control" 
              placeholder="e.g. 1500.00"
              value={formData.amount}
              onChange={e => setFormData({ ...formData, amount: e.target.value })}
              required 
            />
          </div>
          
          <div className="form-group">
            <label className="form-label">Merchant Name</label>
            <input 
              type="text" 
              className="form-control" 
              placeholder="e.g. Amazon, Local Store..."
              value={formData.merchant}
              onChange={e => setFormData({ ...formData, merchant: e.target.value })}
              required 
            />
          </div>

          <div className="form-group">
            <label className="form-label">Transaction Location</label>
            <input 
              type="text" 
              className="form-control" 
              placeholder="e.g. New York, London, CountryX"
              value={formData.location}
              onChange={e => setFormData({ ...formData, location: e.target.value })}
              required 
            />
          </div>

          <button type="submit" className="btn btn-block" disabled={loading}>
            {loading ? <div className="spinner" /> : 'Run Fraud Analysis'}
          </button>
          
          {error && <div className="error-message">{error}</div>}
        </form>

        {result && (
          <div className={`result-card ${result.is_fraud ? 'fraud' : 'safe'}`}>
            {result.is_fraud ? <ShieldAlert size={40} /> : <ShieldCheck size={40} />}
            <div className="result-title">
              {result.is_fraud ? 'High Defcon Detected (FRAUD)' : 'Transaction Safelisted'}
            </div>
            <div className="result-score">
              Risk Score: {(result.risk_score * 100).toFixed(1)} / 100
            </div>
          </div>
        )}
      </div>
    </>
  );
}
