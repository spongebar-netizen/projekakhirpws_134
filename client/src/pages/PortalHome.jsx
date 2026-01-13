import React, { useState } from 'react';
import { Link } from 'react-router-dom';
import { BookOpen, Terminal, Zap, ExternalLink, Activity, Shield, Globe } from 'lucide-react';

const PortalHome = () => {
    const [activeTab, setActiveTab] = useState('curl');

    return (
        <div className="container">
            {/* Header / Nav */}
            <nav style={{ justifyContent: 'space-between', padding: '1.5rem 0' }}>
                <div className="logo" style={{ fontSize: '1.5rem', fontWeight: '800', letterSpacing: '-0.02em', color: 'white' }}>
                    MangaCloud<span style={{ color: 'var(--accent-primary)' }}>API</span>
                </div>
                <div className="nav-links" style={{ gap: '2.5rem' }}>
                    <Link to="/reader" className="nav-link">Demo</Link>
                    <Link to="/bookmarks" className="nav-link">Bookmarks</Link>
                </div>
                <div style={{ display: 'flex', gap: '1rem', alignItems: 'center' }}>
                    <Link to="/login" className="btn" style={{ padding: '0.6rem 1.2rem', fontSize: '0.9rem', background: 'rgba(255,255,255,0.1)', color: 'white' }}>Login</Link>
                    <Link to="/dashboard" className="btn btn-primary" style={{ padding: '0.6rem 1.2rem', fontSize: '0.9rem' }}>Developer Dashboard</Link>
                </div>
            </nav>

            {/* Hero Section */}
            <header className="animate-fade-in" style={{ padding: '6rem 0', textAlign: 'center', maxWidth: '900px', margin: '0 auto' }}>
                <div style={{ display: 'inline-block', padding: '0.5rem 1rem', borderRadius: '30px', background: 'rgba(255,255,255,0.05)', border: '1px solid rgba(255,255,255,0.1)', fontSize: '0.9rem', marginBottom: '2rem', color: 'var(--accent-secondary)' }}>
                    New: Rate Limiting & Enterprise Caching v2.0 &rarr;
                </div>
                <h1 style={{ fontSize: '4.5rem', lineHeight: '1.1', marginBottom: '2rem', background: 'linear-gradient(to right, #fff, #aaa)', WebkitBackgroundClip: 'text', WebkitTextFillColor: 'transparent' }}>
                    The Infrastructure for <br /> <span style={{ color: 'var(--accent-primary)', WebkitTextFillColor: 'var(--accent-primary)' }}>Manga Platforms</span>
                </h1>
                <p style={{ fontSize: '1.3rem', color: 'var(--text-secondary)', lineHeight: '1.6', maxWidth: '700px', margin: '0 auto 3rem' }}>
                    Millions of developers use MangaCloud to build manga readers, analytics tools, and discovery platforms. Rest easy with our 99.99% SLA and global edge caching.
                </p>
                <div style={{ display: 'flex', justifyContent: 'center', gap: '1rem' }}>
                    <Link to="/reader" className="btn btn-primary" style={{ padding: '1rem 2rem', fontSize: '1.1rem' }}>Start Building</Link>
                </div>
            </header>

            {/* Code Example Section */}
            <section style={{ margin: '4rem auto', maxWidth: '1000px' }}>
                <div className="glass-panel" style={{ padding: '0', overflow: 'hidden', border: '1px solid rgba(255,255,255,0.1)' }}>
                    <div style={{ display: 'flex', borderBottom: '1px solid rgba(255,255,255,0.05)', background: 'rgba(0,0,0,0.3)' }}>
                        <button onClick={() => setActiveTab('curl')} style={tabStyle(activeTab === 'curl')}>cURL</button>
                        <button onClick={() => setActiveTab('node')} style={tabStyle(activeTab === 'node')}>Node.js</button>
                        <button onClick={() => setActiveTab('python')} style={tabStyle(activeTab === 'python')}>Python</button>
                    </div>
                    <div style={{ padding: '2rem', background: '#0a0a0a', fontFamily: 'monospace', fontSize: '1rem', lineHeight: '1.6' }}>
                        {activeTab === 'curl' && (
                            <div style={{ color: '#a0a0a0' }}>
                                <span style={{ color: '#ff5f56' }}>curl</span> https://api.mangacloud.com/v1/manga \<br />
                                &nbsp;&nbsp;-u <span style={{ color: '#00ff9d' }}>sk_live_51M...</span>: \<br />
                                &nbsp;&nbsp;-d query=<span style={{ color: '#ecc48d' }}>"Naruto"</span>
                            </div>
                        )}
                        {activeTab === 'node' && (
                            <div style={{ color: '#a0a0a0' }}>
                                <span style={{ color: '#c792ea' }}>const</span> cloud = require(<span style={{ color: '#ecc48d' }}>'mangacloud-node'</span>);<br /><br />
                                <span style={{ color: '#c792ea' }}>const</span> results = <span style={{ color: '#c792ea' }}>await</span> cloud.manga.search({'{'}<br />
                                &nbsp;&nbsp;query: <span style={{ color: '#ecc48d' }}>'Naruto'</span>,<br />
                                &nbsp;&nbsp;limit: <span style={{ color: '#f78c6c' }}>10</span><br />
                                {'}'});
                            </div>
                        )}
                        {activeTab === 'python' && (
                            <div style={{ color: '#a0a0a0' }}>
                                <span style={{ color: '#c792ea' }}>import</span> mangacloud<br /><br />
                                client = mangacloud.Client(<span style={{ color: '#ecc48d' }}>'sk_live_...'</span>)<br />
                                results = client.manga.search(<span style={{ color: '#f78c6c' }}>"Naruto"</span>)
                            </div>
                        )}
                    </div>
                </div>
            </section>

            {/* Features Grid */}
            <section className="grid-cards" style={{ margin: '8rem 0' }}>
                <FeatureCard
                    icon={<Globe color="var(--accent-primary)" />}
                    title="Global Edge Network"
                    desc="Data served from 35+ regions worldwide ensuring <50ms latency for your users."
                />
                <FeatureCard
                    icon={<Shield color="var(--accent-primary)" />}
                    title="Enterprise Security"
                    desc="Bank-grade encryption, SOC2 compliance, and granular API key permissions."
                />
                <FeatureCard
                    icon={<Activity color="var(--accent-primary)" />}
                    title="Real-time Analytics"
                    desc="Monitor request volume, success rates, and latency in your developer dashboard."
                />
            </section>

            {/* Footer */}
            <footer style={{ borderTop: '1px solid rgba(255,255,255,0.1)', padding: '4rem 0', color: 'var(--text-secondary)' }}>
                <div style={{ display: 'grid', gridTemplateColumns: '2fr 1fr 1fr 1fr', gap: '2rem' }}>
                    <div>
                        <div style={{ fontSize: '1.2rem', fontWeight: 'bold', color: 'white', marginBottom: '1rem' }}>MangaCloud</div>
                        <p>© 2026 MangaCloud Inc.</p>
                    </div>
                    <div>
                        <h5 style={{ color: 'white', marginBottom: '1rem' }}>Platform</h5>
                        <div style={{ display: 'flex', flexDirection: 'column', gap: '0.5rem' }}>
                            <Link to="/dashboard">System Status</Link>
                            <a href="https://github.com/topics/manga-api" target="_blank">Libraries</a>
                        </div>
                    </div>
                    <div>
                        <h5 style={{ color: 'white', marginBottom: '1rem' }}>Company</h5>
                        <div style={{ display: 'flex', flexDirection: 'column', gap: '0.5rem' }}>
                            <a href="https://github.com/jikan-me/jikan-rest" target="_blank">Upstream API</a>
                            <a href="mailto:support@mangacloud.com">Contact</a>
                        </div>
                    </div>
                </div>
            </footer>
        </div>
    );
};

const FeatureCard = ({ icon, title, desc }) => (
    <div style={{ padding: '2rem' }}>
        <div style={{ marginBottom: '1.5rem' }}>{icon}</div>
        <h3 style={{ fontSize: '1.4rem', marginBottom: '1rem' }}>{title}</h3>
        <p style={{ color: 'var(--text-secondary)', lineHeight: '1.6' }}>{desc}</p>
    </div>
);

const tabStyle = (isActive) => ({
    padding: '1rem 2rem',
    background: isActive ? '#0a0a0a' : 'transparent',
    border: 'none',
    borderTop: isActive ? '2px solid var(--accent-primary)' : '2px solid transparent',
    color: isActive ? 'white' : 'var(--text-secondary)',
    cursor: 'pointer',
    fontWeight: '600'
});

export default PortalHome;

