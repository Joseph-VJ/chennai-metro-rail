/**
 * Chennai Metro Rail - API Client
 * Connects frontend to the offline backend server
 */

const API = (function() {
    const BASE_URL = 'http://localhost:3000/api';
    let authToken = localStorage.getItem('authToken') || null;
    
    // ==================== HELPER FUNCTIONS ====================
    
    async function request(endpoint, options = {}) {
        const url = `${BASE_URL}${endpoint}`;
        const headers = {
            'Content-Type': 'application/json',
            ...options.headers
        };
        
        if (authToken) {
            headers['Authorization'] = `Bearer ${authToken}`;
        }
        
        try {
            const response = await fetch(url, {
                ...options,
                headers
            });
            
            const data = await response.json();
            
            if (!response.ok) {
                throw new Error(data.error || 'Request failed');
            }
            
            return data;
        } catch (error) {
            console.error(`API Error (${endpoint}):`, error);
            throw error;
        }
    }
    
    function setToken(token) {
        authToken = token;
        if (token) {
            localStorage.setItem('authToken', token);
        } else {
            localStorage.removeItem('authToken');
        }
    }
    
    function getToken() {
        return authToken;
    }
    
    function isLoggedIn() {
        return !!authToken;
    }
    
    // ==================== AUTH API ====================
    
    async function register(name, email, phone, password) {
        const data = await request('/auth/register', {
            method: 'POST',
            body: JSON.stringify({ name, email, phone, password })
        });
        setToken(data.token);
        return data.user;
    }
    
    async function login(email, password) {
        const data = await request('/auth/login', {
            method: 'POST',
            body: JSON.stringify({ email, password })
        });
        setToken(data.token);
        return data.user;
    }
    
    async function logout() {
        try {
            await request('/auth/logout', { method: 'POST' });
        } catch (e) {
            // Ignore errors on logout
        }
        setToken(null);
    }
    
    async function getCurrentUser() {
        if (!authToken) return null;
        try {
            return await request('/auth/me');
        } catch (e) {
            setToken(null);
            return null;
        }
    }
    
    // ==================== USER API ====================
    
    async function updateProfile(name, phone) {
        return await request('/users/profile', {
            method: 'PUT',
            body: JSON.stringify({ name, phone })
        });
    }
    
    async function changePassword(currentPassword, newPassword) {
        return await request('/users/password', {
            method: 'PUT',
            body: JSON.stringify({ currentPassword, newPassword })
        });
    }
    
    // ==================== TICKETS API ====================
    
    async function getTickets() {
        return await request('/tickets');
    }
    
    async function bookTicket(fromStation, toStation, fare, route, paymentMethod) {
        return await request('/tickets', {
            method: 'POST',
            body: JSON.stringify({ fromStation, toStation, fare, route, paymentMethod })
        });
    }
    
    async function cancelTicket(ticketId) {
        return await request(`/tickets/${ticketId}/cancel`, { method: 'PUT' });
    }
    
    // ==================== FAVORITES API ====================
    
    async function getFavorites() {
        return await request('/favorites');
    }
    
    async function addFavorite(fromStation, toStation, name) {
        return await request('/favorites', {
            method: 'POST',
            body: JSON.stringify({ fromStation, toStation, name })
        });
    }
    
    async function deleteFavorite(favoriteId) {
        return await request(`/favorites/${favoriteId}`, { method: 'DELETE' });
    }
    
    // ==================== STATIONS API ====================
    
    async function getStations() {
        return await request('/stations');
    }
    
    async function addStation(id, name, line, order, isInterchange) {
        return await request('/stations', {
            method: 'POST',
            body: JSON.stringify({ id, name, line, order, isInterchange })
        });
    }
    
    async function updateStation(id, data) {
        return await request(`/stations/${id}`, {
            method: 'PUT',
            body: JSON.stringify(data)
        });
    }
    
    async function deleteStation(id) {
        return await request(`/stations/${id}`, { method: 'DELETE' });
    }
    
    // ==================== LINES API ====================
    
    async function getLines() {
        return await request('/lines');
    }
    
    async function addLine(id, name, color) {
        return await request('/lines', {
            method: 'POST',
            body: JSON.stringify({ id, name, color })
        });
    }
    
    async function updateLine(id, data) {
        return await request(`/lines/${id}`, {
            method: 'PUT',
            body: JSON.stringify(data)
        });
    }
    
    async function deleteLine(id) {
        return await request(`/lines/${id}`, { method: 'DELETE' });
    }
    
    // ==================== STATS API ====================
    
    async function getStats() {
        return await request('/stats');
    }
    
    // ==================== CHECK SERVER ====================
    
    async function checkServer() {
        try {
            await fetch(`${BASE_URL}/stats`);
            return true;
        } catch (e) {
            return false;
        }
    }
    
    // ==================== PUBLIC API ====================
    
    return {
        // Auth
        register,
        login,
        logout,
        getCurrentUser,
        isLoggedIn,
        getToken,
        
        // User
        updateProfile,
        changePassword,
        
        // Tickets
        getTickets,
        bookTicket,
        cancelTicket,
        
        // Favorites
        getFavorites,
        addFavorite,
        deleteFavorite,
        
        // Stations
        getStations,
        addStation,
        updateStation,
        deleteStation,
        
        // Lines
        getLines,
        addLine,
        updateLine,
        deleteLine,
        
        // Stats
        getStats,
        
        // Utils
        checkServer
    };
})();
