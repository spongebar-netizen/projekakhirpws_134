import React, { useState } from 'react';
import { ArrowLeft, Key, BarChart2, Shield, Settings, Copy, Check, LogOut, Activity, Terminal } from 'lucide-react';
import { Link, useNavigate } from 'react-router-dom';

const Dashboard = () => {
    const [user, setUser] = useState(null);
    const [apiKey, setApiKey] = useState('Loading...');
    const [copied, setCopied] = useState(false);
    const [activeTab, setActiveTab] = useState('overview');
    const navigate = useNavigate();

    React.useEffect(() => {
        const fetchUser = async () => {
            const token = localStorage.getItem('token');
            if (!token) {
                navigate('/login');
                return;
            }

            try {
                const response = await fetch('/api/auth/me', {
                    headers: { 'Authorization': `Bearer ${token}` }
                });

                if (response.ok) {
                    const data = await response.json();
                    setUser(data);
                    setApiKey(data.api_key || 'No API Key');
                } else {
                    localStorage.removeItem('token');
                    navigate('/login');
                }
            } catch (error) {
                console.error('Failed to fetch user', error);
            }
        };

        fetchUser();
    }, [navigate]);

    const handleCopy = () => {
        if (!apiKey) return;
        navigator.clipboard.writeText(apiKey);
        setCopied(true);
        setTimeout(() => setCopied(false), 2000);
    };

    const handleRegenerate = async () => {
        if (!window.confirm("Are you sure? This will invalidate your old key.")) return;

        try {
            const token = localStorage.getItem('token');
            const response = await fetch('/api/auth/regenerate-key', {
                method: 'POST',
                headers: { 'Authorization': `Bearer ${token}` }
            });

            if (response.ok) {
                const data = await response.json();
                setApiKey(data.api_key);
                alert("New API Key generated!");
            }
        } catch (error) {
            console.error(error);
            alert("Failed to regenerate key");
        }
    };

    const handleLogout = () => {
        localStorage.removeItem('token');
        localStorage.removeItem('user');
        navigate('/login');
    };

    if (!user) return <div style={{ minHeight: '100vh', background: 'var(--bg-primary)', color: 'white', display: 'flex', alignItems: 'center', justifyContent: 'center' }}>Loading Dashboard...</div>;

    return user.role === 'admin' ? (
        <AdminDashboard
            user={user}
            handleLogout={handleLogout}
            activeTab={activeTab}
            setActiveTab={setActiveTab}
            apiKey={apiKey}
            copied={copied}
            handleCopy={handleCopy}
            navigate={navigate}
        />
    ) : (
        <UserDashboard
            user={user}
            handleLogout={handleLogout}
            apiKey={apiKey}
            copied={copied}
            handleCopy={handleCopy}
            handleRegenerate={handleRegenerate}
        />
    );
};

// Sub-component for Admin Dashboard (The original dashboard)
const AdminDashboard = ({ user, handleLogout, activeTab, setActiveTab, apiKey, copied, handleCopy, navigate }) => (
    <div style={{ display: 'flex', minHeight: '100vh', background: 'var(--bg-secondary)' }}>
        {/* Sidebar */}
        <aside style={{ width: '250px', background: 'var(--bg-primary)', borderRight: 'var(--glass-border)', padding: '2rem', display: 'flex', flexDirection: 'column' }}>
            <Link to="/" style={{ display: 'flex', alignItems: 'center', gap: '0.5rem', marginBottom: '3rem', color: 'var(--text-primary)', fontWeight: 'bold' }}>
                <ArrowLeft size={16} /> Back to Home
            </Link>

            <nav style={{ display: 'flex', flexDirection: 'column', gap: '0.5rem', flex: 1 }}>
                <button onClick={() => setActiveTab('overview')} className={`sidebar-link ${activeTab === 'overview' ? 'active' : ''}`} style={sidebarLinkStyle(activeTab === 'overview')}>
                    <BarChart2 size={18} /> Overview
                </button>
                <button onClick={() => setActiveTab('admin_stats')} className={`sidebar-link ${activeTab === 'admin_stats' ? 'active' : ''}`} style={sidebarLinkStyle(activeTab === 'admin_stats')}>
                    <Activity size={18} /> Admin Analyics
                </button>
                <button onClick={() => setActiveTab('security')} className={`sidebar-link ${activeTab === 'security' ? 'active' : ''}`} style={sidebarLinkStyle(activeTab === 'security')}>
                    <Shield size={18} /> Security
                </button>
                <button onClick={() => setActiveTab('settings')} className={`sidebar-link ${activeTab === 'settings' ? 'active' : ''}`} style={sidebarLinkStyle(activeTab === 'settings')}>
                    <Settings size={18} /> Settings
                </button>
            </nav>

            <button onClick={handleLogout} className="sidebar-link" style={{ ...sidebarLinkStyle(false), color: '#ff5f56', marginTop: 'auto' }}>
                <LogOut size={18} /> Logout
            </button>
        </aside>

        {/* Main Content */}
        <main style={{ flex: 1, padding: '3rem' }}>
            <header style={{ display: 'flex', justifyContent: 'space-between', marginBottom: '3rem' }}>
                <div>
                    <h2 style={{ marginBottom: '0.5rem' }}>Developer Dashboard</h2>
                    <p style={{ color: 'var(--text-secondary)' }}>Welcome back, {user.email} <span style={{ fontSize: '0.8rem', background: '#333', padding: '2px 6px', borderRadius: '4px' }}>{user.role}</span></p>
                </div>

                <div style={{ display: 'flex', alignItems: 'center', gap: '1rem' }}>
                    <span style={{ padding: '0.5rem 1rem', background: 'rgba(0,255,157,0.1)', color: 'var(--accent-primary)', borderRadius: '20px', fontSize: '0.9rem' }}>
                        ● System Operational
                    </span>
                    <div style={{ width: 40, height: 40, borderRadius: '50%', background: '#333', display: 'flex', alignItems: 'center', justifyContent: 'center', fontSize: '1.2rem' }}>
                        {user.email.charAt(0).toUpperCase()}
                    </div>
                </div>
            </header>

            {activeTab === 'overview' && (
                <div className="animate-fade-in">
                    <div className="grid-cards" style={{ marginBottom: '3rem', gridTemplateColumns: 'repeat(3, 1fr)' }}>
                        <StatCard title="Total Requests" value="0" change="+0%" icon={<BarChart2 color="var(--accent-primary)" />} />
                        <StatCard title="Avg. Latency" value="0ms" change="-0%" icon={<ZapIcon />} />
                        <StatCard title="Success Rate" value="100%" change="+0%" icon={<Check color="var(--accent-primary)" />} />
                    </div>
                    <div className="glass-panel" style={{ padding: '2rem' }}>
                        <h4 style={{ marginBottom: '1rem' }}>Usage Volume (Last 24h)</h4>
                        <div style={{ display: 'flex', alignItems: 'flex-end', height: '200px', gap: '8px' }}>
                            {[40, 60, 30, 80, 50, 90, 70, 45, 65, 85, 55, 75, 40, 60, 30, 80, 50, 90, 70, 45, 65, 85, 55, 75].map((h, i) => (
                                <div key={i} style={{ flex: 1, background: 'var(--accent-primary)', opacity: 0.3 + (h / 200), borderRadius: '4px 4px 0 0', height: `${h}%`, transition: 'all 0.3s' }}></div>
                            ))}
                        </div>
                    </div>
                </div>
            )}

            {activeTab === 'admin_stats' && <AdminStats token={localStorage.getItem('token')} />}

            {activeTab === 'security' && (
                <div className="animate-fade-in">
                    <div className="glass-panel" style={{ padding: '2rem' }}>
                        <h4>Security Settings</h4>
                        <p style={{ color: 'var(--text-secondary)', fontSize: '0.9rem' }}>Configure IP whitelisting and access controls here.</p>
                    </div>
                </div>
            )}

            {activeTab === 'settings' && (
                <div className="animate-fade-in">
                    <div className="glass-panel" style={{ padding: '2rem' }}>
                        <p>Account Email: <strong>{user.email}</strong></p>
                    </div>
                </div>
            )}
        </main>
    </div>
);

// Sub-component for User Dashboard (Simplified)
const UserDashboard = ({ user, handleLogout, apiKey, copied, handleCopy, handleRegenerate }) => (
    <div className="container" style={{ paddingTop: '4rem' }}>
        <div style={{ maxWidth: '800px', margin: '0 auto' }}>
            <div style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'center', marginBottom: '2rem' }}>
                <Link to="/" style={{ display: 'flex', alignItems: 'center', gap: '0.5rem', color: 'var(--text-secondary)' }}>
                    <ArrowLeft size={16} /> Back to Home
                </Link>
                <button onClick={handleLogout} className="btn btn-secondary" style={{ color: '#ff5f56' }}>
                    <LogOut size={16} /> Logout
                </button>
            </div>

            <div className="glass-panel" style={{ padding: '3rem', textAlign: 'center', marginBottom: '2rem' }}>
                <div style={{ width: 80, height: 80, borderRadius: '50%', background: 'var(--accent-primary)', color: '#000', fontSize: '2rem', fontWeight: 'bold', display: 'flex', alignItems: 'center', justifyContent: 'center', margin: '0 auto 1.5rem' }}>
                    {user.email.charAt(0).toUpperCase()}
                </div>
                <h1 style={{ marginBottom: '0.5rem' }}>Welcome, Member!</h1>
                <p style={{ color: 'var(--text-secondary)' }}>{user.email}</p>
            </div>

            <div className="glass-panel animate-fade-in" style={{ padding: '2rem', marginBottom: '2rem', border: '1px solid var(--accent-primary)' }}>
                <div style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'center', marginBottom: '1rem' }}>
                    <h3 style={{ display: 'flex', alignItems: 'center', gap: '0.5rem' }}>
                        <Key size={20} color="var(--accent-primary)" /> My API Key
                    </h3>
                    <button
                        onClick={handleRegenerate}
                        style={{ background: 'rgba(255,255,255,0.1)', border: 'none', padding: '0.5rem 1rem', borderRadius: '4px', cursor: 'pointer', color: 'var(--text-secondary)', fontSize: '0.8rem' }}
                    >
                        Regenerate Key
                    </button>
                </div>
                <p style={{ color: 'var(--text-secondary)', fontSize: '0.9rem', marginBottom: '1rem' }}>
                    Use this key to access our Manga API services programmatically.
                </p>
                <div style={{ background: 'rgba(0,0,0,0.3)', padding: '1rem', borderRadius: '8px', display: 'flex', justifyContent: 'space-between', alignItems: 'center', fontFamily: 'monospace' }}>
                    <span>{apiKey}</span>
                    <button onClick={handleCopy} style={{ background: 'none', border: 'none', cursor: 'pointer', color: 'var(--text-secondary)' }}>
                        {copied ? <Check size={18} color="var(--accent-primary)" /> : <Copy size={18} />}
                    </button>
                </div>
            </div>

            <div className="grid-cards" style={{ gridTemplateColumns: '1fr 1fr' }}>
                <Link to="/reader" className="glass-panel" style={{ textDecoration: 'none', color: 'inherit', display: 'flex', flexDirection: 'column', alignItems: 'center', padding: '2rem', gap: '1rem', transition: 'transform 0.2s' }}>
                    <div style={{ padding: '1rem', background: 'rgba(255,255,255,0.1)', borderRadius: '50%' }}>
                        <ArrowLeft style={{ transform: 'rotate(180deg)' }} />
                    </div>
                    <h3>Read Manga</h3>
                    <p style={{ color: 'var(--text-secondary)', fontSize: '0.9rem', textAlign: 'center' }}>Browse thousands of titles and start reading now.</p>
                </Link>

                <Link to="/bookmarks" className="glass-panel" style={{ textDecoration: 'none', color: 'inherit', display: 'flex', flexDirection: 'column', alignItems: 'center', padding: '2rem', gap: '1rem', transition: 'transform 0.2s' }}>
                    <div style={{ padding: '1rem', background: 'rgba(255,255,255,0.1)', borderRadius: '50%' }}>
                        <Check />
                    </div>
                    <h3>My Bookmarks</h3>
                    <p style={{ color: 'var(--text-secondary)', fontSize: '0.9rem', textAlign: 'center' }}>Access your saved library and continue reading.</p>
                </Link>

                <Link to="/playground" className="glass-panel" style={{ textDecoration: 'none', color: 'inherit', display: 'flex', flexDirection: 'column', alignItems: 'center', padding: '2rem', gap: '1rem', transition: 'transform 0.2s', gridColumn: '1 / -1' }}>
                    <div style={{ padding: '1rem', background: 'rgba(255,255,255,0.1)', borderRadius: '50%' }}>
                        <Terminal />
                    </div>
                    <h3>API Playground</h3>
                    <p style={{ color: 'var(--text-secondary)', fontSize: '0.9rem', textAlign: 'center' }}>Test your API Key and explore endpoints interactively.</p>
                </Link>
            </div>
        </div>
    </div>
);

const StatCard = ({ title, value, change, icon }) => (
    <div className="glass-panel" style={{ padding: '1.5rem' }}>
        <div style={{ display: 'flex', justifyContent: 'space-between', marginBottom: '1rem' }}>
            <span style={{ color: 'var(--text-secondary)' }}>{title}</span>
            {icon}
        </div>
        <div style={{ fontSize: '2rem', fontWeight: 'bold', marginBottom: '0.5rem' }}>{value}</div>
        <div style={{ fontSize: '0.9rem', color: change.includes('+') ? 'var(--accent-primary)' : '#ff5f56' }}>
            {change} <span style={{ color: 'var(--text-secondary)' }}>vs last month</span>
        </div>
    </div>
);

const sidebarLinkStyle = (isActive) => ({
    display: 'flex',
    alignItems: 'center',
    gap: '1rem',
    padding: '1rem',
    width: '100%',
    textAlign: 'left',
    background: isActive ? 'var(--bg-card)' : 'transparent',
    border: 'none',
    color: isActive ? 'var(--text-primary)' : 'var(--text-secondary)',
    cursor: 'pointer',
    borderRadius: '8px',
    fontSize: '1rem',
    fontWeight: isActive ? 600 : 400
});

const ZapIcon = () => (
    <svg width="24" height="24" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2" strokeLinecap="round" strokeLinejoin="round" style={{ color: '#ffbd2e' }}><polygon points="13 2 3 14 12 14 11 22 21 10 12 10 13 2"></polygon></svg>
)

const AdminStats = ({ token }) => {
    const [stats, setStats] = useState(null);

    React.useEffect(() => {
        fetch('/api/auth/stats', {
            headers: { 'Authorization': `Bearer ${token}` }
        })
            .then(res => res.json())
            .then(data => setStats(data))
            .catch(err => console.error(err));
    }, [token]);

    if (!stats) return <div>Loading Analytics...</div>;

    return (
        <div className="animate-fade-in">
            <h2 style={{ marginBottom: '2rem' }}>System Analytics (Admin Only)</h2>
            <div className="grid-cards" style={{ gridTemplateColumns: 'repeat(2, 1fr)', marginBottom: '2rem' }}>
                <StatCard title="Total Users" value={stats.totalUsers} change="" icon={<Activity />} />
            </div>

            <div className="glass-panel">
                <h3 style={{ marginBottom: '1rem' }}>Top Viewed Manga</h3>
                <table style={{ width: '100%', borderCollapse: 'collapse' }}>
                    <thead>
                        <tr style={{ textAlign: 'left', borderBottom: '1px solid rgba(255,255,255,0.1)' }}>
                            <th style={{ padding: '1rem' }}>Title</th>
                            <th style={{ padding: '1rem' }}>Views</th>
                        </tr>
                    </thead>
                    <tbody>
                        {stats.topManga.map(m => (
                            <tr key={m.mangaId} style={{ borderBottom: '1px solid rgba(255,255,255,0.05)' }}>
                                <td style={{ padding: '1rem' }}>{m.title}</td>
                                <td style={{ padding: '1rem', color: 'var(--accent-primary)' }}>{m.viewCount}</td>
                            </tr>
                        ))}
                    </tbody>
                </table>
            </div>
        </div>
    );
};

export default Dashboard;
