import { useState, useEffect } from 'react';
import { getTransactions } from '../api';

export default function TransactionList() {
  const [transactions, setTransactions] = useState([]);
  const [loading, setLoading] = useState(true);

  useEffect(() => {
    loadTransactions();
  }, []);

  const loadTransactions = async () => {
    try {
      const data = await getTransactions();
      setTransactions(data);
    } catch (err) {
      console.error(err);
    } finally {
      setLoading(false);
    }
  };

  return (
    <>
      <div className="page-header">
        <h1 className="page-title">Transaction History</h1>
        <p className="page-subtitle">A live feed of all processed payments across our simulated network.</p>
      </div>

      <div className="card table-container">
        {loading ? (
          <div style={{ display: 'flex', justifyContent: 'center', padding: '2rem' }}>
            <div className="spinner"></div>
          </div>
        ) : (
          <table className="table">
            <thead>
              <tr>
                <th>Date / Time</th>
                <th>Transaction ID</th>
                <th>Merchant</th>
                <th>Location</th>
                <th>Amount</th>
                <th>Risk Score</th>
                <th>Classification</th>
              </tr>
            </thead>
            <tbody>
              {transactions.length === 0 ? (
                <tr>
                  <td colSpan="7" style={{ textAlign: 'center', color: 'var(--text-muted)' }}>
                    No transactions recorded yet.
                  </td>
                </tr>
              ) : (
                transactions.map((tx) => (
                  <tr key={tx.id}>
                    <td>{new Date(tx.timestamp).toLocaleString()}</td>
                    <td style={{ fontFamily: 'monospace', color: 'var(--text-muted)' }}>{tx.id.substring(0, 8)}...</td>
                    <td>{tx.merchant}</td>
                    <td>{tx.location}</td>
                    <td style={{ fontWeight: 600 }}>${tx.amount.toFixed(2)}</td>
                    <td>{(tx.risk_score * 100).toFixed(0)} / 100</td>
                    <td>
                      {tx.is_fraud ? (
                        <span className="badge badge-fraud">FRAUD</span>
                      ) : (
                        <span className="badge badge-safe">SAFE</span>
                      )}
                    </td>
                  </tr>
                ))
              )}
            </tbody>
          </table>
        )}
      </div>
    </>
  );
}
