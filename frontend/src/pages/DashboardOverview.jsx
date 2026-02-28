import { useState, useEffect, useMemo } from 'react';
import axios from 'axios';
import { useAuth } from '../context/AuthContext';
import { Activity, Thermometer, Droplet, Flame, Clock } from 'lucide-react';

const LogItem = ({ type, title, value, date, icon, color }) => (
    <div className="glass-panel" style={{ padding: 'var(--spacing-md)', display: 'flex', alignItems: 'center', justifyContent: 'space-between', marginBottom: 'var(--spacing-sm)' }}>
        <div style={{ display: 'flex', alignItems: 'center', gap: 'var(--spacing-md)' }}>
            <div style={{ padding: '10px', borderRadius: '50%', backgroundColor: `${color}15`, color: color }}>
                {icon}
            </div>
            <div>
                <h4 style={{ fontWeight: 600, fontSize: '0.95rem' }}>{title}</h4>
                <p style={{ fontSize: '0.8rem', color: 'var(--text-muted)', display: 'flex', alignItems: 'center', gap: '4px', marginTop: '4px' }}>
                    <Clock size={12} /> {new Date(date).toLocaleString(undefined, { month: 'short', day: 'numeric', hour: '2-digit', minute: '2-digit' })}
                </p>
            </div>
        </div>
        <div style={{ fontWeight: 700, fontSize: '1.1rem' }}>
            {value}
        </div>
    </div>
);

const DashboardOverview = () => {
    const { user, token } = useAuth();

    const [stats, setStats] = useState({ weight: '-', bloodSugar: '-', bloodPressure: '-', tsh: '-' });
    const [logs, setLogs] = useState({ vitals: [], diabetes: [], thyroid: [] });
    const [recentLogs, setRecentLogs] = useState([]);
    const [streak, setStreak] = useState({ currentCount: 0, longestCount: 0 });
    const [loading, setLoading] = useState(true);
    const [filter, setFilter] = useState('all'); // all, vitals, diabetes, thyroid

    useEffect(() => {
        const fetchDashboardData = async () => {
            try {
                const config = { headers: { Authorization: `Bearer ${token}` } };
                const [vitalsRes, diabetesRes, thyroidRes, streakRes] = await Promise.all([
                    axios.get(`http://${window.location.hostname}:3000/api/vitals`, config),
                    axios.get(`http://${window.location.hostname}:3000/api/diabetes`, config),
                    axios.get(`http://${window.location.hostname}:3000/api/thyroid`, config),
                    axios.get(`http://${window.location.hostname}:3000/api/streaks`, config)
                ]);

                if (streakRes.data) {
                    setStreak(streakRes.data);
                }

                setLogs({
                    vitals: vitalsRes.data,
                    diabetes: diabetesRes.data,
                    thyroid: thyroidRes.data
                });

                const latestVital = vitalsRes.data[0];
                const latestDiabetes = diabetesRes.data[0];
                const latestThyroid = thyroidRes.data[0];

                setStats({
                    weight: latestVital?.weight || '-',
                    bloodPressure: latestVital?.bloodPressureSys ? `${latestVital.bloodPressureSys}/${latestVital.bloodPressureDia}` : '-',
                    bloodSugar: latestDiabetes?.bloodSugar || '-',
                    tsh: latestThyroid?.tsh || '-'
                });
            } catch (error) {
                console.error('Error fetching dashboard stats', error);
            } finally {
                setLoading(false);
            }
        };

        fetchDashboardData();
    }, [token]);

    const recentItems = useMemo(() => {
        let items = [];

        if (filter === 'all' || filter === 'vitals') {
            items = [...items, ...logs.vitals.map(v => ({
                id: `v-${v.id}`, type: 'vitals', title: 'Vitals Reading',
                value: v.weight ? `${v.weight} kg` : `${v.bloodPressureSys}/${v.bloodPressureDia} mmHg`,
                date: v.recordedAt, icon: <Activity size={18} />, color: 'var(--primary-color)'
            }))];
        }
        if (filter === 'all' || filter === 'diabetes') {
            items = [...items, ...logs.diabetes.map(d => ({
                id: `d-${d.id}`, type: 'diabetes', title: 'Blood Sugar',
                value: `${d.bloodSugar} mg/dL`,
                date: d.recordedAt, icon: <Droplet size={18} />, color: 'var(--danger-color)'
            }))];
        }
        if (filter === 'all' || filter === 'thyroid') {
            items = [...items, ...logs.thyroid.map(t => ({
                id: `t-${t.id}`, type: 'thyroid', title: 'Thyroid Labs',
                value: `TSH: ${t.tsh}`,
                date: t.recordedAt, icon: <Thermometer size={18} />, color: 'var(--accent-color)'
            }))];
        }

        return items.sort((a, b) => new Date(b.date) - new Date(a.date)).slice(0, 5);
    }, [logs, filter]);

    return (
        <div className="animate-fade-in" style={{ paddingBottom: '80px' }}>
            <div style={{ marginBottom: 'var(--spacing-xl)' }}>
                <h1 className="heading-1">Dashboard</h1>
            </div>

            {/* Top Cards Section */}
            <div style={{ display: 'grid', gridTemplateColumns: 'repeat(auto-fit, minmax(250px, 1fr))', gap: 'var(--spacing-lg)', marginBottom: 'var(--spacing-xl)' }}>
                {/* Streak Card */}
                <div className="dark-panel" style={{ display: 'flex', flexDirection: 'column', gap: 'var(--spacing-md)', position: 'relative', overflow: 'hidden' }}>
                    <div style={{ position: 'absolute', top: -30, right: -20, opacity: 0.1 }}>
                        <Flame size={120} />
                    </div>
                    <div style={{ display: 'flex', alignItems: 'center', gap: 'var(--spacing-sm)' }}>
                        <Flame size={28} color="var(--primary-color)" />
                        <h3 style={{ fontSize: '1.2rem', fontWeight: 600 }}>Daily Streak</h3>
                    </div>
                    <div style={{ display: 'flex', alignItems: 'baseline', gap: 'var(--spacing-sm)' }}>
                        <span style={{ fontSize: '3.5rem', fontWeight: 800, lineHeight: 1, color: 'var(--primary-color)' }}>
                            {streak.currentCount}
                        </span>
                        <span className="text-muted" style={{ fontSize: '1.1rem' }}>days</span>
                    </div>
                    <div style={{ marginTop: 'auto', borderTop: '1px solid rgba(255,255,255,0.1)', paddingTop: 'var(--spacing-sm)' }}>
                        <p style={{ fontSize: '0.85rem', color: '#a1a1aa' }}>Longest Streak: {streak.longestCount} days</p>
                    </div>
                </div>

                {/* Latest Vitals Overview Card */}
                <div className="glass-panel" style={{ display: 'flex', flexDirection: 'column', gap: 'var(--spacing-md)' }}>
                    <div className="flex-between">
                        <div>
                            <h2 style={{ fontSize: '1.4rem', fontWeight: 700, marginBottom: '4px' }}>Latest Vitals</h2>
                            <p className="text-muted" style={{ fontSize: '0.9rem' }}>Synced automatically</p>
                        </div>
                        <div style={{ width: '60px', height: '60px', borderRadius: '50%', border: '4px solid var(--primary-color)', display: 'flex', alignItems: 'center', justifyContent: 'center' }}>
                            <Activity color="var(--primary-color)" size={24} />
                        </div>
                    </div>

                    <div style={{ display: 'flex', justifyContent: 'space-between', borderTop: '1px solid var(--border-color)', paddingTop: 'var(--spacing-md)' }}>
                        <div>
                            <p style={{ fontSize: '1.2rem', fontWeight: 700 }}>{loading ? '...' : stats.weight} <span style={{ fontSize: '0.8rem', fontWeight: 400 }} className="text-muted">kg</span></p>
                            <p className="text-muted" style={{ fontSize: '0.8rem' }}>Weight</p>
                        </div>
                        <div style={{ textAlign: 'right' }}>
                            <p style={{ fontSize: '1.2rem', fontWeight: 700 }}>{loading ? '...' : stats.bloodPressure} <span style={{ fontSize: '0.8rem', fontWeight: 400 }} className="text-muted">mmHg</span></p>
                            <p className="text-muted" style={{ fontSize: '0.8rem' }}>Blood Pressure</p>
                        </div>
                    </div>
                </div>
            </div>

            <div style={{ display: 'flex', alignItems: 'center', gap: 'var(--spacing-sm)', marginBottom: 'var(--spacing-md)', overflowX: 'auto', paddingBottom: '4px', scrollbarWidth: 'none' }}>
                {['all', 'vitals', 'diabetes', 'thyroid'].map(tab => (
                    <button
                        key={tab}
                        className={`pill-tab ${filter === tab ? 'active' : ''}`}
                        onClick={() => setFilter(tab)}
                        style={{ textTransform: 'capitalize', flexShrink: 0 }}
                    >
                        {tab}
                    </button>
                ))}
            </div>

            <div style={{ display: 'flex', alignItems: 'center', justifyContent: 'space-between', marginTop: 'var(--spacing-lg)', marginBottom: 'var(--spacing-md)' }}>
                <h3 style={{ fontSize: '1.1rem', fontWeight: 700 }}>Recent Logs</h3>
            </div>

            <div>
                {loading ? (
                    <p style={{ color: 'var(--text-muted)', textAlign: 'center', padding: 'var(--spacing-md)' }}>Loading logs...</p>
                ) : recentItems.length === 0 ? (
                    <p style={{ color: 'var(--text-muted)', textAlign: 'center', padding: 'var(--spacing-md)' }}>No logs found for this category.</p>
                ) : (
                    recentItems.map(item => (
                        <LogItem key={item.id} {...item} />
                    ))
                )}
            </div>
        </div>
    );
};

export default DashboardOverview;
