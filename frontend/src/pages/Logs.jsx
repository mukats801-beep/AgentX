import { useState, useEffect } from 'react';
import axios from 'axios';
import { useAuth } from '../context/AuthContext';
import { Thermometer, Plus } from 'lucide-react';
import { useNavigate } from 'react-router-dom';
import {
    LineChart, Line, XAxis, YAxis, CartesianGrid, Tooltip, ResponsiveContainer, Legend
} from 'recharts';

const Logs = () => {
    const { token } = useAuth();
    const navigate = useNavigate();
    const [diabetesLogs, setDiabetesLogs] = useState([]);
    const [thyroidLogs, setThyroidLogs] = useState([]);
    const [loading, setLoading] = useState(true);
    const [activeTab, setActiveTab] = useState('diabetes');

    const fetchData = async () => {
        try {
            const config = { headers: { Authorization: `Bearer ${token}` } };
            const [diabetesRes, thyroidRes] = await Promise.all([
                axios.get(`http://${window.location.hostname}:3000/api/diabetes`, config),
                axios.get(`http://${window.location.hostname}:3000/api/thyroid`, config)
            ]);
            setDiabetesLogs(diabetesRes.data);
            setThyroidLogs(thyroidRes.data);
        } catch (error) {
            console.error('Error fetching logs', error);
        } finally {
            setLoading(false);
        }
    };

    useEffect(() => {
        fetchData();
    }, [token]);

    const currentLogs = activeTab === 'diabetes' ? diabetesLogs : thyroidLogs;

    const chartData = [...currentLogs].reverse().map(log => ({
        date: new Date(log.recordedAt).toLocaleDateString(undefined, { month: 'short', day: 'numeric' }),
        ...(activeTab === 'diabetes'
            ? { bloodSugar: log.bloodSugar, hba1c: log.hba1c }
            : { tsh: log.tsh, t3: log.t3, t4: log.t4 }
        )
    }));

    return (
        <div className="animate-fade-in">
            <div className="flex-between" style={{ marginBottom: 'var(--spacing-xl)' }}>
                <div>
                    <h1 className="heading-1" style={{ marginBottom: 'var(--spacing-xs)' }}>Lab & Logs</h1>
                    <p style={{ color: 'var(--text-muted)' }}>Track your blood sugar and thyroid hormone levels.</p>
                </div>
                <button className="btn-primary" onClick={() => navigate(activeTab === 'diabetes' ? '/dashboard/logs/add-diabetes' : '/dashboard/logs/add-thyroid')}>
                    <Plus size={20} /> Add Reading
                </button>
            </div>

            <div style={{ display: 'flex', gap: 'var(--spacing-sm)', marginBottom: 'var(--spacing-lg)' }}>
                <button
                    className={`pill-tab ${activeTab === 'diabetes' ? 'active' : ''}`}
                    onClick={() => setActiveTab('diabetes')}
                >
                    Diabetes
                </button>
                <button
                    className={`pill-tab ${activeTab === 'thyroid' ? 'active' : ''}`}
                    onClick={() => setActiveTab('thyroid')}
                >
                    Thyroid
                </button>
            </div>

            {currentLogs.length === 0 && !loading ? (
                <div className="glass-panel flex-center" style={{ padding: 'var(--spacing-xl)', flexDirection: 'column', gap: 'var(--spacing-md)' }}>
                    <Thermometer size={48} color="var(--text-muted)" />
                    <p style={{ color: 'var(--text-muted)' }}>No {activeTab} readings recorded yet.</p>
                </div>
            ) : (
                <div className="glass-panel" style={{ height: '400px' }}>
                    <h3 className="heading-2" style={{ fontSize: '1.2rem', marginBottom: 'var(--spacing-lg)' }}>
                        {activeTab === 'diabetes' ? 'Blood Sugar History (mg/dL)' : 'Thyroid Levels'}
                    </h3>
                    <ResponsiveContainer width="100%" height="85%">
                        <LineChart data={chartData}>
                            <CartesianGrid strokeDasharray="3 3" stroke="var(--border-color)" vertical={false} />
                            <XAxis dataKey="date" stroke="var(--text-muted)" tickLine={false} axisLine={false} dy={10} />
                            <YAxis stroke="var(--text-muted)" tickLine={false} axisLine={false} dx={-10} />
                            <Tooltip
                                contentStyle={{ backgroundColor: 'var(--surface-dark)', borderColor: 'var(--surface-dark)', borderRadius: 'var(--border-radius-md)', color: '#fff' }}
                                itemStyle={{ color: '#fff' }}
                            />
                            <Legend wrapperStyle={{ paddingTop: '20px' }} />
                            {activeTab === 'diabetes' ? (
                                <>
                                    <Line type="monotone" name="Blood Sugar" dataKey="bloodSugar" stroke="var(--primary-color)" strokeWidth={3} dot={{ strokeWidth: 2, r: 4 }} activeDot={{ r: 6 }} />
                                    <Line type="monotone" name="HbA1c" dataKey="hba1c" stroke="var(--accent-color)" strokeWidth={3} dot={{ strokeWidth: 2, r: 4 }} />
                                </>
                            ) : (
                                <>
                                    <Line type="monotone" name="TSH" dataKey="tsh" stroke="var(--primary-color)" strokeWidth={3} dot={{ r: 4 }} />
                                    <Line type="monotone" name="T3" dataKey="t3" stroke="var(--text-muted)" strokeWidth={2} dot={{ r: 3 }} />
                                    <Line type="monotone" name="T4" dataKey="t4" stroke="var(--accent-color)" strokeWidth={2} dot={{ r: 3 }} />
                                </>
                            )}
                        </LineChart>
                    </ResponsiveContainer>
                </div>
            )}
        </div>
    );
};

export default Logs;
