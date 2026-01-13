import React from 'react';
import { ArrowLeft, BookOpen, Heart, Star } from 'lucide-react';
import { Link } from 'react-router-dom';
import useBookmarks from '../hooks/useBookmarks';

const Bookmarks = () => {
    const { bookmarks, loading, toggleBookmark } = useBookmarks();

    return (
        <div className="container" style={{ paddingBottom: '4rem' }}>
            <nav>
                <div className="logo">
                    <Link to="/" style={{ color: 'var(--text-primary)', display: 'flex', gap: '0.5rem', alignItems: 'center' }}>
                        <ArrowLeft /> Back to Portal
                    </Link>
                </div>
                <h2 style={{ marginLeft: 'auto', marginRight: 'auto' }}>My Bookmarks</h2>
                <div style={{ width: 100 }}></div>
            </nav>

            <div className="animate-fade-in">
                {loading ? (
                    <div style={{ textAlign: 'center', padding: '4rem', color: 'var(--text-secondary)' }}>
                        Loading your library...
                    </div>
                ) : bookmarks.length === 0 ? (
                    <div className="glass-panel" style={{ textAlign: 'center', padding: '5rem 2rem' }}>
                        <Heart size={64} style={{ color: 'var(--text-secondary)', marginBottom: '1rem' }} />
                        <h3>No Bookmarks Yet</h3>
                        <p style={{ color: 'var(--text-secondary)', marginBottom: '2rem' }}>
                            Start adding some manga to your favorites from the Reader.
                        </p>
                        <Link to="/reader" className="btn btn-primary">
                            <BookOpen size={20} /> Go to Reader
                        </Link>
                    </div>
                ) : (
                    <div className="grid-cards">
                        {bookmarks.map(manga => (
                            <div key={manga.mal_id} className="glass-panel manga-card">
                                <div style={{ height: '300px', overflow: 'hidden', position: 'relative' }}>
                                    <img
                                        src={manga.images?.jpg?.image_url || 'https://via.placeholder.com/300x400?text=No+Cover'}
                                        alt={manga.title}
                                        className="manga-cover"
                                        style={{ height: '100%', width: '100%' }}
                                    />
                                    <button
                                        onClick={() => toggleBookmark(manga)}
                                        style={{
                                            position: 'absolute',
                                            top: '0.5rem',
                                            right: '0.5rem',
                                            background: 'rgba(0,0,0,0.7)',
                                            border: 'none',
                                            borderRadius: '50%',
                                            width: '32px',
                                            height: '32px',
                                            display: 'flex',
                                            alignItems: 'center',
                                            justifyContent: 'center',
                                            cursor: 'pointer',
                                            color: '#ff5f56'
                                        }}
                                    >
                                        <Heart size={16} fill="#ff5f56" />
                                    </button>
                                </div>
                                <div style={{ padding: '1rem' }}>
                                    <h4 style={{ whiteSpace: 'nowrap', overflow: 'hidden', textOverflow: 'ellipsis' }}>{manga.title}</h4>
                                    <div style={{ display: 'flex', justifyContent: 'space-between', marginTop: '0.5rem', fontSize: '0.9rem', color: 'var(--text-secondary)' }}>
                                        <span>{manga.type}</span>
                                        <span style={{ display: 'flex', alignItems: 'center', gap: '0.2rem' }}><Star size={12} /> {manga.score}</span>
                                    </div>
                                </div>
                            </div>
                        ))}
                    </div>
                )}
            </div>
        </div>
    );
};

export default Bookmarks;
