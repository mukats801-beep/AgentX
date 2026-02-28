import { useState, useEffect } from 'react';
import axios from 'axios';
import { useAuth } from '../context/AuthContext';
import { Activity, Plus } from 'lucide-react';
import { useNavigate } from 'react-router-dom';
import {
    LineChart, Line, XAxis, YAxis, CartesianGrid, Tooltip, ResponsiveContainer
} from 'recharts';

const Vitals = () => {
    const { token } = useAuth();
    const navigate = useNavigate();
    const [vitals, setVitals] = useState([]);
    const [loading, setLoading] = useState(true);

    const fetchVitals = async () => {
        try {
            const res = await axios.get(`http://${window.location.hostname}:3000/api/vitals`, {
                headers: { Authorization: `Bearer ${token}` }
            });
            setVitals(res.data);
        } catch (error) {
            console.error('Error fetching vitals', error);
        } finally {
            setLoading(false);
        }
    };

    useEffect(() => {
        fetchVitals();
    }, [token]);

    // Prepare chart data (reverse for chronological order)
    const chartData = [...vitals].reverse().map(v => ({
        date: new Date(v.recordedAt).toLocaleDateString(undefined, { month: 'short', day: 'numeric' }),
        weight: v.weight,
        systolic: v.bloodPressureSys,
        diastolic: v.bloodPressureDia,
        heartRate: v.heartRate
    }));

    return (
        <div className="animate-fade-in">
            <div className="flex-between" style={{ marginBottom: 'var(--spacing-xl)' }}>
                <div>
                    <h1 className="heading-1" style={{ marginBottom: 'var(--spacing-xs)' }}>Vitals Tracking</h1>
                    <p style={{ color: 'var(--text-muted)' }}>Monitor your weight, blood pressure, and heart rate over time.</p>
                </div>
                <button className="btn-primary" onClick={() => navigate('/dashboard/vitals/add')}>
                    <Plus size={20} /> Add Reading
                </button>
            </div>

            {vitals.length === 0 && !loading ? (
                <div className="glass-panel flex-center" style={{ padding: 'var(--spacing-xl)', flexDirection: 'column', gap: 'var(--spacing-md)' }}>
                    <Activity size={48} color="var(--text-muted)" />
                    <p style={{ color: 'var(--text-muted)' }}>No vitals recorded yet. Add your first reading!</p>
                </div>
            ) : (
                <>
                    <div className="glass-panel" style={{ marginBottom: 'var(--spacing-xl)', height: '350px' }}>
                        <h3 className="heading-2" style={{ fontSize: '1.2rem', marginBottom: 'var(--spacing-lg)' }}>Weight Trend (kg)</h3>
                        <ResponsiveContainer width="100%" height="85%">
                            <LineChart data={chartData}>
                                <CartesianGrid strokeDasharray="3 3" stroke="var(--border-color)" vertical={false} />
                                <XAxis dataKey="date" stroke="var(--text-muted)" tickLine={false} axisLine={false} dy={10} />
                                <YAxis dataKey="weight" stroke="var(--text-muted)" domain={['dataMin - 2', 'auto']} tickLine={false} axisLine={false} dx={-10} />
                                <Tooltip
                                    contentStyle={{ backgroundColor: 'var(--surface-dark)', borderColor: 'var(--surface-dark)', borderRadius: 'var(--border-radius-md)', color: '#fff' }}
                                    itemStyle={{ color: '#fff' }}
                                />
                                <Line type="monotone" dataKey="weight" stroke="var(--primary-color)" strokeWidth={3} dot={{ r: 4, fill: 'var(--surface-color)' }} activeDot={{ r: 6 }} />
                            </LineChart>
                        </ResponsiveContainer>
                    </div>

                    <div className="glass-panel" style={{ height: '350px' }}>
                        <h3 className="heading-2" style={{ fontSize: '1.2rem', marginBottom: 'var(--spacing-lg)' }}>Blood Pressure (mmHg)</h3>
                        <ResponsiveContainer width="100%" height="85%">
                            <LineChart data={chartData}>
                                <CartesianGrid strokeDasharray="3 3" stroke="var(--border-color)" vertical={false} />
                                <XAxis dataKey="date" stroke="var(--text-muted)" tickLine={false} axisLine={false} dy={10} />
                                <YAxis stroke="var(--text-muted)" domain={['dataMin - 10', 'auto']} tickLine={false} axisLine={false} dx={-10} />
                                <Tooltip
                                    contentStyle={{ backgroundColor: 'var(--surface-dark)', borderColor: 'var(--surface-dark)', borderRadius: 'var(--border-radius-md)', color: '#fff' }}
                                    itemStyle={{ color: '#fff' }}
                                />
                                <Line type="monotone" name="Systolic" dataKey="systolic" stroke="var(--accent-color)" strokeWidth={3} dot={{ r: 4 }} />
                                <Line type="monotone" name="Diastolic" dataKey="diastolic" stroke="var(--primary-color)" strokeWidth={3} dot={{ r: 4 }} />
                            </LineChart>
                        </ResponsiveContainer>
                    </div>
                </>
            )}
        </div>
    );
};

export default Vitals;
