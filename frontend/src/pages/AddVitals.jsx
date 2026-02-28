import { useState } from 'react';
import axios from 'axios';
import { useNavigate } from 'react-router-dom';
import { useAuth } from '../context/AuthContext';
import { ArrowLeft } from 'lucide-react';

const AddVitals = () => {
    const { token } = useAuth();
    const navigate = useNavigate();

    const getCurrentDateTimeLocal = () => {
        const now = new Date();
        now.setMinutes(now.getMinutes() - now.getTimezoneOffset());
        return now.toISOString().slice(0, 16);
    };

    const [formData, setFormData] = useState({
        weight: '',
        bloodPressureSys: '',
        bloodPressureDia: '',
        heartRate: '',
        recordedAt: getCurrentDateTimeLocal()
    });

    const handleSubmit = async (e) => {
        e.preventDefault();
        try {
            await axios.post(`http://${window.location.hostname}:3000/api/vitals`, formData, {
                headers: { Authorization: `Bearer ${token}` }
            });
            navigate('/dashboard/vitals');
        } catch (error) {
            console.error('Error saving vitals', error);
        }
    };

    return (
        <div className="animate-fade-in" style={{ paddingBottom: '80px' }}>
            <div style={{ display: 'flex', alignItems: 'center', gap: 'var(--spacing-md)', marginBottom: 'var(--spacing-xl)' }}>
                <button
                    onClick={() => navigate('/dashboard/vitals')}
                    style={{ background: 'transparent', padding: '8px', borderRadius: '50%', display: 'flex' }}
                    className="glass-panel"
                >
                    <ArrowLeft size={20} color="var(--text-main)" />
                </button>
                <h1 className="heading-1" style={{ margin: 0 }}>Add Vitals Reading</h1>
            </div>

            <div className="glass-panel">
                <form onSubmit={handleSubmit} style={{ display: 'flex', flexDirection: 'column', gap: 'var(--spacing-md)' }}>
                    <div style={{ display: 'flex', flexDirection: 'column', gap: 'var(--spacing-md)' }}>
                        <div>
                            <label style={{ display: 'block', marginBottom: 'var(--spacing-xs)', color: 'var(--text-muted)', fontSize: '0.9rem' }}>Date & Time</label>
                            <input
                                type="datetime-local" required style={{ width: '100%' }}
                                value={formData.recordedAt} onChange={(e) => setFormData({ ...formData, recordedAt: e.target.value })}
                            />
                        </div>
                        <div>
                            <label style={{ display: 'block', marginBottom: 'var(--spacing-xs)', color: 'var(--text-muted)', fontSize: '0.9rem' }}>Weight (kg)</label>
                            <input
                                type="number" step="0.1" style={{ width: '100%' }} placeholder="e.g. 70.5"
                                value={formData.weight} onChange={(e) => setFormData({ ...formData, weight: e.target.value })}
                            />
                        </div>
                    </div>

                    <div style={{ display: 'flex', gap: 'var(--spacing-md)' }}>
                        <div style={{ flex: 1 }}>
                            <label style={{ display: 'block', marginBottom: 'var(--spacing-xs)', color: 'var(--text-muted)', fontSize: '0.9rem' }}>BP Systolic</label>
                            <input
                                type="number" style={{ width: '100%' }} placeholder="e.g. 120"
                                value={formData.bloodPressureSys} onChange={(e) => setFormData({ ...formData, bloodPressureSys: e.target.value })}
                            />
                        </div>
                        <div style={{ flex: 1 }}>
                            <label style={{ display: 'block', marginBottom: 'var(--spacing-xs)', color: 'var(--text-muted)', fontSize: '0.9rem' }}>BP Diastolic</label>
                            <input
                                type="number" style={{ width: '100%' }} placeholder="e.g. 80"
                                value={formData.bloodPressureDia} onChange={(e) => setFormData({ ...formData, bloodPressureDia: e.target.value })}
                            />
                        </div>
                    </div>

                    <div>
                        <label style={{ display: 'block', marginBottom: 'var(--spacing-xs)', color: 'var(--text-muted)', fontSize: '0.9rem' }}>Heart Rate (bpm)</label>
                        <input
                            type="number" style={{ width: '100%' }} placeholder="e.g. 72"
                            value={formData.heartRate} onChange={(e) => setFormData({ ...formData, heartRate: e.target.value })}
                        />
                    </div>

                    <div style={{ marginTop: 'var(--spacing-lg)' }}>
                        <button type="submit" className="btn-primary" style={{ width: '100%' }}>Save Reading</button>
                    </div>
                </form>
            </div>
        </div>
    );
};

export default AddVitals;
