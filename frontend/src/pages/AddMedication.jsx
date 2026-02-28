import { useState } from 'react';
import axios from 'axios';
import { useNavigate } from 'react-router-dom';
import { useAuth } from '../context/AuthContext';
import { ArrowLeft } from 'lucide-react';

const AddMedication = () => {
    const { token } = useAuth();
    const navigate = useNavigate();

    const [formData, setFormData] = useState({
        name: '',
        dosage: '',
        frequency: '',
        timeToTake: ''
    });

    const handleSubmit = async (e) => {
        e.preventDefault();
        try {
            await axios.post(`http://${window.location.hostname}:3000/api/medications`, formData, {
                headers: { Authorization: `Bearer ${token}` }
            });
            navigate('/dashboard/medications');
        } catch (error) {
            console.error('Error adding medication', error);
        }
    };

    return (
        <div className="animate-fade-in" style={{ paddingBottom: '80px' }}>
            <div style={{ display: 'flex', alignItems: 'center', gap: 'var(--spacing-md)', marginBottom: 'var(--spacing-xl)' }}>
                <button
                    onClick={() => navigate('/dashboard/medications')}
                    style={{ background: 'transparent', padding: '8px', borderRadius: '50%', display: 'flex' }}
                    className="glass-panel"
                >
                    <ArrowLeft size={20} color="var(--text-main)" />
                </button>
                <h1 className="heading-1" style={{ margin: 0 }}>Add Medication</h1>
            </div>

            <div className="glass-panel">
                <form onSubmit={handleSubmit} style={{ display: 'flex', flexDirection: 'column', gap: 'var(--spacing-md)' }}>
                    <div>
                        <label style={{ display: 'block', marginBottom: 'var(--spacing-xs)', color: 'var(--text-muted)', fontSize: '0.9rem' }}>Medication Name</label>
                        <input
                            type="text" required style={{ width: '100%' }} placeholder="e.g. Metformin, Levothyroxine"
                            value={formData.name} onChange={(e) => setFormData({ ...formData, name: e.target.value })}
                        />
                    </div>

                    <div style={{ display: 'flex', gap: 'var(--spacing-md)' }}>
                        <div style={{ flex: 1 }}>
                            <label style={{ display: 'block', marginBottom: 'var(--spacing-xs)', color: 'var(--text-muted)', fontSize: '0.9rem' }}>Dosage</label>
                            <input
                                type="text" required style={{ width: '100%' }} placeholder="e.g. 500mg, 50mcg"
                                value={formData.dosage} onChange={(e) => setFormData({ ...formData, dosage: e.target.value })}
                            />
                        </div>
                    </div>

                    <div>
                        <label style={{ display: 'block', marginBottom: 'var(--spacing-xs)', color: 'var(--text-muted)', fontSize: '0.9rem' }}>Frequency</label>
                        <select
                            style={{ width: '100%' }}
                            value={formData.frequency} onChange={(e) => setFormData({ ...formData, frequency: e.target.value })}
                        >
                            <option value="">Select frequency...</option>
                            <option value="Once Daily">Once Daily</option>
                            <option value="Twice Daily">Twice Daily</option>
                            <option value="Three times a Day">Three times a Day</option>
                            <option value="As Needed">As Needed</option>
                        </select>
                    </div>

                    <div>
                        <label style={{ display: 'block', marginBottom: 'var(--spacing-xs)', color: 'var(--text-muted)', fontSize: '0.9rem' }}>Time to take (Optional instructions)</label>
                        <input
                            type="text" style={{ width: '100%' }} placeholder="e.g. Morning (empty stomach), After dinner"
                            value={formData.timeToTake} onChange={(e) => setFormData({ ...formData, timeToTake: e.target.value })}
                        />
                    </div>

                    <div style={{ marginTop: 'var(--spacing-lg)' }}>
                        <button type="submit" className="btn-primary" style={{ width: '100%' }} disabled={!formData.name || !formData.dosage || !formData.frequency}>Save Medication</button>
                    </div>
                </form>
            </div>
        </div>
    );
};

export default AddMedication;
