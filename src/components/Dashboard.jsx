import { useState, useEffect } from 'react';
import { Activity, ShieldAlert, ShieldCheck, AlertOctagon, Info } from 'lucide-react';
import { getStats, getTransactions } from '../api';
import { 
  AreaChart, Area, XAxis, YAxis, Tooltip, ResponsiveContainer,
  PieChart, Pie, Cell, Legend
} from 'recharts';

export default function Dashboard() {
  const [stats, setStats] = useState({ totalTransactions: 0, fraudCases: 0, safeRate: 100 });
  const [chartData, setChartData] = useState([]);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState('');

  useEffect(() => {
    const fetchData = async () => {
      try {
        const statsData = await getStats();
        setStats(statsData);

        const txData = await getTransactions();
        
        // Group transactions by date for the timeline
        const chronological = [...txData].reverse(); // oldest first
        const grouped = {};
        
        // Take up to 100 recent transactions for graph clarity
        chronological.slice(-100).forEach(tx => {
          const date = new Date(tx.timestamp).toLocaleDateString('en-US', { month: 'short', day: 'numeric' });
          if (!grouped[date]) {
            grouped[date] = { date, safeAmount: 0, fraudAmount: 0 };
          }
          if (tx.is_fraud) {
            grouped[date].fraudAmount += tx.amount;
          } else {
            grouped[date].safeAmount += tx.amount;
          }
        });

        setChartData(Object.values(grouped));

      } catch (err) {
        setError('Failed to fetch dashboard intelligence.');
      } finally {
        setLoading(false);
      }
    };
    fetchData();
  }, []);

  if (loading) return <div className="page-header"><div className="spinner" /></div>;
  if (error) return <div className="error-message">{error}</div>;

  const pieData = [
    { name: 'Safe Transactions', value: stats.totalTransactions - stats.fraudCases },
    { name: 'Fraudulent', value: stats.fraudCases },
  ];
  const COLORS = ['#22c55e', '#ef4444'];

  return (
    <>
      <div className="page-header">
        <h1 className="page-title">Intelligence Overview</h1>
        <p className="page-subtitle">Real-time heuristics and network protection metrics</p>
      </div>

      <div className="dashboard-grid">
        <div className="stat-card">
          <div className="stat-icon" style={{ background: 'rgba(59, 130, 246, 0.1)', color: '#3b82f6' }}>
            <Activity size={24} />
          </div>
          <div className="stat-value">{stats.totalTransactions}</div>
          <div className="stat-label">Total Transactions</div>
        </div>
        
        <div className="stat-card">
          <div className="stat-icon" style={{ background: 'rgba(239, 68, 68, 0.1)', color: '#ef4444' }}>
            <AlertOctagon size={24} />
          </div>
          <div className="stat-value" style={{ color: '#ef4444' }}>{stats.fraudCases}</div>
          <div className="stat-label">Blocked Fraud Cases</div>
        </div>

        <div className="stat-card">
          <div className="stat-icon" style={{ background: 'rgba(34, 197, 94, 0.1)', color: '#22c55e' }}>
            <ShieldCheck size={24} />
          </div>
          <div className="stat-value" style={{ color: '#22c55e' }}>
            {stats.safeRate.toFixed(1)}%
          </div>
          <div className="stat-label">System Safety Rate</div>
        </div>
      </div>

      <div className="charts-grid">
        <div className="card" style={{ padding: '1.5rem' }}>
          <h3 style={{ marginBottom: '1.5rem', color: 'var(--text-primary)', fontSize: '1.1rem', display: 'flex', alignItems: 'center', gap: '0.5rem' }}>
            <Activity size={18} color="var(--accent-blue)" /> 
            Transaction Volume Over Time
          </h3>
          <div style={{ height: '300px', width: '100%' }}>
            {chartData.length > 0 ? (
              <ResponsiveContainer width="100%" height="100%">
                <AreaChart data={chartData} margin={{ top: 10, right: 30, left: 0, bottom: 0 }}>
                  <defs>
                    <linearGradient id="colorSafe" x1="0" y1="0" x2="0" y2="1">
                      <stop offset="5%" stopColor="#22c55e" stopOpacity={0.3}/>
                      <stop offset="95%" stopColor="#22c55e" stopOpacity={0}/>
                    </linearGradient>
                    <linearGradient id="colorFraud" x1="0" y1="0" x2="0" y2="1">
                      <stop offset="5%" stopColor="#ef4444" stopOpacity={0.3}/>
                      <stop offset="95%" stopColor="#ef4444" stopOpacity={0}/>
                    </linearGradient>
                  </defs>
                  <XAxis dataKey="date" stroke="var(--text-muted)" fontSize={12} tickLine={false} axisLine={false} />
                  <YAxis stroke="var(--text-muted)" fontSize={12} tickLine={false} axisLine={false} tickFormatter={(val) => `$${val}`} />
                  <Tooltip 
                    contentStyle={{ backgroundColor: 'var(--bg-card)', border: '1px solid var(--border-color)', borderRadius: '8px' }}
                    itemStyle={{ color: 'var(--text-primary)' }}
                  />
                  <Area type="monotone" dataKey="safeAmount" name="Safe Vol ($)" stroke="#22c55e" fillOpacity={1} fill="url(#colorSafe)" />
                  <Area type="monotone" dataKey="fraudAmount" name="Fraud Vol ($)" stroke="#ef4444" fillOpacity={1} fill="url(#colorFraud)" />
                </AreaChart>
              </ResponsiveContainer>
            ) : (
                <div style={{ height: '100%', display: 'flex', alignItems: 'center', justifyContent: 'center', color: 'var(--text-muted)' }}>
                  No historical data available.
                </div>
            )}
          </div>
        </div>

        <div className="card" style={{ padding: '1.5rem' }}>
          <h3 style={{ marginBottom: '1.5rem', color: 'var(--text-primary)', fontSize: '1.1rem', display: 'flex', alignItems: 'center', gap: '0.5rem' }}>
            <ShieldAlert size={18} color="var(--accent-blue)" /> 
            Network Distribution
          </h3>
          <div style={{ height: '250px', width: '100%' }}>
            {stats.totalTransactions > 0 ? (
                <ResponsiveContainer width="100%" height="100%">
                <PieChart>
                  <Pie
                    data={pieData}
                    cx="50%"
                    cy="50%"
                    innerRadius={60}
                    outerRadius={80}
                    paddingAngle={5}
                    dataKey="value"
                    stroke="none"
                  >
                    {pieData.map((entry, index) => (
                      <Cell key={`cell-${index}`} fill={COLORS[index % COLORS.length]} />
                    ))}
                  </Pie>
                  <Tooltip 
                    contentStyle={{ backgroundColor: 'var(--bg-card)', border: '1px solid var(--border-color)', borderRadius: '8px' }}
                  />
                  <Legend verticalAlign="bottom" height={36} wrapperStyle={{ fontSize: '12px', color: 'var(--text-muted)' }}/>
                </PieChart>
              </ResponsiveContainer>
            ) : (
                 <div style={{ height: '100%', display: 'flex', alignItems: 'center', justifyContent: 'center', color: 'var(--text-muted)' }}>
                  Awaiting ingestion...
                </div>
            )}
          </div>
        </div>
      </div>

      <div className="card" style={{ marginTop: '2rem', padding: '1.5rem', borderLeft: '4px solid var(--accent-blue)' }}>
        <h3 style={{ marginBottom: '1rem', color: 'var(--text-primary)', fontSize: '1.1rem', display: 'flex', alignItems: 'center', gap: '0.5rem' }}>
          <Info size={18} color="var(--accent-blue)" /> 
          How the Fraud Engine Works
        </h3>
        <p style={{ color: 'var(--text-secondary)', lineHeight: '1.6', fontSize: '0.95rem' }}>
          This integrated SaaS dashboard processes credit card datasets through a heavily-scrutinized local heuristics engine. Each transaction receives an engineered <strong>Risk Score</strong> ranging from <code>0.0</code> up to an absolute ceiling of <code>1.0</code>. 
          <br /><br />
          During batch dataset sweeps (i.e. proprietary Kaggle CSVs), the engine reads baseline anomaly vectors—specifically `Class` and mapping fields—and normalizes them. Alternatively, for live mock transactions natively entered via the application interface, the engine analyzes geolocation tags, high-value transfer parameters (flagging anything over $5,000), and merchant whitelists. If the risk metrics culminate over the safety threshold, the transaction is proactively severed and classified under the red Fraud ledger.
        </p>
      </div>
    </>
  );
}
