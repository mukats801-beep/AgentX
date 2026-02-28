import { useState } from 'react';
import { useAuth } from '../context/AuthContext';
import { useNavigate, Outlet, Link, useLocation } from 'react-router-dom';
import { LayoutDashboard, Activity, Thermometer, Pill, Target, LogOut, Menu, X } from 'lucide-react';

const DashboardLayout = () => {
    const { user, logout } = useAuth();
    const navigate = useNavigate();
    const location = useLocation();
    const [sidebarOpen, setSidebarOpen] = useState(false);

    const handleLogout = () => {
        logout();
        navigate('/login');
    };

    const navItems = [
        { name: 'Overview', path: '/dashboard', icon: <LayoutDashboard size={20} /> },
        { name: 'Vitals', path: '/dashboard/vitals', icon: <Activity size={20} /> },
        { name: 'Diabetes & Thyroid', path: '/dashboard/logs', icon: <Thermometer size={20} /> },
        { name: 'Medications', path: '/dashboard/medications', icon: <Pill size={20} /> },
        { name: 'Challenges', path: '/dashboard/challenges', icon: <Target size={20} /> },
    ];

    return (
        <div style={{ display: 'flex', minHeight: '100vh', backgroundColor: 'var(--bg-color)' }}>
            {/* Mobile Bottom Navigation */}
            <nav style={{
                position: 'fixed', bottom: 0, left: 0, right: 0,
                backgroundColor: 'var(--glass-bg)', backdropFilter: 'blur(12px)',
                borderTop: '1px solid var(--border-color)',
                display: 'flex', justifyContent: 'space-around', alignItems: 'center',
                padding: 'var(--spacing-sm) 0',
                paddingBottom: 'calc(var(--spacing-sm) + env(safe-area-inset-bottom))',
                zIndex: 50,
                '@media (min-width: 768px)': { display: 'none' }
            }} className="mobile-nav">
                {navItems.map((item) => {
                    const isActive = location.pathname === item.path;
                    return (
                        <Link
                            key={item.path}
                            to={item.path}
                            style={{
                                display: 'flex', flexDirection: 'column', alignItems: 'center', gap: '4px',
                                color: isActive ? 'var(--accent-color)' : 'var(--text-muted)',
                                textDecoration: 'none',
                                flex: 1
                            }}
                        >
                            <div style={{
                                padding: '8px 16px',
                                borderRadius: '20px',
                                backgroundColor: isActive ? 'var(--primary-color)' : 'transparent',
                            }}>
                                {item.icon}
                            </div>
                            <span style={{ fontSize: '0.7rem', fontWeight: isActive ? 600 : 500 }}>
                                {item.name.split(' ')[0]} {/* Shorten name for mobile */}
                            </span>
                        </Link>
                    )
                })}
            </nav>

            {/* Desktop Sidebar */}
            <aside
                className="desktop-sidebar glass-panel"
                style={{
                    position: 'fixed',
                    top: 0, left: 0, bottom: 0,
                    width: '260px',
                    zIndex: 50,
                    borderRadius: 0,
                    transform: sidebarOpen ? 'translateX(0)' : 'translateX(-100%)',
                    transition: 'transform var(--transition-normal)',
                    display: 'flex', flexDirection: 'column',
                    borderRight: '1px solid var(--border-color)',
                    borderTop: 'none', borderBottom: 'none', borderLeft: 'none',
                    '@media (min-width: 768px)': {
                        position: 'static',
                        transform: 'translateX(0)'
                    }
                }}
            >
                <div style={{ padding: 'var(--spacing-lg) var(--spacing-md)', display: 'flex', alignItems: 'center', gap: 'var(--spacing-sm)' }}>
                    <Activity color="var(--primary-color)" />
                    <span style={{ fontWeight: 700, fontSize: '1.2rem' }}>HealthSync</span>
                </div>

                <div style={{ padding: '0 var(--spacing-md)', marginTop: 'var(--spacing-sm)', flex: 1 }}>
                    <p style={{ fontSize: '0.8rem', color: 'var(--text-muted)', textTransform: 'uppercase', letterSpacing: '0.05em', marginBottom: 'var(--spacing-sm)', paddingLeft: 'var(--spacing-sm)' }}>
                        Menu
                    </p>
                    <nav style={{ display: 'flex', flexDirection: 'column', gap: 'var(--spacing-xs)' }}>
                        {navItems.map((item) => {
                            const isActive = location.pathname === item.path;
                            return (
                                <Link
                                    key={item.path}
                                    to={item.path}
                                    onClick={() => setSidebarOpen(false)}
                                    style={{
                                        display: 'flex', alignItems: 'center', gap: 'var(--spacing-md)',
                                        padding: 'var(--spacing-sm) var(--spacing-md)',
                                        borderRadius: 'var(--border-radius-full)',
                                        color: isActive ? 'var(--accent-color)' : 'var(--text-muted)',
                                        backgroundColor: isActive ? 'var(--primary-color)' : 'transparent',
                                        fontWeight: isActive ? 600 : 500,
                                        textDecoration: 'none',
                                        transition: 'all var(--transition-fast)'
                                    }}
                                    onMouseOver={(e) => {
                                        if (!isActive) {
                                            e.currentTarget.style.backgroundColor = 'var(--surface-hover)';
                                            e.currentTarget.style.color = 'var(--text-main)';
                                        }
                                    }}
                                    onMouseOut={(e) => {
                                        if (!isActive) {
                                            e.currentTarget.style.backgroundColor = 'transparent';
                                            e.currentTarget.style.color = 'var(--text-muted)';
                                        }
                                    }}
                                >
                                    {item.icon}
                                    {item.name}
                                </Link>
                            )
                        })}
                    </nav>
                </div>

                <div style={{ padding: 'var(--spacing-md)', borderTop: '1px solid var(--border-color)' }}>
                    <div style={{ display: 'flex', alignItems: 'center', gap: 'var(--spacing-md)', marginBottom: 'var(--spacing-md)' }}>
                        <div style={{ width: '40px', height: '40px', borderRadius: '50%', backgroundColor: 'var(--surface-hover)', display: 'flex', alignItems: 'center', justifyContent: 'center', fontWeight: 'bold' }}>
                            {user?.name ? user.name.charAt(0).toUpperCase() : 'U'}
                        </div>
                        <div style={{ overflow: 'hidden' }}>
                            <p style={{ fontWeight: 600, fontSize: '0.95rem', whiteSpace: 'nowrap', textOverflow: 'ellipsis' }}>{user?.name || 'User'}</p>
                            <p style={{ fontSize: '0.8rem', color: 'var(--text-muted)', whiteSpace: 'nowrap', textOverflow: 'ellipsis' }}>{user?.email || ''}</p>
                        </div>
                    </div>
                    <button
                        onClick={handleLogout}
                        style={{
                            width: '100%', display: 'flex', alignItems: 'center', gap: 'var(--spacing-md)',
                            padding: 'var(--spacing-sm)', borderRadius: 'var(--border-radius-md)',
                            color: 'var(--danger-color)', backgroundColor: 'transparent',
                            transition: 'all var(--transition-fast)'
                        }}
                        onMouseOver={(e) => e.currentTarget.style.backgroundColor = 'rgba(239, 68, 68, 0.1)'}
                        onMouseOut={(e) => e.currentTarget.style.backgroundColor = 'transparent'}
                    >
                        <LogOut size={20} />
                        Sign Out
                    </button>
                </div>
            </aside>

            {/* Main Content */}
            <main style={{ flex: 1, display: 'flex', flexDirection: 'column', height: '100vh', overflow: 'hidden' }}>
                <header style={{
                    display: 'flex', alignItems: 'center', justifyContent: 'center',
                    padding: 'var(--spacing-md)', borderBottom: '1px solid var(--border-color)',
                    backgroundColor: 'var(--glass-bg)', backdropFilter: 'blur(12px)',
                }} className="mobile-header">
                    <div className="flex-center" style={{ gap: 'var(--spacing-sm)' }}>
                        <Activity color="var(--primary-color)" />
                        <span style={{ fontWeight: 700, fontSize: '1.2rem' }}>HealthSync</span>
                    </div>
                </header>

                <div style={{ flex: 1, overflowY: 'auto', padding: 'var(--spacing-lg)' }}>
                    <Outlet />
                </div>
            </main>

            <style>{`
        /* Hide Desktop Sidebar on Mobile */
        @media (max-width: 767px) {
            .desktop-sidebar { display: none !important; }
            main { padding-bottom: 70px; /* Space for bottom nav */ }
        }
        /* Hide Mobile Elements on Desktop */
        @media (min-width: 768px) {
            .mobile-nav { display: none !important; }
            .mobile-header { display: none !important; }
            .desktop-sidebar { position: static !important; transform: translateX(0) !important; width: 260px; }
        }
      `}</style>
        </div>
    );
};

export default DashboardLayout;
