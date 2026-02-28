import { useState } from 'react';
import axios from 'axios';
import { useNavigate } from 'react-router-dom';
import { useAuth } from '../context/AuthContext';
import { ArrowLeft } from 'lucide-react';

const AddDiabetes = () => {
    const { token } = useAuth();
    const navigate = useNavigate();

    const getCurrentDateTimeLocal = () => {
        const now = new Date();
        now.setMinutes(now.getMinutes() - now.getTimezoneOffset());
        return now.toISOString().slice(0, 16);
    };

    const [formData, setFormData] = useState({
        readingType: 'Fasting',
        bloodSugar: '',
        hba1c: '',
        recordedAt: getCurrentDateTimeLocal()
    });

    const handleSubmit = async (e) => {
        e.preventDefault();
        try {
            await axios.post(`http://${window.location.hostname}:3000/api/diabetes`, formData, {
                headers: { Authorization: `Bearer ${token}` }
            });
            navigate('/dashboard/logs');
        } catch (error) {
            console.error('Error saving diabetes log', error);
        }
    };

    return (
        <div className="animate-fade-in" style={{ paddingBottom: '80px' }}>
            <div style={{ display: 'flex', alignItems: 'center', gap: 'var(--spacing-md)', marginBottom: 'var(--spacing-xl)' }}>
                <button
                    onClick={() => navigate('/dashboard/logs')}
                    style={{ background: 'transparent', padding: '8px', borderRadius: '50%', display: 'flex' }}
                    className="glass-panel"
                >
                    <ArrowLeft size={20} color="var(--text-main)" />
                </button>
                <h1 className="heading-1" style={{ margin: 0 }}>Add Diabetes Reading</h1>
            </div>

            <div className="glass-panel">
                <form onSubmit={handleSubmit} style={{ display: 'flex', flexDirection: 'column', gap: 'var(--spacing-md)' }}>
                    <div style={{ paddingBottom: 'var(--spacing-sm)', borderBottom: '1px solid var(--border-color)' }}>
                        <label style={{ display: 'block', marginBottom: 'var(--spacing-xs)', color: 'var(--text-muted)', fontSize: '0.9rem' }}>Date & Time of Reading</label>
                        <input
                            type="datetime-local" required style={{ width: '100%' }}
                            value={formData.recordedAt}
                            onChange={(e) => setFormData({ ...formData, recordedAt: e.target.value })}
                        />
                    </div>

                    <div>
                        <label style={{ display: 'block', marginBottom: 'var(--spacing-xs)', color: 'var(--text-muted)', fontSize: '0.9rem' }}>Reading Type</label>
                        <select
                            style={{ width: '100%' }}
                            value={formData.readingType} onChange={(e) => setFormData({ ...formData, readingType: e.target.value })}
                        >
                            <option value="Fasting">Fasting</option>
                            <option value="Post-meal">Post-meal</option>
                            <option value="Random">Random</option>
                        </select>
                    </div>

                    <div style={{ display: 'flex', gap: 'var(--spacing-md)' }}>
                        <div style={{ flex: 1 }}>
                            <label style={{ display: 'block', marginBottom: 'var(--spacing-xs)', color: 'var(--text-muted)', fontSize: '0.9rem' }}>Blood Sugar (mg/dL)</label>
                            <input
                                type="number" step="0.1" style={{ width: '100%' }} placeholder="e.g. 110"
                                value={formData.bloodSugar} onChange={(e) => setFormData({ ...formData, bloodSugar: e.target.value })}
                            />
                        </div>
                        <div style={{ flex: 1 }}>
                            <label style={{ display: 'block', marginBottom: 'var(--spacing-xs)', color: 'var(--text-muted)', fontSize: '0.9rem' }}>HbA1c (%)</label>
                            <input
                                type="number" step="0.1" style={{ width: '100%' }} placeholder="e.g. 5.6"
                                value={formData.hba1c} onChange={(e) => setFormData({ ...formData, hba1c: e.target.value })}
                            />
                        </div>
                    </div>

                    <div style={{ marginTop: 'var(--spacing-lg)' }}>
                        <button type="submit" className="btn-primary" style={{ width: '100%' }}>Save Reading</button>
                    </div>
                </form>
            </div>
        </div>
    );
};

export default AddDiabetes;
