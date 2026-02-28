import { useState, useEffect } from 'react';
import axios from 'axios';
import { useAuth } from '../context/AuthContext';
import { useNavigate } from 'react-router-dom';
import { Pill, Plus, Trash2, Clock } from 'lucide-react';

const Medications = () => {
    const { token } = useAuth();
    const navigate = useNavigate();
    const [medications, setMedications] = useState([]);
    const [loading, setLoading] = useState(true);

    const fetchMedications = async () => {
        try {
            const res = await axios.get(`http://${window.location.hostname}:3000/api/medications`, {
                headers: { Authorization: `Bearer ${token}` }
            });
            setMedications(res.data);
        } catch (error) {
            console.error('Error fetching medications', error);
        } finally {
            setLoading(false);
        }
    };

    useEffect(() => {
        fetchMedications();
    }, [token]);

    const handleDelete = async (id) => {
        try {
            await axios.delete(`http://localhost:3000/api/medications/${id}`, {
                headers: { Authorization: `Bearer ${token}` }
            });
            setMedications(medications.filter(m => m.id !== id));
        } catch (error) {
            console.error('Error deleting medication', error);
        }
    };

    return (
        <div className="animate-fade-in">
            <div className="flex-between" style={{ marginBottom: 'var(--spacing-xl)' }}>
                <div>
                    <h1 className="heading-1" style={{ marginBottom: 'var(--spacing-xs)' }}>Medications</h1>
                    <p style={{ color: 'var(--text-muted)' }}>Manage your prescriptions and daily schedules.</p>
                </div>
                <button className="btn-primary" onClick={() => navigate('/dashboard/medications/add')}>
                    <Plus size={20} /> Add Medication
                </button>
            </div>

            {medications.length === 0 && !loading ? (
                <div className="glass-panel flex-center" style={{ padding: 'var(--spacing-xl)', flexDirection: 'column', gap: 'var(--spacing-md)' }}>
                    <Pill size={48} color="var(--text-muted)" />
                    <p style={{ color: 'var(--text-muted)' }}>No medications tracked yet. Add your first prescription.</p>
                </div>
            ) : (
                <div style={{ display: 'grid', gridTemplateColumns: 'repeat(auto-fill, minmax(300px, 1fr))', gap: 'var(--spacing-md)' }}>
                    {medications.map((med) => (
                        <div key={med.id} className="glass-panel" style={{ display: 'flex', flexDirection: 'column', gap: 'var(--spacing-md)' }}>
                            <div className="flex-between" style={{ borderBottom: '1px solid var(--border-color)', paddingBottom: 'var(--spacing-sm)' }}>
                                <div style={{ display: 'flex', alignItems: 'center', gap: 'var(--spacing-sm)' }}>
                                    <div style={{ padding: '8px', backgroundColor: 'var(--surface-color)', borderRadius: 'var(--border-radius-full)' }}>
                                        <Pill size={20} color="var(--primary-color)" />
                                    </div>
                                    <div>
                                        <h3 style={{ fontWeight: 600, fontSize: '1.1rem' }}>{med.name}</h3>
                                        <p style={{ fontSize: '0.85rem', color: 'var(--text-muted)' }}>{med.dosage}</p>
                                    </div>
                                </div>
                                <button
                                    onClick={() => handleDelete(med.id)}
                                    style={{ background: 'transparent', color: 'var(--text-muted)', padding: 'var(--spacing-xs)' }}
                                    onMouseOver={(e) => e.currentTarget.style.color = 'var(--danger-color)'}
                                    onMouseOut={(e) => e.currentTarget.style.color = 'var(--text-muted)'}
                                >
                                    <Trash2 size={18} />
                                </button>
                            </div>
                            <div style={{ display: 'flex', flexDirection: 'column', gap: 'var(--spacing-sm)', fontSize: '0.9rem' }}>
                                <div style={{ display: 'flex', justifyContent: 'space-between' }}>
                                    <span style={{ color: 'var(--text-muted)' }}>Frequency:</span>
                                    <span style={{ fontWeight: 500 }}>{med.frequency}</span>
                                </div>
                                {med.timeToTake && (
                                    <div style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'center' }}>
                                        <span style={{ color: 'var(--text-muted)' }}>Schedule:</span>
                                        <span style={{ display: 'flex', alignItems: 'center', gap: '4px', backgroundColor: 'var(--surface-color)', padding: '2px 8px', borderRadius: 'var(--border-radius-sm)', fontWeight: 500 }}>
                                            <Clock size={14} color="var(--accent-color)" /> {med.timeToTake}
                                        </span>
                                    </div>
                                )}
                            </div>
                        </div>
                    ))}
                </div>
            )}
        </div>
    );
};

export default Medications;
