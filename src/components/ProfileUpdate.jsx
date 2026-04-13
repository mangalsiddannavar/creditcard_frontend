import { useState, useContext } from 'react';
import { AuthContext } from '../context/AuthContext';
import { User } from 'lucide-react';

export default function ProfileUpdate() {
  const { user, update } = useContext(AuthContext);
  const [formData, setFormData] = useState({ 
    username: user?.username || '', 
    email: user?.email || '' 
  });
  const [result, setResult] = useState(null);
  const [error, setError] = useState('');
  const [loading, setLoading] = useState(false);

  const handleSubmit = async (e) => {
    e.preventDefault();
    setLoading(true);
    setError('');
    setResult(null);
    try {
      await update(formData);
      setResult('Profile successfully updated!');
    } catch (err) {
      setError(err.response?.data?.error || 'Update failed.');
    } finally {
      setLoading(false);
    }
  };

  return (
    <>
      <div className="page-header">
        <h1 className="page-title">Profile Settings</h1>
        <p className="page-subtitle">Update your personal information</p>
      </div>

      <div className="card" style={{ maxWidth: '600px' }}>
        <form onSubmit={handleSubmit}>
          <div className="form-group">
            <label className="form-label">Username</label>
            <input 
              type="text" 
              className="form-control" 
              value={formData.username}
              onChange={e => setFormData({...formData, username: e.target.value})}
              required 
            />
          </div>
          <div className="form-group">
            <label className="form-label">Email Address</label>
            <input 
              type="email" 
              className="form-control" 
              value={formData.email}
              onChange={e => setFormData({...formData, email: e.target.value})}
              required 
            />
          </div>
          
          <button type="submit" className="btn btn-block" disabled={loading}>
            {loading ? <div className="spinner" /> : 'Save Changes'}
          </button>

          {error && <div className="error-message">{error}</div>}
          {result && <div style={{ color: 'var(--color-safe)', marginTop: '1rem', fontSize: '0.9rem', fontWeight: 600 }}>{result}</div>}
        </form>
      </div>
    </>
  );
}
