import React, { useState, useEffect } from 'react';
import axios from 'axios';
import { Search, BookOpen, Star, ArrowLeft, Info, Book, Heart } from 'lucide-react';
import { Link } from 'react-router-dom';
import useBookmarks from '../hooks/useBookmarks';

const MangaReader = () => {
    const [query, setQuery] = useState('');
    const [mangaList, setMangaList] = useState([]);
    const [loading, setLoading] = useState(false);
    const [selectedManga, setSelectedManga] = useState(null);
    const [reviews, setReviews] = useState([]);
    const { toggleBookmark, isBookmarked } = useBookmarks();


    // Initial load - get popularity
    useEffect(() => {
        searchManga('');
    }, []);

    const [error, setError] = useState(null); // Add error state

    const searchManga = async (q) => {
        setLoading(true);
        setError(null);
        try {
            // Get API Key
            const user = JSON.parse(localStorage.getItem('user'));
            const apiKey = user?.api_key;

            const response = await axios.get(`/api/manga?q=${q}&limit=20`, {
                headers: { 'x-api-key': apiKey }
            });
            setMangaList(response.data.data || []);
        } catch (error) {
            console.error("Error fetching manga:", error);
            if (error.response && error.response.status === 401) {
                setError("SESSION_EXPIRED");
            }
        }
        setLoading(false);
    };

    const handleSearch = (e) => {
        e.preventDefault();
        searchManga(query);
    };

    const selectManga = async (manga) => {
        setSelectedManga(manga);
        // Get API Key
        const user = JSON.parse(localStorage.getItem('user'));
        const apiKey = user?.api_key;

        // Fetch reviews
        try {
            const response = await axios.get(`/api/manga/${manga.mal_id}/reviews`, {
                headers: { 'x-api-key': apiKey }
            });
            // Jikan reviews structure
            setReviews(response.data.data || []);

            // Track Analytics (Background)
            axios.post(`/api/manga/${manga.mal_id}/track`, { title: manga.title }, {
                headers: { 'x-api-key': apiKey }
            });

        } catch (error) {
            console.error("Error fetching reviews:", error);
        }
    };

    return (
        <div className="container" style={{ paddingBottom: '4rem' }}>
            <nav>
                <div className="logo">
                    <Link to="/" style={{ color: 'var(--text-primary)', display: 'flex', gap: '0.5rem', alignItems: 'center' }}>
                        <ArrowLeft /> Back to Portal
                    </Link>
                </div>
                <div className="search-bar" style={{ position: 'relative', width: '100%', maxWidth: '500px' }}>
                    <form onSubmit={handleSearch}>
                        <Search style={{ position: 'absolute', left: '1rem', top: '50%', transform: 'translateY(-50%)', color: 'var(--text-secondary)' }} />
                        <input
                            type="text"
                            placeholder="Search manga (e.g. Naruto, One Piece)..."
                            value={query}
                            onChange={(e) => setQuery(e.target.value)}
                            style={{
                                width: '100%',
                                padding: '1rem 1rem 1rem 3rem',
                                background: 'var(--bg-card)',
                                border: 'var(--glass-border)',
                                color: 'white',
                                borderRadius: 'var(--radius-lg)',
                                outline: 'none',
                                fontSize: '1rem'
                            }}
                        />
                    </form>
                </div>
            </nav>

            {selectedManga ? (
                <div className="animate-fade-in">
                    <div style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'center', marginBottom: '2rem' }}>
                        <button onClick={() => setSelectedManga(null)} className="btn btn-secondary">
                            <ArrowLeft size={16} /> Back to Search
                        </button>
                        <button
                            onClick={() => toggleBookmark(selectedManga)}
                            className="btn"
                            style={{
                                background: isBookmarked(selectedManga.mal_id) ? '#ff5f56' : 'rgba(255,255,255,0.1)',
                                color: 'white'
                            }}
                        >
                            <Heart size={20} fill={isBookmarked(selectedManga.mal_id) ? "white" : "none"} />
                            {isBookmarked(selectedManga.mal_id) ? 'Saved' : 'Bookmark'}
                        </button>
                    </div>

                    <div className="glass-panel" style={{ display: 'grid', gridTemplateColumns: '300px 1fr', gap: '2rem', padding: '2rem' }}>
                        <div>
                            <img
                                src={selectedManga.images.jpg.large_image_url}
                                alt={selectedManga.title}
                                style={{ width: '100%', borderRadius: 'var(--radius-md)' }}
                            />
                            <div style={{ marginTop: '1rem', display: 'flex', gap: '0.5rem', flexWrap: 'wrap' }}>
                                {selectedManga.genres.map(g => (
                                    <span key={g.mal_id} style={{ fontSize: '0.8rem', padding: '0.3rem 0.8rem', background: 'rgba(255,255,255,0.1)', borderRadius: '20px' }}>
                                        {g.name}
                                    </span>
                                ))}
                            </div>
                        </div>
                        <div>
                            <h1 style={{ fontSize: '2.5rem', marginBottom: '1rem' }}>{selectedManga.title}</h1>
                            <div style={{ display: 'flex', gap: '2rem', marginBottom: '2rem', color: 'var(--text-secondary)' }}>
                                <span style={{ display: 'flex', alignItems: 'center', gap: '0.5rem' }}><Star fill="var(--accent-primary)" color="var(--accent-primary)" size={16} /> {selectedManga.score}</span>
                                <span style={{ display: 'flex', alignItems: 'center', gap: '0.5rem' }}><BookOpen size={16} /> {selectedManga.chapters || '?'} Chapters</span>
                                <span style={{ display: 'flex', alignItems: 'center', gap: '0.5rem' }}><Info size={16} /> {selectedManga.status}</span>
                            </div>

                            <h3>Synopsis</h3>
                            <p style={{ color: 'var(--text-secondary)', marginBottom: '2rem', lineHeight: '1.8' }}>
                                {selectedManga.synopsis}
                            </p>

                            <div style={{ marginTop: '3rem' }}>
                                <h3>Reviews & Community</h3>
                                <div style={{ display: 'grid', gap: '1rem', marginTop: '1rem' }}>
                                    {reviews.length > 0 ? reviews.slice(0, 3).map(review => (
                                        <div key={review.mal_id} style={{ padding: '1rem', background: 'rgba(0,0,0,0.3)', borderRadius: '8px' }}>
                                            <div style={{ display: 'flex', justifyContent: 'space-between', marginBottom: '0.5rem' }}>
                                                <span style={{ fontWeight: 'bold' }}>{review.user.username}</span>
                                                <span style={{ color: 'var(--accent-primary)' }}>{review.score} / 10</span>
                                            </div>
                                            <p style={{ fontSize: '0.9rem', color: '#ccc', display: '-webkit-box', WebkitLineClamp: 3, WebkitBoxOrient: 'vertical', overflow: 'hidden' }}>
                                                {review.review}
                                            </p>
                                        </div>
                                    )) : (
                                        <p style={{ color: 'var(--text-secondary)' }}>No reviews loaded.</p>
                                    )}
                                </div>
                            </div>
                        </div>
                    </div>
                </div>
            ) : (
                <div className="grid-cards animate-fade-in">
                    {loading ? (
                        [...Array(8)].map((_, i) => (
                            <div key={i} className="glass-panel" style={{ height: '350px', animate: 'pulse' }}></div>
                        ))
                    ) : (
                        error === "SESSION_EXPIRED" ? (
                            <div style={{ gridColumn: '1 / -1', textAlign: 'center', padding: '3rem', color: '#ff5f56' }}>
                                <h3 style={{ marginBottom: '1rem' }}>Session Expired</h3>
                                <p style={{ marginBottom: '2rem' }}>Please login again to refresh your security key.</p>
                                <button
                                    onClick={() => {
                                        localStorage.removeItem('token');
                                        localStorage.removeItem('user');
                                        window.location.href = '/login';
                                    }}
                                    className="btn btn-primary"
                                >
                                    Login Now
                                </button>
                            </div>
                        ) : mangaList.length > 0 ? (
                            mangaList.map(manga => (
                                <div key={manga.mal_id} className="glass-panel manga-card" onClick={() => selectManga(manga)} style={{ cursor: 'pointer' }}>
                                    <div style={{ height: '300px', overflow: 'hidden' }}>
                                        <img
                                            src={manga.images.jpg.image_url}
                                            alt={manga.title}
                                            className="manga-cover"
                                            style={{ height: '100%', width: '100%' }}
                                        />
                                    </div>
                                    <div style={{ padding: '1rem' }}>
                                        <h4 style={{ whiteSpace: 'nowrap', overflow: 'hidden', textOverflow: 'ellipsis' }}>{manga.title}</h4>
                                        <div style={{ display: 'flex', justifyContent: 'space-between', marginTop: '0.5rem', fontSize: '0.9rem', color: 'var(--text-secondary)' }}>
                                            <span>{manga.type}</span>
                                            <span style={{ display: 'flex', alignItems: 'center', gap: '0.2rem' }}><Star size={12} /> {manga.score}</span>
                                        </div>
                                    </div>
                                </div>
                            ))
                        ) : (
                            <div style={{ gridColumn: '1 / -1', textAlign: 'center', padding: '3rem', color: 'var(--text-secondary)' }}>
                                <p style={{ fontSize: '1.2rem', marginBottom: '0.5rem' }}>No manga found</p>
                                <p style={{ fontSize: '0.9rem' }}>Try searching for something else, or <strong>try logging out and back in</strong> if refreshing doesn't work.</p>
                            </div>
                        )
                    )}
                </div>
            )}
        </div>
    );
};

export default MangaReader;
