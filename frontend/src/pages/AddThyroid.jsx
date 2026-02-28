import { useState } from 'react';
import axios from 'axios';
import { useNavigate } from 'react-router-dom';
import { useAuth } from '../context/AuthContext';
import { ArrowLeft } from 'lucide-react';

const AddThyroid = () => {
    const { token } = useAuth();
    const navigate = useNavigate();

    const getCurrentDateTimeLocal = () => {
        const now = new Date();
        now.setMinutes(now.getMinutes() - now.getTimezoneOffset());
        return now.toISOString().slice(0, 16);
    };

    const [formData, setFormData] = useState({
        tsh: '',
        t3: '',
        t4: '',
        recordedAt: getCurrentDateTimeLocal()
    });

    const handleSubmit = async (e) => {
        e.preventDefault();
        try {
            await axios.post(`http://${window.location.hostname}:3000/api/thyroid`, formData, {
                headers: { Authorization: `Bearer ${token}` }
            });
            navigate('/dashboard/logs');
        } catch (error) {
            console.error('Error saving thyroid log', error);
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
                <h1 className="heading-1" style={{ margin: 0 }}>Add Thyroid Labs</h1>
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
                        <label style={{ display: 'block', marginBottom: 'var(--spacing-xs)', color: 'var(--text-muted)', fontSize: '0.9rem' }}>TSH (mIU/L)</label>
                        <input
                            type="number" step="0.01" style={{ width: '100%' }} placeholder="e.g. 2.5"
                            value={formData.tsh} onChange={(e) => setFormData({ ...formData, tsh: e.target.value })}
                        />
                    </div>

                    <div style={{ display: 'flex', gap: 'var(--spacing-md)' }}>
                        <div style={{ flex: 1 }}>
                            <label style={{ display: 'block', marginBottom: 'var(--spacing-xs)', color: 'var(--text-muted)', fontSize: '0.9rem' }}>T3</label>
                            <input
                                type="number" step="0.01" style={{ width: '100%' }} placeholder="e.g. 1.2"
                                value={formData.t3} onChange={(e) => setFormData({ ...formData, t3: e.target.value })}
                            />
                        </div>
                        <div style={{ flex: 1 }}>
                            <label style={{ display: 'block', marginBottom: 'var(--spacing-xs)', color: 'var(--text-muted)', fontSize: '0.9rem' }}>T4</label>
                            <input
                                type="number" step="0.01" style={{ width: '100%' }} placeholder="e.g. 8.5"
                                value={formData.t4} onChange={(e) => setFormData({ ...formData, t4: e.target.value })}
                            />
                        </div>
                    </div>

                    <div style={{ marginTop: 'var(--spacing-lg)' }}>
                        <button type="submit" className="btn-primary" style={{ width: '100%' }}>Save Labs</button>
                    </div>
                </form>
            </div>
        </div>
    );
};

export default AddThyroid;
