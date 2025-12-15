/**
 * Chennai Metro Rail Data Layer
 * Handles all data storage and CRUD operations using localStorage
 */

const MetroData = (function() {
    // Storage keys
    const STORAGE_KEYS = {
        STATIONS: 'chennai_metro_stations',
        LINES: 'chennai_metro_lines',
        USERS: 'chennai_metro_users',
        CURRENT_USER: 'chennai_metro_current_user',
        TICKETS: 'chennai_metro_tickets',
        FAVORITES: 'chennai_metro_favorites',
        SETTINGS: 'chennai_metro_settings'
    };

    // Default Chennai Metro Phase 1 Stations
    const DEFAULT_STATIONS = [
        // Blue Line Stations (Line 1) - Wimco Nagar Depot to Chennai Airport
        { id: 'WND', name: 'Wimco Nagar Depot', line: 'blue', order: 1, lat: 13.1653, lng: 80.3025, isActive: true },
        { id: 'WIM', name: 'Wimco Nagar', line: 'blue', order: 2, lat: 13.1589, lng: 80.3019, isActive: true },
        { id: 'TIR', name: 'Tiruvottiyur', line: 'blue', order: 3, lat: 13.1547, lng: 80.2997, isActive: true },
        { id: 'TTC', name: 'Tiruvottiyur Theradi', line: 'blue', order: 4, lat: 13.1475, lng: 80.2962, isActive: true },
        { id: 'KAL', name: 'Kaladipet', line: 'blue', order: 5, lat: 13.1361, lng: 80.2875, isActive: true },
        { id: 'TON', name: 'Tondiarpet', line: 'blue', order: 6, lat: 13.1278, lng: 80.2831, isActive: true },
        { id: 'WAS', name: 'Washermanpet', line: 'blue', order: 7, lat: 13.1183, lng: 80.2803, isActive: true },
        { id: 'MAN', name: 'Mannadi', line: 'blue', order: 8, lat: 13.0947, lng: 80.2869, isActive: true },
        { id: 'HIG', name: 'High Court', line: 'blue', order: 9, lat: 13.0869, lng: 80.2847, isActive: true },
        { id: 'CCM', name: 'Chennai Central Metro', line: 'blue', order: 10, lat: 13.0833, lng: 80.2750, isActive: true, isInterchange: true },
        { id: 'GOV', name: 'Government Estate', line: 'blue', order: 11, lat: 13.0764, lng: 80.2689, isActive: true },
        { id: 'LIC', name: 'LIC', line: 'blue', order: 12, lat: 13.0697, lng: 80.2639, isActive: true },
        { id: 'THP', name: 'Thousand Lights', line: 'blue', order: 13, lat: 13.0608, lng: 80.2556, isActive: true },
        { id: 'AGM', name: 'AG-DMS', line: 'blue', order: 14, lat: 13.0583, lng: 80.2519, isActive: true },
        { id: 'TEY', name: 'Teynampet', line: 'blue', order: 15, lat: 13.0472, lng: 80.2500, isActive: true },
        { id: 'NAP', name: 'Nandanam', line: 'blue', order: 16, lat: 13.0375, lng: 80.2417, isActive: true },
        { id: 'SID', name: 'Saidapet', line: 'blue', order: 17, lat: 13.0236, lng: 80.2303, isActive: true },
        { id: 'LMT', name: 'Little Mount', line: 'blue', order: 18, lat: 13.0153, lng: 80.2228, isActive: true },
        { id: 'GUI', name: 'Guindy', line: 'blue', order: 19, lat: 13.0097, lng: 80.2133, isActive: true },
        { id: 'ALE', name: 'Alandur', line: 'blue', order: 20, lat: 13.0028, lng: 80.2022, isActive: true, isInterchange: true },
        { id: 'NMM', name: 'Nanganallur Road', line: 'blue', order: 21, lat: 12.9919, lng: 80.1917, isActive: true },
        { id: 'MED', name: 'Meenambakkam', line: 'blue', order: 22, lat: 12.9844, lng: 80.1778, isActive: true },
        { id: 'AIR', name: 'Chennai Airport', line: 'blue', order: 23, lat: 12.9833, lng: 80.1694, isActive: true },
        
        // Green Line Stations (Line 2) - Chennai Central to St. Thomas Mount
        { id: 'CCP', name: 'Chennai Central', line: 'green', order: 1, lat: 13.0825, lng: 80.2756, isActive: true, isInterchange: true },
        { id: 'EGM', name: 'Egmore', line: 'green', order: 2, lat: 13.0781, lng: 80.2617, isActive: true },
        { id: 'NPT', name: 'Nehru Park', line: 'green', order: 3, lat: 13.0717, lng: 80.2500, isActive: true },
        { id: 'KIL', name: 'Kilpauk', line: 'green', order: 4, lat: 13.0778, lng: 80.2397, isActive: true },
        { id: 'PAC', name: 'Pachaiyappas College', line: 'green', order: 5, lat: 13.0742, lng: 80.2297, isActive: true },
        { id: 'SHN', name: 'Shenoy Nagar', line: 'green', order: 6, lat: 13.0694, lng: 80.2181, isActive: true },
        { id: 'ANN', name: 'Anna Nagar East', line: 'green', order: 7, lat: 13.0856, lng: 80.2108, isActive: true },
        { id: 'ANT', name: 'Anna Nagar Tower', line: 'green', order: 8, lat: 13.0861, lng: 80.2019, isActive: true },
        { id: 'TIK', name: 'Thirumangalam', line: 'green', order: 9, lat: 13.0856, lng: 80.1864, isActive: true },
        { id: 'KOY', name: 'Koyambedu', line: 'green', order: 10, lat: 13.0736, lng: 80.1947, isActive: true },
        { id: 'CMB', name: 'CMBT', line: 'green', order: 11, lat: 13.0683, lng: 80.2011, isActive: true },
        { id: 'ARU', name: 'Arumbakkam', line: 'green', order: 12, lat: 13.0611, lng: 80.2100, isActive: true },
        { id: 'VAD', name: 'Vadapalani', line: 'green', order: 13, lat: 13.0500, lng: 80.2122, isActive: true },
        { id: 'ASK', name: 'Ashok Nagar', line: 'green', order: 14, lat: 13.0375, lng: 80.2128, isActive: true },
        { id: 'EKT', name: 'Ekkattuthangal', line: 'green', order: 15, lat: 13.0250, lng: 80.2089, isActive: true },
        { id: 'ALN', name: 'Alandur', line: 'green', order: 16, lat: 13.0028, lng: 80.2022, isActive: true, isInterchange: true },
        { id: 'STM', name: 'St. Thomas Mount', line: 'green', order: 17, lat: 12.9942, lng: 80.1983, isActive: true }
    ];

    // Default Lines configuration
    const DEFAULT_LINES = [
        {
            id: 'blue',
            name: 'Blue Line',
            fullName: 'Line 1 - Blue Line',
            color: '#0066CC',
            start: 'Wimco Nagar Depot',
            end: 'Chennai Airport',
            distance: 32.1,
            stations: 23,
            operatingHours: '5:00 AM - 11:00 PM',
            frequency: '4-7 minutes',
            isActive: true
        },
        {
            id: 'green',
            name: 'Green Line',
            fullName: 'Line 2 - Green Line',
            color: '#00A651',
            start: 'Chennai Central',
            end: 'St. Thomas Mount',
            distance: 22.0,
            stations: 17,
            operatingHours: '5:00 AM - 11:00 PM',
            frequency: '4-7 minutes',
            isActive: true
        }
    ];

    // Default Settings
    const DEFAULT_SETTINGS = {
        baseFare: 10,
        maxFare: 50,
        farePerKm: 2.5,
        cardDiscount: 0.20,
        seniorDiscount: 0.25,
        childDiscount: 0.50,
        peakHourSurcharge: 1.1,
        peakHours: { morning: { start: 8, end: 10 }, evening: { start: 17, end: 20 } }
    };

    // Initialize data if not exists
    function initializeData() {
        if (!localStorage.getItem(STORAGE_KEYS.STATIONS)) {
            localStorage.setItem(STORAGE_KEYS.STATIONS, JSON.stringify(DEFAULT_STATIONS));
        }
        if (!localStorage.getItem(STORAGE_KEYS.LINES)) {
            localStorage.setItem(STORAGE_KEYS.LINES, JSON.stringify(DEFAULT_LINES));
        }
        if (!localStorage.getItem(STORAGE_KEYS.USERS)) {
            localStorage.setItem(STORAGE_KEYS.USERS, JSON.stringify([]));
        }
        if (!localStorage.getItem(STORAGE_KEYS.TICKETS)) {
            localStorage.setItem(STORAGE_KEYS.TICKETS, JSON.stringify([]));
        }
        if (!localStorage.getItem(STORAGE_KEYS.FAVORITES)) {
            localStorage.setItem(STORAGE_KEYS.FAVORITES, JSON.stringify([]));
        }
        if (!localStorage.getItem(STORAGE_KEYS.SETTINGS)) {
            localStorage.setItem(STORAGE_KEYS.SETTINGS, JSON.stringify(DEFAULT_SETTINGS));
        }
    }

    // Reset to defaults
    function resetToDefaults() {
        localStorage.setItem(STORAGE_KEYS.STATIONS, JSON.stringify(DEFAULT_STATIONS));
        localStorage.setItem(STORAGE_KEYS.LINES, JSON.stringify(DEFAULT_LINES));
        localStorage.setItem(STORAGE_KEYS.SETTINGS, JSON.stringify(DEFAULT_SETTINGS));
    }

    // ========== STATIONS CRUD ==========
    
    function getAllStations() {
        const data = localStorage.getItem(STORAGE_KEYS.STATIONS);
        return data ? JSON.parse(data) : DEFAULT_STATIONS;
    }

    function getActiveStations() {
        return getAllStations().filter(s => s.isActive);
    }

    function getStationsByLine(lineId) {
        return getAllStations()
            .filter(s => s.line === lineId && s.isActive)
            .sort((a, b) => a.order - b.order);
    }

    function getStationById(stationId) {
        return getAllStations().find(s => s.id === stationId);
    }

    function getStationByName(name) {
        return getAllStations().find(s => s.name.toLowerCase() === name.toLowerCase());
    }

    function addStation(station) {
        const stations = getAllStations();
        
        // Generate unique ID if not provided
        if (!station.id) {
            station.id = station.name.substring(0, 3).toUpperCase() + Date.now().toString(36).toUpperCase();
        }
        
        // Check for duplicate
        if (stations.find(s => s.id === station.id)) {
            throw new Error('Station ID already exists');
        }
        
        station.isActive = station.isActive !== false;
        stations.push(station);
        localStorage.setItem(STORAGE_KEYS.STATIONS, JSON.stringify(stations));
        return station;
    }

    function updateStation(stationId, updates) {
        const stations = getAllStations();
        const index = stations.findIndex(s => s.id === stationId);
        
        if (index === -1) {
            throw new Error('Station not found');
        }
        
        stations[index] = { ...stations[index], ...updates };
        localStorage.setItem(STORAGE_KEYS.STATIONS, JSON.stringify(stations));
        return stations[index];
    }

    function deleteStation(stationId) {
        const stations = getAllStations();
        const filtered = stations.filter(s => s.id !== stationId);
        
        if (filtered.length === stations.length) {
            throw new Error('Station not found');
        }
        
        localStorage.setItem(STORAGE_KEYS.STATIONS, JSON.stringify(filtered));
        return true;
    }

    function toggleStationStatus(stationId) {
        const station = getStationById(stationId);
        if (!station) {
            throw new Error('Station not found');
        }
        return updateStation(stationId, { isActive: !station.isActive });
    }

    // ========== LINES CRUD ==========

    function getAllLines() {
        const data = localStorage.getItem(STORAGE_KEYS.LINES);
        return data ? JSON.parse(data) : DEFAULT_LINES;
    }

    function getActiveLines() {
        return getAllLines().filter(l => l.isActive);
    }

    function getLineById(lineId) {
        return getAllLines().find(l => l.id === lineId);
    }

    function addLine(line) {
        const lines = getAllLines();
        
        if (!line.id) {
            line.id = line.name.toLowerCase().replace(/\s+/g, '_') + '_' + Date.now().toString(36);
        }
        
        if (lines.find(l => l.id === line.id)) {
            throw new Error('Line ID already exists');
        }
        
        line.isActive = line.isActive !== false;
        lines.push(line);
        localStorage.setItem(STORAGE_KEYS.LINES, JSON.stringify(lines));
        return line;
    }

    function updateLine(lineId, updates) {
        const lines = getAllLines();
        const index = lines.findIndex(l => l.id === lineId);
        
        if (index === -1) {
            throw new Error('Line not found');
        }
        
        lines[index] = { ...lines[index], ...updates };
        localStorage.setItem(STORAGE_KEYS.LINES, JSON.stringify(lines));
        return lines[index];
    }

    function deleteLine(lineId) {
        const lines = getAllLines();
        const filtered = lines.filter(l => l.id !== lineId);
        
        if (filtered.length === lines.length) {
            throw new Error('Line not found');
        }
        
        localStorage.setItem(STORAGE_KEYS.LINES, JSON.stringify(filtered));
        return true;
    }

    // ========== USER MANAGEMENT ==========

    // Simple SHA256 hash for password (matches server)
    async function hashPassword(password) {
        const msgBuffer = new TextEncoder().encode(password);
        const hashBuffer = await crypto.subtle.digest('SHA-256', msgBuffer);
        const hashArray = Array.from(new Uint8Array(hashBuffer));
        return hashArray.map(b => b.toString(16).padStart(2, '0')).join('');
    }

    function getAllUsers() {
        const data = localStorage.getItem(STORAGE_KEYS.USERS);
        return data ? JSON.parse(data) : [];
    }

    function getCurrentUser() {
        const data = localStorage.getItem(STORAGE_KEYS.CURRENT_USER);
        return data ? JSON.parse(data) : null;
    }

    function setCurrentUser(user) {
        if (user) {
            localStorage.setItem(STORAGE_KEYS.CURRENT_USER, JSON.stringify(user));
        } else {
            localStorage.removeItem(STORAGE_KEYS.CURRENT_USER);
        }
    }

    async function registerUser(userData) {
        const users = getAllUsers();
        
        if (users.find(u => u.email === userData.email)) {
            throw new Error('Email already registered');
        }
        
        const hashedPassword = await hashPassword(userData.password);
        
        const newUser = {
            id: 'user_' + Date.now().toString(36),
            name: userData.name,
            email: userData.email,
            phone: userData.phone || '',
            password: hashedPassword,
            role: 'passenger',
            metroCard: userData.metroCard || '',
            createdAt: new Date().toISOString(),
            isActive: true
        };
        
        users.push(newUser);
        localStorage.setItem(STORAGE_KEYS.USERS, JSON.stringify(users));
        return { ...newUser, password: undefined };
    }

    async function loginUser(email, password) {
        const users = getAllUsers();
        const hashedPassword = await hashPassword(password);
        const user = users.find(u => u.email === email && u.password === hashedPassword);
        
        if (!user) {
            throw new Error('Invalid email or password');
        }
        
        if (!user.isActive) {
            throw new Error('Account is deactivated');
        }
        
        const userWithoutPassword = { ...user, password: undefined };
        setCurrentUser(userWithoutPassword);
        return userWithoutPassword;
    }

    function logoutUser() {
        setCurrentUser(null);
    }

    function updateUserProfile(userId, updates) {
        const users = getAllUsers();
        const index = users.findIndex(u => u.id === userId);
        
        if (index === -1) {
            throw new Error('User not found');
        }
        
        // Don't allow updating sensitive fields directly
        delete updates.password;
        delete updates.id;
        
        users[index] = { ...users[index], ...updates };
        localStorage.setItem(STORAGE_KEYS.USERS, JSON.stringify(users));
        
        // Update current user if same
        const currentUser = getCurrentUser();
        if (currentUser && currentUser.id === userId) {
            setCurrentUser({ ...users[index], password: undefined });
        }
        
        return { ...users[index], password: undefined };
    }

    // ========== TICKETS ==========

    function getAllTickets() {
        const data = localStorage.getItem(STORAGE_KEYS.TICKETS);
        return data ? JSON.parse(data) : [];
    }

    function getUserTickets(userId) {
        return getAllTickets().filter(t => t.userId === userId);
    }

    function createTicket(ticketData) {
        const tickets = getAllTickets();
        
        const ticket = {
            id: 'TKT' + Date.now().toString(36).toUpperCase(),
            userId: ticketData.userId || null,
            from: ticketData.from,
            to: ticketData.to,
            route: ticketData.route,
            fare: ticketData.fare,
            passengerType: ticketData.passengerType || 'adult',
            paymentMethod: ticketData.paymentMethod || 'cash',
            status: 'active',
            createdAt: new Date().toISOString(),
            validUntil: new Date(Date.now() + 24 * 60 * 60 * 1000).toISOString() // Valid for 24 hours
        };
        
        tickets.push(ticket);
        localStorage.setItem(STORAGE_KEYS.TICKETS, JSON.stringify(tickets));
        return ticket;
    }

    function cancelTicket(ticketId) {
        const tickets = getAllTickets();
        const index = tickets.findIndex(t => t.id === ticketId);
        
        if (index === -1) {
            throw new Error('Ticket not found');
        }
        
        tickets[index].status = 'cancelled';
        localStorage.setItem(STORAGE_KEYS.TICKETS, JSON.stringify(tickets));
        return tickets[index];
    }

    // ========== FAVORITES ==========

    function getAllFavorites() {
        const data = localStorage.getItem(STORAGE_KEYS.FAVORITES);
        return data ? JSON.parse(data) : [];
    }

    function getUserFavorites(userId) {
        return getAllFavorites().filter(f => f.userId === userId);
    }

    function addFavorite(userId, favoriteData) {
        const favorites = getAllFavorites();
        
        // Check if already exists
        const exists = favorites.find(f => 
            f.userId === userId && 
            f.from === favoriteData.from && 
            f.to === favoriteData.to
        );
        
        if (exists) {
            throw new Error('This route is already in favorites');
        }
        
        const favorite = {
            id: 'fav_' + Date.now().toString(36),
            userId: userId,
            from: favoriteData.from,
            to: favoriteData.to,
            name: favoriteData.name || `${favoriteData.from} to ${favoriteData.to}`,
            createdAt: new Date().toISOString()
        };
        
        favorites.push(favorite);
        localStorage.setItem(STORAGE_KEYS.FAVORITES, JSON.stringify(favorites));
        return favorite;
    }

    function removeFavorite(favoriteId) {
        const favorites = getAllFavorites();
        const filtered = favorites.filter(f => f.id !== favoriteId);
        
        if (filtered.length === favorites.length) {
            throw new Error('Favorite not found');
        }
        
        localStorage.setItem(STORAGE_KEYS.FAVORITES, JSON.stringify(filtered));
        return true;
    }

    // ========== SETTINGS ==========

    function getSettings() {
        const data = localStorage.getItem(STORAGE_KEYS.SETTINGS);
        return data ? JSON.parse(data) : DEFAULT_SETTINGS;
    }

    function updateSettings(updates) {
        const settings = getSettings();
        const newSettings = { ...settings, ...updates };
        localStorage.setItem(STORAGE_KEYS.SETTINGS, JSON.stringify(newSettings));
        return newSettings;
    }

    // ========== STATISTICS ==========

    function getStatistics() {
        const stations = getAllStations();
        const lines = getAllLines();
        const users = getAllUsers();
        const tickets = getAllTickets();

        const today = new Date().toISOString().split('T')[0];
        const todayTickets = tickets.filter(t => t.createdAt.startsWith(today));

        return {
            totalStations: stations.length,
            activeStations: stations.filter(s => s.isActive).length,
            totalLines: lines.length,
            activeLines: lines.filter(l => l.isActive).length,
            totalUsers: users.length,
            totalTickets: tickets.length,
            todayTickets: todayTickets.length,
            todayRevenue: todayTickets.reduce((sum, t) => sum + (t.status === 'active' ? t.fare : 0), 0),
            interchangeStations: stations.filter(s => s.isInterchange).length
        };
    }

    // ========== INTERCHANGE HELPER ==========

    function getInterchangeStations() {
        return getAllStations().filter(s => s.isInterchange && s.isActive);
    }

    // Initialize on load
    initializeData();

    // Public API
    return {
        // Stations
        getAllStations,
        getActiveStations,
        getStationsByLine,
        getStationById,
        getStationByName,
        addStation,
        updateStation,
        deleteStation,
        toggleStationStatus,
        getInterchangeStations,

        // Lines
        getAllLines,
        getActiveLines,
        getLineById,
        addLine,
        updateLine,
        deleteLine,

        // Users
        getAllUsers,
        getCurrentUser,
        registerUser,
        loginUser,
        logoutUser,
        updateUserProfile,

        // Tickets
        getAllTickets,
        getUserTickets,
        createTicket,
        cancelTicket,

        // Favorites
        getAllFavorites,
        getUserFavorites,
        addFavorite,
        removeFavorite,

        // Settings
        getSettings,
        updateSettings,

        // Statistics
        getStatistics,

        // Utility
        resetToDefaults,
        initializeData,
        
        // Aliases for backward compatibility
        getStations: getAllStations,
        getLines: getAllLines,
        
        // Constants
        STORAGE_KEYS,
        DEFAULT_STATIONS,
        DEFAULT_LINES
    };
})();

// Export for use
if (typeof module !== 'undefined' && module.exports) {
    module.exports = MetroData;
}
