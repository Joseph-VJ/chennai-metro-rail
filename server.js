/**
 * Chennai Metro Rail - Offline Backend Server
 * File-based JSON storage for portable data
 * 
 * Run: node server.js
 * Access: http://localhost:3000
 */

const express = require('express');
const cors = require('cors');
const fs = require('fs');
const path = require('path');
const crypto = require('crypto');

const app = express();
const PORT = 3000;

// Middleware
app.use(cors());
app.use(express.json());
app.use(express.static('.'));

// Data directory
const DATA_DIR = path.join(__dirname, 'data');

// Ensure data directory exists
if (!fs.existsSync(DATA_DIR)) {
    fs.mkdirSync(DATA_DIR, { recursive: true });
}

// ==================== HELPER FUNCTIONS ====================

// Read JSON file
function readData(filename) {
    const filePath = path.join(DATA_DIR, filename);
    if (!fs.existsSync(filePath)) {
        return null;
    }
    try {
        const data = fs.readFileSync(filePath, 'utf8');
        return JSON.parse(data);
    } catch (error) {
        console.error(`Error reading ${filename}:`, error);
        return null;
    }
}

// Write JSON file
function writeData(filename, data) {
    const filePath = path.join(DATA_DIR, filename);
    try {
        fs.writeFileSync(filePath, JSON.stringify(data, null, 2), 'utf8');
        return true;
    } catch (error) {
        console.error(`Error writing ${filename}:`, error);
        return false;
    }
}

// Generate unique ID
function generateId() {
    return crypto.randomBytes(8).toString('hex');
}

// Hash password (simple hash for offline use)
function hashPassword(password) {
    return crypto.createHash('sha256').update(password).digest('hex');
}

// Generate session token
function generateToken() {
    return crypto.randomBytes(32).toString('hex');
}

// Initialize default data files
function initializeData() {
    // Users
    if (!readData('users.json')) {
        writeData('users.json', []);
        console.log('Created users.json');
    }
    
    // Sessions
    if (!readData('sessions.json')) {
        writeData('sessions.json', {});
        console.log('Created sessions.json');
    }
    
    // Tickets
    if (!readData('tickets.json')) {
        writeData('tickets.json', []);
        console.log('Created tickets.json');
    }
    
    // Favorites
    if (!readData('favorites.json')) {
        writeData('favorites.json', {});
        console.log('Created favorites.json');
    }
    
    // Stations (with default Chennai Metro data)
    if (!readData('stations.json')) {
        const defaultStations = getDefaultStations();
        writeData('stations.json', defaultStations);
        console.log('Created stations.json with default data');
    }
    
    // Lines
    if (!readData('lines.json')) {
        const defaultLines = [
            { id: 'blue', name: 'Blue Line', color: '#0066CC', status: 'active' },
            { id: 'green', name: 'Green Line', color: '#00AA44', status: 'active' }
        ];
        writeData('lines.json', defaultLines);
        console.log('Created lines.json with default data');
    }
}

// Default Chennai Metro stations
function getDefaultStations() {
    return [
        // Blue Line - Wimco Nagar to Airport
        { id: 'WND', name: 'Wimco Nagar Depot', line: 'blue', order: 1, isInterchange: false, status: 'active' },
        { id: 'WIM', name: 'Wimco Nagar', line: 'blue', order: 2, isInterchange: false, status: 'active' },
        { id: 'TIR', name: 'Tiruvottiyur', line: 'blue', order: 3, isInterchange: false, status: 'active' },
        { id: 'TTC', name: 'Tiruvottiyur Theradi', line: 'blue', order: 4, isInterchange: false, status: 'active' },
        { id: 'KAL', name: 'Kaladipet', line: 'blue', order: 5, isInterchange: false, status: 'active' },
        { id: 'TON', name: 'Tondiarpet', line: 'blue', order: 6, isInterchange: false, status: 'active' },
        { id: 'WAS', name: 'Washermanpet', line: 'blue', order: 7, isInterchange: false, status: 'active' },
        { id: 'MAN', name: 'Mannadi', line: 'blue', order: 8, isInterchange: false, status: 'active' },
        { id: 'HIG', name: 'High Court', line: 'blue', order: 9, isInterchange: false, status: 'active' },
        { id: 'CCM', name: 'Chennai Central Metro', line: 'blue', order: 10, isInterchange: true, status: 'active' },
        { id: 'GOV', name: 'Government Estate', line: 'blue', order: 11, isInterchange: false, status: 'active' },
        { id: 'LIC', name: 'LIC', line: 'blue', order: 12, isInterchange: false, status: 'active' },
        { id: 'THP', name: 'Thousand Lights', line: 'blue', order: 13, isInterchange: false, status: 'active' },
        { id: 'AGM', name: 'AG-DMS', line: 'blue', order: 14, isInterchange: false, status: 'active' },
        { id: 'TEY', name: 'Teynampet', line: 'blue', order: 15, isInterchange: false, status: 'active' },
        { id: 'NAP', name: 'Nandanam', line: 'blue', order: 16, isInterchange: false, status: 'active' },
        { id: 'SID', name: 'Saidapet', line: 'blue', order: 17, isInterchange: false, status: 'active' },
        { id: 'LMT', name: 'Little Mount', line: 'blue', order: 18, isInterchange: false, status: 'active' },
        { id: 'GUI', name: 'Guindy', line: 'blue', order: 19, isInterchange: false, status: 'active' },
        { id: 'ALE', name: 'Alandur', line: 'blue', order: 20, isInterchange: true, status: 'active' },
        { id: 'NMM', name: 'Nanganallur Road', line: 'blue', order: 21, isInterchange: false, status: 'active' },
        { id: 'MED', name: 'Meenambakkam', line: 'blue', order: 22, isInterchange: false, status: 'active' },
        { id: 'AIR', name: 'Chennai Airport', line: 'blue', order: 23, isInterchange: false, status: 'active' },
        
        // Green Line - Central to St. Thomas Mount
        { id: 'CCP', name: 'Chennai Central', line: 'green', order: 1, isInterchange: true, status: 'active' },
        { id: 'EGM', name: 'Egmore', line: 'green', order: 2, isInterchange: false, status: 'active' },
        { id: 'NPT', name: 'Nehru Park', line: 'green', order: 3, isInterchange: false, status: 'active' },
        { id: 'KIL', name: 'Kilpauk', line: 'green', order: 4, isInterchange: false, status: 'active' },
        { id: 'PAC', name: 'Pachaiyappas College', line: 'green', order: 5, isInterchange: false, status: 'active' },
        { id: 'SHN', name: 'Shenoy Nagar', line: 'green', order: 6, isInterchange: false, status: 'active' },
        { id: 'ANN', name: 'Anna Nagar East', line: 'green', order: 7, isInterchange: false, status: 'active' },
        { id: 'ANT', name: 'Anna Nagar Tower', line: 'green', order: 8, isInterchange: false, status: 'active' },
        { id: 'TIK', name: 'Thirumangalam', line: 'green', order: 9, isInterchange: false, status: 'active' },
        { id: 'KOY', name: 'Koyambedu', line: 'green', order: 10, isInterchange: false, status: 'active' },
        { id: 'CMB', name: 'CMBT', line: 'green', order: 11, isInterchange: false, status: 'active' },
        { id: 'ARU', name: 'Arumbakkam', line: 'green', order: 12, isInterchange: false, status: 'active' },
        { id: 'VAD', name: 'Vadapalani', line: 'green', order: 13, isInterchange: false, status: 'active' },
        { id: 'ASK', name: 'Ashok Nagar', line: 'green', order: 14, isInterchange: false, status: 'active' },
        { id: 'EKT', name: 'Ekkattuthangal', line: 'green', order: 15, isInterchange: false, status: 'active' },
        { id: 'ALN', name: 'Alandur', line: 'green', order: 16, isInterchange: true, status: 'active' },
        { id: 'STM', name: 'St. Thomas Mount', line: 'green', order: 17, isInterchange: false, status: 'active' }
    ];
}

// ==================== AUTH MIDDLEWARE ====================

function authMiddleware(req, res, next) {
    const token = req.headers.authorization?.replace('Bearer ', '');
    if (!token) {
        return res.status(401).json({ error: 'No token provided' });
    }
    
    const sessions = readData('sessions.json') || {};
    const userId = sessions[token];
    
    if (!userId) {
        return res.status(401).json({ error: 'Invalid or expired token' });
    }
    
    const users = readData('users.json') || [];
    const user = users.find(u => u.id === userId);
    
    if (!user) {
        return res.status(401).json({ error: 'User not found' });
    }
    
    req.user = user;
    req.token = token;
    next();
}

// ==================== AUTH ROUTES ====================

// Register
app.post('/api/auth/register', (req, res) => {
    const { name, email, phone, password } = req.body;
    
    if (!name || !email || !password) {
        return res.status(400).json({ error: 'Name, email, and password are required' });
    }
    
    const users = readData('users.json') || [];
    
    // Check if email exists
    if (users.find(u => u.email === email)) {
        return res.status(400).json({ error: 'Email already registered' });
    }
    
    // Create user
    const user = {
        id: generateId(),
        name,
        email,
        phone: phone || '',
        password: hashPassword(password),
        role: 'user',
        createdAt: new Date().toISOString()
    };
    
    users.push(user);
    writeData('users.json', users);
    
    // Create session
    const token = generateToken();
    const sessions = readData('sessions.json') || {};
    sessions[token] = user.id;
    writeData('sessions.json', sessions);
    
    // Return user without password
    const { password: _, ...userWithoutPassword } = user;
    res.json({ user: userWithoutPassword, token });
});

// Login
app.post('/api/auth/login', (req, res) => {
    const { email, password } = req.body;
    
    if (!email || !password) {
        return res.status(400).json({ error: 'Email and password are required' });
    }
    
    const users = readData('users.json') || [];
    const user = users.find(u => u.email === email && u.password === hashPassword(password));
    
    if (!user) {
        return res.status(401).json({ error: 'Invalid email or password' });
    }
    
    // Create session
    const token = generateToken();
    const sessions = readData('sessions.json') || {};
    sessions[token] = user.id;
    writeData('sessions.json', sessions);
    
    // Return user without password
    const { password: _, ...userWithoutPassword } = user;
    res.json({ user: userWithoutPassword, token });
});

// Logout
app.post('/api/auth/logout', authMiddleware, (req, res) => {
    const sessions = readData('sessions.json') || {};
    delete sessions[req.token];
    writeData('sessions.json', sessions);
    res.json({ message: 'Logged out successfully' });
});

// Get current user
app.get('/api/auth/me', authMiddleware, (req, res) => {
    const { password: _, ...userWithoutPassword } = req.user;
    res.json(userWithoutPassword);
});

// ==================== USER ROUTES ====================

// Update profile
app.put('/api/users/profile', authMiddleware, (req, res) => {
    const { name, phone } = req.body;
    const users = readData('users.json') || [];
    const userIndex = users.findIndex(u => u.id === req.user.id);
    
    if (userIndex === -1) {
        return res.status(404).json({ error: 'User not found' });
    }
    
    if (name) users[userIndex].name = name;
    if (phone) users[userIndex].phone = phone;
    
    writeData('users.json', users);
    
    const { password: _, ...userWithoutPassword } = users[userIndex];
    res.json(userWithoutPassword);
});

// Change password
app.put('/api/users/password', authMiddleware, (req, res) => {
    const { currentPassword, newPassword } = req.body;
    
    if (!currentPassword || !newPassword) {
        return res.status(400).json({ error: 'Current and new password are required' });
    }
    
    const users = readData('users.json') || [];
    const userIndex = users.findIndex(u => u.id === req.user.id);
    
    if (users[userIndex].password !== hashPassword(currentPassword)) {
        return res.status(400).json({ error: 'Current password is incorrect' });
    }
    
    users[userIndex].password = hashPassword(newPassword);
    writeData('users.json', users);
    
    res.json({ message: 'Password changed successfully' });
});

// ==================== TICKET ROUTES ====================

// Get user tickets
app.get('/api/tickets', authMiddleware, (req, res) => {
    const tickets = readData('tickets.json') || [];
    const userTickets = tickets.filter(t => t.userId === req.user.id);
    res.json(userTickets);
});

// Book ticket
app.post('/api/tickets', authMiddleware, (req, res) => {
    const { fromStation, toStation, fare, route, paymentMethod } = req.body;
    
    if (!fromStation || !toStation || !fare) {
        return res.status(400).json({ error: 'From station, to station, and fare are required' });
    }
    
    const ticket = {
        id: generateId(),
        ticketNumber: 'CMRL' + Date.now().toString().slice(-8),
        userId: req.user.id,
        fromStation,
        toStation,
        fare,
        route: route || [],
        paymentMethod: paymentMethod || 'cash',
        status: 'active',
        bookedAt: new Date().toISOString(),
        validUntil: new Date(Date.now() + 24 * 60 * 60 * 1000).toISOString() // 24 hours
    };
    
    const tickets = readData('tickets.json') || [];
    tickets.push(ticket);
    writeData('tickets.json', tickets);
    
    res.json(ticket);
});

// Cancel ticket
app.put('/api/tickets/:id/cancel', authMiddleware, (req, res) => {
    const tickets = readData('tickets.json') || [];
    const ticketIndex = tickets.findIndex(t => t.id === req.params.id && t.userId === req.user.id);
    
    if (ticketIndex === -1) {
        return res.status(404).json({ error: 'Ticket not found' });
    }
    
    tickets[ticketIndex].status = 'cancelled';
    writeData('tickets.json', tickets);
    
    res.json(tickets[ticketIndex]);
});

// ==================== FAVORITES ROUTES ====================

// Get favorites
app.get('/api/favorites', authMiddleware, (req, res) => {
    const favorites = readData('favorites.json') || {};
    res.json(favorites[req.user.id] || []);
});

// Add favorite
app.post('/api/favorites', authMiddleware, (req, res) => {
    const { fromStation, toStation, name } = req.body;
    
    if (!fromStation || !toStation) {
        return res.status(400).json({ error: 'From and to stations are required' });
    }
    
    const favorites = readData('favorites.json') || {};
    if (!favorites[req.user.id]) {
        favorites[req.user.id] = [];
    }
    
    const favorite = {
        id: generateId(),
        fromStation,
        toStation,
        name: name || `${fromStation} → ${toStation}`,
        createdAt: new Date().toISOString()
    };
    
    favorites[req.user.id].push(favorite);
    writeData('favorites.json', favorites);
    
    res.json(favorite);
});

// Delete favorite
app.delete('/api/favorites/:id', authMiddleware, (req, res) => {
    const favorites = readData('favorites.json') || {};
    if (!favorites[req.user.id]) {
        return res.status(404).json({ error: 'Favorite not found' });
    }
    
    favorites[req.user.id] = favorites[req.user.id].filter(f => f.id !== req.params.id);
    writeData('favorites.json', favorites);
    
    res.json({ message: 'Favorite deleted' });
});

// ==================== STATIONS ROUTES ====================

// Get all stations
app.get('/api/stations', (req, res) => {
    const stations = readData('stations.json') || [];
    res.json(stations);
});

// Add station (admin)
app.post('/api/stations', (req, res) => {
    const { id, name, line, order, isInterchange } = req.body;
    
    if (!id || !name || !line || !order) {
        return res.status(400).json({ error: 'ID, name, line, and order are required' });
    }
    
    const stations = readData('stations.json') || [];
    
    if (stations.find(s => s.id === id)) {
        return res.status(400).json({ error: 'Station ID already exists' });
    }
    
    const station = {
        id,
        name,
        line,
        order: parseInt(order),
        isInterchange: isInterchange || false,
        status: 'active'
    };
    
    stations.push(station);
    writeData('stations.json', stations);
    
    res.json(station);
});

// Update station
app.put('/api/stations/:id', (req, res) => {
    const { name, line, order, isInterchange, status } = req.body;
    const stations = readData('stations.json') || [];
    const stationIndex = stations.findIndex(s => s.id === req.params.id);
    
    if (stationIndex === -1) {
        return res.status(404).json({ error: 'Station not found' });
    }
    
    if (name) stations[stationIndex].name = name;
    if (line) stations[stationIndex].line = line;
    if (order) stations[stationIndex].order = parseInt(order);
    if (typeof isInterchange === 'boolean') stations[stationIndex].isInterchange = isInterchange;
    if (status) stations[stationIndex].status = status;
    
    writeData('stations.json', stations);
    res.json(stations[stationIndex]);
});

// Delete station
app.delete('/api/stations/:id', (req, res) => {
    const stations = readData('stations.json') || [];
    const filteredStations = stations.filter(s => s.id !== req.params.id);
    
    if (filteredStations.length === stations.length) {
        return res.status(404).json({ error: 'Station not found' });
    }
    
    writeData('stations.json', filteredStations);
    res.json({ message: 'Station deleted' });
});

// ==================== LINES ROUTES ====================

// Get all lines
app.get('/api/lines', (req, res) => {
    const lines = readData('lines.json') || [];
    res.json(lines);
});

// Add line
app.post('/api/lines', (req, res) => {
    const { id, name, color } = req.body;
    
    if (!id || !name || !color) {
        return res.status(400).json({ error: 'ID, name, and color are required' });
    }
    
    const lines = readData('lines.json') || [];
    
    if (lines.find(l => l.id === id)) {
        return res.status(400).json({ error: 'Line ID already exists' });
    }
    
    const line = { id, name, color, status: 'active' };
    lines.push(line);
    writeData('lines.json', lines);
    
    res.json(line);
});

// Update line
app.put('/api/lines/:id', (req, res) => {
    const { name, color, status } = req.body;
    const lines = readData('lines.json') || [];
    const lineIndex = lines.findIndex(l => l.id === req.params.id);
    
    if (lineIndex === -1) {
        return res.status(404).json({ error: 'Line not found' });
    }
    
    if (name) lines[lineIndex].name = name;
    if (color) lines[lineIndex].color = color;
    if (status) lines[lineIndex].status = status;
    
    writeData('lines.json', lines);
    res.json(lines[lineIndex]);
});

// Delete line
app.delete('/api/lines/:id', (req, res) => {
    const lines = readData('lines.json') || [];
    const filteredLines = lines.filter(l => l.id !== req.params.id);
    
    if (filteredLines.length === lines.length) {
        return res.status(404).json({ error: 'Line not found' });
    }
    
    writeData('lines.json', filteredLines);
    res.json({ message: 'Line deleted' });
});

// ==================== STATS ROUTE ====================

app.get('/api/stats', (req, res) => {
    const stations = readData('stations.json') || [];
    const lines = readData('lines.json') || [];
    const users = readData('users.json') || [];
    const tickets = readData('tickets.json') || [];
    
    res.json({
        totalStations: stations.length,
        activeStations: stations.filter(s => s.status === 'active').length,
        totalLines: lines.length,
        totalUsers: users.length,
        totalTickets: tickets.length,
        activeTickets: tickets.filter(t => t.status === 'active').length
    });
});

// ==================== START SERVER ====================

initializeData();

app.listen(PORT, () => {
    console.log('');
    console.log('╔══════════════════════════════════════════════════════════╗');
    console.log('║                                                          ║');
    console.log('║   🚇 Chennai Metro Rail - Offline Backend Server 🚇      ║');
    console.log('║                                                          ║');
    console.log('╠══════════════════════════════════════════════════════════╣');
    console.log(`║   Server running at: http://localhost:${PORT}              ║`);
    console.log('║   Data stored in: ./data/ folder                         ║');
    console.log('║                                                          ║');
    console.log('║   Copy entire folder to move data to another system!     ║');
    console.log('║                                                          ║');
    console.log('╚══════════════════════════════════════════════════════════╝');
    console.log('');
});
