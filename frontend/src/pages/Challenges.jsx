import { useState, useEffect } from 'react';
import axios from 'axios';
import { useAuth } from '../context/AuthContext';
import { Trophy, CheckCircle, Target, Play, Plus, Edit2, Trash2, X } from 'lucide-react';

const Challenges = () => {
    const { token, user } = useAuth();
    const [allChallenges, setAllChallenges] = useState([]);
    const [userChallenges, setUserChallenges] = useState([]);
    const [loading, setLoading] = useState(true);

    // Custom Challenge Form State
    const [showForm, setShowForm] = useState(false);
    const [editingId, setEditingId] = useState(null);
    const [form, setForm] = useState({ title: '', description: '', targetDays: 30 });


    const fetchData = async () => {
        try {
            const config = { headers: { Authorization: `Bearer ${token}` } };
            const [allRes, userRes] = await Promise.all([
                axios.get(`http://${window.location.hostname}:3000/api/challenges/all`, config),
                axios.get(`http://${window.location.hostname}:3000/api/challenges/user`, config)
            ]);
            setAllChallenges(allRes.data);
            setUserChallenges(userRes.data);
        } catch (error) {
            console.error('Error fetching challenges', error);
        } finally {
            setLoading(false);
        }
    };

    useEffect(() => {
        fetchData();
    }, [token]);

    const handleStartChallenge = async (challengeId) => {
        try {
            await axios.post(
                `http://${window.location.hostname}:3000/api/challenges/start`,
                { challengeId },
                { headers: { Authorization: `Bearer ${token}` } }
            );
            fetchData(); // Refresh to see the new active challenge
        } catch (error) {
            alert(error.response?.data?.error || 'Failed to start challenge');
        }
    };

    const handleIncrementProgress = async (userChallengeId) => {
        try {
            await axios.put(
                `http://${window.location.hostname}:3000/api/challenges/progress/${userChallengeId}`,
                {},
                { headers: { Authorization: `Bearer ${token}` } }
            );
            fetchData(); // Refresh progress
        } catch (error) {
            alert(error.response?.data?.error || 'Failed to update progress');
        }
    };

    // --- Custom Challenge Actions ---
    const handleSaveChallenge = async (e) => {
        e.preventDefault();
        try {
            const config = { headers: { Authorization: `Bearer ${token}` } };
            if (editingId) {
                await axios.put(`http://${window.location.hostname}:3000/api/challenges/${editingId}`, form, config);
            } else {
                await axios.post(`http://${window.location.hostname}:3000/api/challenges`, form, config);
            }
            setShowForm(false);
            setEditingId(null);
            setForm({ title: '', description: '', targetDays: 30 });
            fetchData();
        } catch (error) {
            alert(error.response?.data?.error || 'Failed to save challenge');
        }
    };

    const handleEdit = (challenge) => {
        setForm({ title: challenge.title, description: challenge.description, targetDays: challenge.targetDays });
        setEditingId(challenge.id);
        setShowForm(true);
    };

    const handleDelete = async (id) => {
        if (!window.confirm("Are you sure you want to delete this challenge? Active progress will be lost.")) return;
        try {
            await axios.delete(`http://${window.location.hostname}:3000/api/challenges/${id}`, {
                headers: { Authorization: `Bearer ${token}` }
            });
            fetchData();
        } catch (error) {
            alert(error.response?.data?.error || 'Failed to delete challenge');
        }
    };

    // Helper to check if a user is currently doing a challenge
    const getActiveUserChallenge = (challengeId) => {
        return userChallenges.find(uc => uc.challengeId === challengeId && uc.status === 'Active');
    };

    return (
        <div className="animate-fade-in" style={{ paddingBottom: '80px' }}>
            <div style={{ marginBottom: 'var(--spacing-xl)' }}>
                <h1 className="heading-1" style={{ marginBottom: 'var(--spacing-xs)' }}>Fitness Challenges</h1>
                <p style={{ color: 'var(--text-muted)' }}>Push your limits and build healthy habits.</p>
            </div>

            {loading ? (
                <p>Loading challenges...</p>
            ) : (
                <div style={{ display: 'flex', flexDirection: 'column', gap: 'var(--spacing-lg)' }}>

                    {/* Active Challenges Section */}
                    {userChallenges.filter(uc => uc.status === 'Active').length > 0 && (
                        <div>
                            <h2 className="heading-2" style={{ fontSize: '1.2rem', marginBottom: 'var(--spacing-md)' }}>Your Active Challenges</h2>
                            <div style={{ display: 'grid', gridTemplateColumns: 'repeat(auto-fill, minmax(300px, 1fr))', gap: 'var(--spacing-md)' }}>
                                {userChallenges.filter(uc => uc.status === 'Active').map(uc => (
                                    <div key={uc.id} className="dark-panel" style={{ display: 'flex', flexDirection: 'column', gap: 'var(--spacing-md)' }}>
                                        <div className="flex-between">
                                            <div style={{ display: 'flex', alignItems: 'center', gap: 'var(--spacing-sm)' }}>
                                                <Target size={24} color="var(--primary-color)" />
                                                <h3 style={{ fontWeight: 600 }}>{uc.challenge.title}</h3>
                                            </div>
                                        </div>
                                        <p style={{ fontSize: '0.9rem', color: '#a1a1aa' }}>{uc.challenge.description}</p>

                                        {/* Progress Bar Container */}
                                        <div style={{ marginTop: 'var(--spacing-sm)' }}>
                                            <div style={{ display: 'flex', justifyContent: 'space-between', marginBottom: 'var(--spacing-xs)', fontSize: '0.8rem', color: '#a1a1aa' }}>
                                                <span>Progress</span>
                                                <span>{uc.progressDays} / {uc.challenge.targetDays} Days</span>
                                            </div>
                                            <div style={{ width: '100%', height: '8px', backgroundColor: 'rgba(255,255,255,0.1)', borderRadius: 'var(--border-radius-full)', overflow: 'hidden' }}>
                                                <div style={{
                                                    height: '100%',
                                                    backgroundColor: 'var(--primary-color)',
                                                    width: `${(uc.progressDays / uc.challenge.targetDays) * 100}%`,
                                                    transition: 'width 0.5s ease-in-out'
                                                }}></div>
                                            </div>
                                        </div>

                                        {(() => {
                                            const today = new Date();
                                            today.setHours(0, 0, 0, 0);
                                            let completedToday = false;

                                            if (uc.lastProgressDate) {
                                                const lastDate = new Date(uc.lastProgressDate);
                                                lastDate.setHours(0, 0, 0, 0);
                                                if (lastDate.getTime() === today.getTime()) {
                                                    completedToday = true;
                                                }
                                            }

                                            return (
                                                <button
                                                    onClick={() => !completedToday && handleIncrementProgress(uc.id)}
                                                    disabled={completedToday}
                                                    style={{
                                                        marginTop: 'var(--spacing-sm)', width: '100%', padding: 'var(--spacing-sm)',
                                                        borderRadius: 'var(--border-radius-full)',
                                                        backgroundColor: completedToday ? 'rgba(255,255,255,0.1)' : 'var(--primary-color)',
                                                        color: completedToday ? 'var(--text-muted)' : 'var(--accent-color)',
                                                        fontWeight: 600, border: 'none', cursor: completedToday ? 'not-allowed' : 'pointer',
                                                        display: 'flex', justifyContent: 'center', alignItems: 'center', gap: '8px',
                                                        transition: 'all 0.2s'
                                                    }}
                                                >
                                                    <CheckCircle size={18} color={completedToday ? 'var(--success-color)' : 'currentColor'} />
                                                    {completedToday ? 'Completed Today' : 'Mark Today Complete'}
                                                </button>
                                            );
                                        })()}
                                    </div>
                                ))}
                            </div>
                        </div>
                    )}

                    {/* All Available Challenges Section */}
                    <div>
                        <div className="flex-between" style={{ marginBottom: 'var(--spacing-md)' }}>
                            <h2 className="heading-2" style={{ fontSize: '1.2rem' }}>Discover Challenges</h2>
                            <button
                                onClick={() => {
                                    setEditingId(null);
                                    setForm({ title: '', description: '', targetDays: 30 });
                                    setShowForm(true);
                                }}
                                style={{
                                    background: 'var(--primary-color)', color: 'var(--accent-color)', fontWeight: 600,
                                    padding: '8px 16px', borderRadius: 'var(--border-radius-full)', border: 'none',
                                    display: 'flex', alignItems: 'center', gap: '8px', cursor: 'pointer'
                                }}
                            >
                                <Plus size={18} /> Create Custom
                            </button>
                        </div>

                        {showForm && (
                            <div className="glass-panel" style={{ marginBottom: 'var(--spacing-lg)', border: '2px solid var(--primary-color)' }}>
                                <div className="flex-between" style={{ marginBottom: 'var(--spacing-md)' }}>
                                    <h3 style={{ fontSize: '1.1rem', fontWeight: 600 }}>{editingId ? 'Edit Challenge' : 'New Custom Challenge'}</h3>
                                    <button onClick={() => setShowForm(false)} style={{ background: 'none', border: 'none', cursor: 'pointer', color: 'var(--text-muted)' }}>
                                        <X size={20} />
                                    </button>
                                </div>
                                <form onSubmit={handleSaveChallenge} style={{ display: 'flex', flexDirection: 'column', gap: 'var(--spacing-sm)' }}>
                                    <input
                                        type="text"
                                        placeholder="Challenge Title"
                                        value={form.title}
                                        onChange={(e) => setForm({ ...form, title: e.target.value })}
                                        required
                                        className="form-input"
                                    />
                                    <textarea
                                        placeholder="Description"
                                        value={form.description}
                                        onChange={(e) => setForm({ ...form, description: e.target.value })}
                                        required
                                        className="form-input"
                                        style={{ resize: 'none', height: '80px' }}
                                    ></textarea>
                                    <div style={{ display: 'flex', flexDirection: 'column', gap: '4px' }}>
                                        <label style={{ fontSize: '0.9rem', color: 'var(--text-muted)' }}>Target Days ({form.targetDays})</label>
                                        <input
                                            type="range"
                                            min="3" max="365"
                                            value={form.targetDays}
                                            onChange={(e) => setForm({ ...form, targetDays: e.target.value })}
                                            style={{ accentColor: 'var(--primary-color)' }}
                                        />
                                    </div>
                                    <button
                                        type="submit"
                                        style={{
                                            marginTop: 'var(--spacing-sm)', width: '100%', padding: 'var(--spacing-sm)',
                                            borderRadius: 'var(--border-radius-full)', backgroundColor: 'var(--primary-color)',
                                            color: 'var(--accent-color)', fontWeight: 600, border: 'none', cursor: 'pointer'
                                        }}
                                    >
                                        {editingId ? 'Save Changes' : 'Create Challenge'}
                                    </button>
                                </form>
                            </div>
                        )}

                        <div style={{ display: 'grid', gridTemplateColumns: 'repeat(auto-fill, minmax(300px, 1fr))', gap: 'var(--spacing-md)' }}>
                            {allChallenges.map(challenge => {
                                const isActive = getActiveUserChallenge(challenge.id);
                                const isCompleted = userChallenges.some(uc => uc.challengeId === challenge.id && uc.status === 'Completed');
                                const isOwner = challenge.userId === user?.id;

                                return (
                                    <div key={challenge.id} className="glass-panel" style={{ display: 'flex', flexDirection: 'column', gap: 'var(--spacing-md)', position: 'relative' }}>
                                        {isOwner && (
                                            <div style={{ position: 'absolute', top: '16px', right: '16px', display: 'flex', gap: '8px' }}>
                                                <button onClick={() => handleEdit(challenge)} style={{ background: 'none', border: 'none', cursor: 'pointer', color: 'var(--text-muted)' }} title="Edit Custom Challenge">
                                                    <Edit2 size={16} />
                                                </button>
                                                <button onClick={() => handleDelete(challenge.id)} style={{ background: 'none', border: 'none', cursor: 'pointer', color: '#ef4444' }} title="Delete Custom Challenge">
                                                    <Trash2 size={16} />
                                                </button>
                                            </div>
                                        )}

                                        <div className="flex-between">
                                            <div style={{ display: 'flex', alignItems: 'center', gap: 'var(--spacing-sm)' }}>
                                                <div style={{ padding: '8px', backgroundColor: isCompleted ? 'rgba(16, 185, 129, 0.1)' : 'var(--surface-hover)', borderRadius: 'var(--border-radius-full)' }}>
                                                    <Trophy size={20} color={isCompleted ? "var(--success-color)" : "var(--primary-color)"} />
                                                </div>
                                                <h3 style={{ fontWeight: 600, maxWidth: isOwner ? '70%' : '100%' }}>{challenge.title}</h3>
                                            </div>
                                            {isCompleted && <span style={{ fontSize: '0.8rem', color: 'var(--success-color)', fontWeight: 600, backgroundColor: 'rgba(16, 185, 129, 0.1)', padding: '2px 8px', borderRadius: '12px' }}>Completed</span>}
                                        </div>
                                        <p style={{ fontSize: '0.9rem', color: 'var(--text-muted)', flex: 1 }}>{challenge.description}</p>

                                        <div className="flex-between" style={{ marginTop: 'auto', borderTop: '1px solid var(--border-color)', paddingTop: 'var(--spacing-sm)' }}>
                                            <span style={{ fontSize: '0.85rem', fontWeight: 500 }}>Goal: {challenge.targetDays} Days</span>

                                            {!isActive && !isCompleted && (
                                                <button
                                                    onClick={() => handleStartChallenge(challenge.id)}
                                                    style={{
                                                        background: 'transparent', color: 'var(--primary-color)',
                                                        fontWeight: 600, display: 'flex', alignItems: 'center', gap: '4px', border: 'none', cursor: 'pointer'
                                                    }}
                                                >
                                                    Start <Play size={16} fill="currentColor" />
                                                </button>
                                            )}
                                        </div>
                                    </div>
                                )
                            })}
                        </div>
                    </div>

                </div>
            )}
        </div>
    );
};

export default Challenges;
