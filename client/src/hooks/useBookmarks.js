import { useState, useEffect } from 'react';
import axios from 'axios';

const useBookmarks = () => {
    const [bookmarks, setBookmarks] = useState([]);
    const [loading, setLoading] = useState(true);

    // Helper to get headers
    const getHeaders = () => {
        const user = JSON.parse(localStorage.getItem('user'));
        const token = localStorage.getItem('token');
        if (!user || !user.api_key) return {};
        return {
            'x-api-key': user.api_key,
            'Authorization': `Bearer ${token}`
        };
    };

    useEffect(() => {
        const fetchBookmarks = async () => {
            setLoading(true);
            try {
                const headers = getHeaders();
                if (!headers['Authorization']) {
                    setLoading(false);
                    return;
                }

                const response = await axios.get('/api/manga/bookmarks', { headers });
                // Ensure we always set an array
                if (Array.isArray(response.data.data)) {
                    setBookmarks(response.data.data);
                } else {
                    setBookmarks([]);
                }
            } catch (error) {
                console.error("Failed to fetch bookmarks", error);
                setBookmarks([]);
            } finally {
                setLoading(false);
            }
        };

        fetchBookmarks();
    }, []);

    const toggleBookmark = async (manga) => {
        try {
            const headers = getHeaders();
            const response = await axios.post(`/api/manga/${manga.mal_id}/bookmark`, {
                title: manga.title,
                image_url: manga.images?.jpg?.image_url,
                score: manga.score
            }, { headers });

            // UI Update (Optimistic or based on response)
            if (response.data.bookmarked) {
                setBookmarks(prev => [...prev, manga]);
            } else {
                setBookmarks(prev => prev.filter(b => b.mal_id !== manga.mal_id));
            }
            return response.data.bookmarked;
        } catch (error) {
            console.error("Bookmark failed", error);
        }
    };

    const isBookmarked = (id) => {
        return bookmarks.some(b => b.mal_id === id);
    };

    return { bookmarks, toggleBookmark, isBookmarked, loading, setBookmarks };
};

export default useBookmarks;
