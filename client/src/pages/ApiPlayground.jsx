import React, { useState, useEffect } from 'react';
import { ArrowLeft, Play, Code, Copy, Check, Terminal } from 'lucide-react';
import { Link } from 'react-router-dom';
import axios from 'axios';

const ApiPlayground = () => {
    const [apiKey, setApiKey] = useState('');
    const [endpoint, setEndpoint] = useState('search');
    const [params, setParams] = useState({ q: 'Naruto', id: '1' });
    const [response, setResponse] = useState(null);
    const [loading, setLoading] = useState(false);
    const [status, setStatus] = useState(null);

    // Load API Key if user is logged in
    useEffect(() => {
        const user = JSON.parse(localStorage.getItem('user'));
        if (user && user.api_key) {
            setApiKey(user.api_key);
        }
    }, []);

    const handleRun = async () => {
        setLoading(true);
        setResponse(null);
        setStatus(null);

        try {
            let url = '';
            if (endpoint === 'search') {
                url = `/api/manga?q=${params.q}`;
            } else if (endpoint === 'details') {
                url = `/api/manga/${params.id}`;
            }

            const res = await axios.get(url, {
                headers: { 'x-api-key': apiKey },
                validateStatus: () => true // Resolve promise even for 4xx/5xx
            });

            console.log(res);

            setResponse(res.data);
            setStatus(res.status);
        } catch (error) {
            console.error(error);
            setResponse({ error: "Network Error" });
            setStatus(500);
        }
        setLoading(false);
    };

    const getCurlCommand = () => {
        let url = window.location.origin;
        if (endpoint === 'search') {
            url += `/api/manga?q=${params.q}`;
        } else {
            url += `/api/manga/${params.id}`;
        }
        return `curl -X GET "${url}" \\
  -H "x-api-key: ${apiKey || 'YOUR_API_KEY'}"`;
    };

    return (
        <div className="container" style={{ paddingBottom: '4rem' }}>
            <nav>
                <div className="logo">
                    <Link to="/dashboard" style={{ color: 'var(--text-primary)', display: 'flex', gap: '0.5rem', alignItems: 'center' }}>
                        <ArrowLeft /> Back to Dashboard
                    </Link>
                </div>
                <h2>API Playground</h2>
                <div style={{ width: 100 }}></div>
            </nav>

            <div className="animate-fade-in">
                <div className="glass-panel" style={{ padding: '2rem', marginBottom: '2rem' }}>
                    <div style={{ display: 'grid', gridTemplateColumns: '1fr 1fr', gap: '2rem' }}>

                        {/* Request Configuration */}
                        <div>
                            <h3 style={{ marginBottom: '1.5rem', display: 'flex', alignItems: 'center', gap: '0.5rem' }}>
                                <Terminal size={20} /> Request Configuration
                            </h3>

                            <div style={{ marginBottom: '1.5rem' }}>
                                <label style={{ display: 'block', marginBottom: '0.5rem', color: 'var(--text-secondary)' }}>API Key</label>
                                <input
                                    type="text"
                                    value={apiKey}
                                    onChange={(e) => setApiKey(e.target.value)}
                                    placeholder="sk_live_..."
                                    style={{ width: '100%', padding: '0.8rem', borderRadius: '4px', background: 'rgba(0,0,0,0.3)', border: '1px solid rgba(255,255,255,0.1)', color: 'white', fontFamily: 'monospace' }}
                                />
                            </div>

                            <div style={{ marginBottom: '1.5rem' }}>
                                <label style={{ display: 'block', marginBottom: '0.5rem', color: 'var(--text-secondary)' }}>Endpoint</label>
                                <div style={{ display: 'flex', gap: '1rem' }}>
                                    <button
                                        onClick={() => setEndpoint('search')}
                                        className={`btn ${endpoint === 'search' ? 'btn-primary' : 'btn-secondary'}`}
                                        style={{ flex: 1 }}
                                    >
                                        Search Manga
                                    </button>
                                    <button
                                        onClick={() => setEndpoint('details')}
                                        className={`btn ${endpoint === 'details' ? 'btn-primary' : 'btn-secondary'}`}
                                        style={{ flex: 1 }}
                                    >
                                        Get Details
                                    </button>
                                </div>
                            </div>

                            {endpoint === 'search' ? (
                                <div style={{ marginBottom: '1.5rem' }}>
                                    <label style={{ display: 'block', marginBottom: '0.5rem', color: 'var(--text-secondary)' }}>Query Parameter (q)</label>
                                    <input
                                        type="text"
                                        value={params.q}
                                        onChange={(e) => setParams({ ...params, q: e.target.value })}
                                        style={{ width: '100%', padding: '0.8rem', borderRadius: '4px', background: 'rgba(0,0,0,0.3)', border: '1px solid rgba(255,255,255,0.1)', color: 'white' }}
                                    />
                                </div>
                            ) : (
                                <div style={{ marginBottom: '1.5rem' }}>
                                    <label style={{ display: 'block', marginBottom: '0.5rem', color: 'var(--text-secondary)' }}>Manga ID</label>
                                    <input
                                        type="text"
                                        value={params.id}
                                        onChange={(e) => setParams({ ...params, id: e.target.value })}
                                        style={{ width: '100%', padding: '0.8rem', borderRadius: '4px', background: 'rgba(0,0,0,0.3)', border: '1px solid rgba(255,255,255,0.1)', color: 'white' }}
                                    />
                                </div>
                            )}

                            <button
                                onClick={handleRun}
                                disabled={loading}
                                className="btn btn-primary"
                                style={{ width: '100%', display: 'flex', alignItems: 'center', justifySelf: 'center', justifyContent: 'center', gap: '0.5rem' }}
                            >
                                {loading ? 'Sending Request...' : <><Play size={18} /> Send Request</>}
                            </button>

                            <div style={{ marginTop: '2rem' }}>
                                <label style={{ display: 'block', marginBottom: '0.5rem', color: 'var(--text-secondary)', fontSize: '0.9rem' }}>Command-line equivalent</label>
                                <div style={{ background: '#1e1e1e', padding: '1rem', borderRadius: '4px', fontFamily: 'monospace', fontSize: '0.8rem', color: '#a9b7c6', overflowX: 'auto' }}>
                                    {getCurlCommand()}
                                </div>
                            </div>
                        </div>

                        {/* Response Area */}
                        <div style={{ display: 'flex', flexDirection: 'column' }}>
                            <h3 style={{ marginBottom: '1.5rem', display: 'flex', alignItems: 'center', gap: '0.5rem' }}>
                                <Code size={20} /> Response
                                {status && (
                                    <span style={{
                                        fontSize: '0.8rem',
                                        padding: '0.2rem 0.6rem',
                                        borderRadius: '4px',
                                        background: status >= 200 && status < 300 ? 'rgba(0,255,157,0.1)' : 'rgba(255,95,86,0.1)',
                                        color: status >= 200 && status < 300 ? 'var(--accent-primary)' : '#ff5f56'
                                    }}>
                                        Status: {status}
                                    </span>
                                )}
                            </h3>

                            <div style={{
                                flex: 1,
                                background: '#1e1e1e',
                                borderRadius: '8px',
                                padding: '1rem',
                                overflow: 'auto',
                                fontFamily: 'monospace',
                                fontSize: '0.9rem',
                                color: '#d4d4d4',
                                minHeight: '400px',
                                border: '1px solid var(--glass-border)'
                            }}>
                                {response ? (
                                    <pre style={{ margin: 0 }}>{JSON.stringify(response, null, 2)}</pre>
                                ) : (
                                    <div style={{ height: '100%', display: 'flex', alignItems: 'center', justifyContent: 'center', color: '#666' }}>
                                        Waiting for request...
                                    </div>
                                )}
                            </div>
                        </div>

                    </div>
                </div>
            </div>
        </div>
    );
};

export default ApiPlayground;
