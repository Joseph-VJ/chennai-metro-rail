/**
 * Chennai Metro Rail - Main Application Controller
 * Handles UI interactions, panel switching, and user workflows
 */

const MetroApp = (function() {
    // State
    let currentPanel = 'public';
    let currentTab = {};
    let isLoggedIn = false;
    let currentUser = null;
    let timeInterval = null;

    // DOM Cache
    const DOM = {};

    // Initialize application
    async function init() {
        console.log('Chennai Metro Rail Management System - Initializing...');
        
        // Cache DOM elements
        cacheDOMElements();
        
        // Initialize data
        MetroData.initializeData();
        
        // Setup login screen event listeners first
        setupLoginScreenListeners();
        
        // Check for existing login and show appropriate screen
        const loggedIn = await checkExistingLogin();
        
        if (loggedIn) {
            // User is logged in, show main app
            showMainApp();
        } else {
            // Show login screen
            showLoginScreen();
        }
        
        // Setup event listeners
        setupEventListeners();
        
        // Setup quick start guide
        setupQuickStartGuide();

        // Initialize panels
        initializePanels();
        
        // Start live time update
        startLiveTime();
        
        // Update metro status
        updateMetroStatus();
        
        console.log('Application initialized successfully');
    }

    // Show login screen
    function showLoginScreen() {
        const loginScreen = document.getElementById('loginScreen');
        const appWrapper = document.querySelector('.app-wrapper');
        
        if (loginScreen) loginScreen.style.display = 'flex';
        if (appWrapper) appWrapper.style.display = 'none';
    }

    // Show main application
    function showMainApp() {
        const loginScreen = document.getElementById('loginScreen');
        const appWrapper = document.querySelector('.app-wrapper');
        
        if (loginScreen) loginScreen.style.display = 'none';
        if (appWrapper) appWrapper.style.display = 'block';
        
        // Show initial panel
        showPanel('public');
    }

    // Setup login screen event listeners
    function setupLoginScreenListeners() {
        // User type selector buttons
        const userTypeBtns = document.querySelectorAll('.user-type-btn');
        userTypeBtns.forEach(btn => {
            btn.addEventListener('click', () => {
                // Toggle active state
                userTypeBtns.forEach(b => b.classList.remove('active'));
                btn.classList.add('active');
                
                // Show/hide guest option based on user type
                const guestSection = document.getElementById('guestLoginSection');
                if (guestSection) {
                    guestSection.style.display = btn.dataset.type === 'passenger' ? 'block' : 'none';
                }
            });
        });
        
        // Login screen form submission
        const loginScreenForm = document.getElementById('loginScreenForm');
        if (loginScreenForm) {
            loginScreenForm.addEventListener('submit', handleLoginScreenSubmit);
        }
        
        // Register button on login screen
        const registerBtn = document.getElementById('loginScreenRegisterBtn');
        if (registerBtn) {
            registerBtn.addEventListener('click', () => {
                showMainApp();
                setTimeout(() => openModal('registerModal'), 100);
            });
        }
        
        // Continue as Guest button
        const guestBtn = document.getElementById('continueAsGuestBtn');
        if (guestBtn) {
            guestBtn.addEventListener('click', handleGuestLogin);
        }
    }
    
    // Handle guest login
    function handleGuestLogin() {
        // Set guest user state
        currentUser = {
            id: 'guest',
            name: 'Guest User',
            email: null,
            role: 'guest',
            isGuest: true
        };
        isLoggedIn = false; // Guest is not fully logged in
        
        showToast('Welcome! Browsing as Guest', 'info');
        showMainApp();
        
        // Update UI for guest mode
        updateUIForGuest();
    }
    
    // Update UI for guest user
    function updateUIForGuest() {
        // Show logged-out UI elements
        document.querySelectorAll('.logged-out-only').forEach(el => el.style.display = '');
        document.querySelectorAll('.logged-in-only').forEach(el => el.style.display = 'none');
        document.querySelectorAll('.admin-only').forEach(el => el.style.display = 'none');
        
        // Update user panel welcome message if exists
        const welcomeName = document.getElementById('welcomeName');
        if (welcomeName) {
            welcomeName.textContent = 'Guest';
        }
    }

    // Handle login screen form submission
    async function handleLoginScreenSubmit(e) {
        e.preventDefault();
        
        const form = e.target;
        const email = form.elements['email'].value;
        const password = form.elements['password'].value;
        const selectedType = document.querySelector('.user-type-btn.active')?.dataset.type || 'passenger';
        
        try {
            // Try API first (if server is running)
            const serverRunning = await API.checkServer();
            
            if (serverRunning) {
                const user = await API.login(email, password);
                currentUser = user;
                isLoggedIn = true;
                
                // Check if admin login and user has admin role
                if (selectedType === 'admin' && user.role !== 'admin') {
                    showToast('Access denied. Admin privileges required.', 'error');
                    return;
                }
                
                showToast('Login successful', 'success');
                updateUIForLogin();
                showMainApp();
                
                // If admin, show admin panel
                if (selectedType === 'admin' && user.role === 'admin') {
                    showPanel('admin');
                }
            } else {
                // Fallback to localStorage
                const user = await MetroData.loginUser(email, password);
                currentUser = user;
                isLoggedIn = true;
                
                // Check if admin login and user has admin role
                if (selectedType === 'admin' && user.role !== 'admin') {
                    showToast('Access denied. Admin privileges required.', 'error');
                    return;
                }
                
                showToast('Login successful (offline mode)', 'success');
                updateUIForLogin();
                showMainApp();
                
                // If admin, show admin panel
                if (selectedType === 'admin' && user.role === 'admin') {
                    showPanel('admin');
                }
            }
        } catch (error) {
            showToast(error.message, 'error');
        }
    }

    // Start live time updates
    function startLiveTime() {
        updateTime();
        timeInterval = setInterval(updateTime, 1000);
    }

    // Update current time display
    function updateTime() {
        const timeEl = document.getElementById('currentTime');
        if (timeEl) {
            const now = new Date();
            const hours = now.getHours().toString().padStart(2, '0');
            const minutes = now.getMinutes().toString().padStart(2, '0');
            timeEl.textContent = `${hours}:${minutes}`;
        }
    }

    // Update metro status based on time
    function updateMetroStatus() {
        const statusEl = document.getElementById('metroStatus');
        if (statusEl) {
            const now = new Date();
            const hour = now.getHours();
            const day = now.getDay();
            
            let isOperating = true;
            let message = 'All Lines Operating Normally';
            let icon = 'fa-check-circle';
            let className = '';
            
            // Check if metro is operating
            if (day === 0) { // Sunday
                if (hour < 8 || hour >= 22) {
                    isOperating = false;
                    message = 'Metro Closed (Sun: 8AM-10PM)';
                    icon = 'fa-moon';
                    className = 'closed';
                }
            } else {
                if (hour < 5 || hour >= 23) {
                    isOperating = false;
                    message = 'Metro Closed (5AM-11PM)';
                    icon = 'fa-moon';
                    className = 'closed';
                }
            }
            
            statusEl.innerHTML = `<i class="fas ${icon}"></i><span>${message}</span>`;
            statusEl.className = `metro-status ${className}`;
        }
    }

    // Cache frequently used DOM elements
    function cacheDOMElements() {
        // Panels
        DOM.publicPanel = document.getElementById('publicPanel');
        DOM.userPanel = document.getElementById('userPanel');
        DOM.adminPanel = document.getElementById('adminPanel');
        
        // Panel buttons
        DOM.panelBtns = document.querySelectorAll('.panel-btn');
        
        // Navigation
        DOM.mobileMenuBtn = document.querySelector('.mobile-menu-btn');
        DOM.mobileMenu = document.querySelector('.mobile-menu');
        DOM.mobileMenuLinks = document.querySelectorAll('.mobile-menu-link');
        DOM.navLinks = document.querySelector('.nav-links');
        
        // Journey Planner
        DOM.fromStation = document.getElementById('fromStation');
        DOM.toStation = document.getElementById('toStation');
        DOM.swapBtn = document.getElementById('swapStations');
        DOM.planJourneyBtn = document.getElementById('planJourneyBtn');
        DOM.routeResult = document.getElementById('routeResult');
        
        // Modals
        DOM.addStationModal = document.getElementById('addStationModal');
        DOM.editStationModal = document.getElementById('editStationModal');
        DOM.addLineModal = document.getElementById('addLineModal');
        DOM.editLineModal = document.getElementById('editLineModal');
        DOM.loginModal = document.getElementById('loginModal');
        DOM.registerModal = document.getElementById('registerModal');
        
        // Toast
        DOM.toastContainer = document.getElementById('toastContainer');
    }

    // Setup all event listeners
    function setupEventListeners() {
        // Quick action buttons (both original and friendly)
        document.querySelectorAll('.quick-action-btn, .friendly-btn').forEach(btn => {
            btn.addEventListener('click', () => {
                const action = btn.dataset.action;
                handleQuickAction(action);
            });
        });
        
        // Panel switching - buttons
        DOM.panelBtns.forEach(btn => {
            btn.addEventListener('click', () => {
                const panel = btn.dataset.panel;
                showPanel(panel);
            });
        });
        
        // Panel switching - nav links
        document.querySelectorAll('.nav-link').forEach(link => {
            link.addEventListener('click', (e) => {
                e.preventDefault();
                const panel = link.dataset.panel;
                showPanel(panel);
                
                // Update nav links
                document.querySelectorAll('.nav-link').forEach(l => l.classList.remove('active'));
                link.classList.add('active');
            });
        });
        
        // Bottom navigation
        document.querySelectorAll('.bottom-nav-item').forEach(btn => {
            btn.addEventListener('click', (e) => {
                e.preventDefault();
                const panel = btn.dataset.panel;
                const tab = btn.dataset.tab;
                
                showPanel(panel);
                
                if (tab) {
                    const tabGroup = document.querySelector(`#${panel}Panel .tabs`);
                    if (tabGroup) {
                        switchTab(tabGroup, tab);
                    }
                }
                
                // Update bottom nav
                document.querySelectorAll('.bottom-nav-item').forEach(b => b.classList.remove('active'));
                btn.classList.add('active');
            });
        });
        
        // Mobile menu
        if (DOM.mobileMenuBtn) {
            DOM.mobileMenuBtn.addEventListener('click', toggleMobileMenu);
        }
        
        // Mobile menu links
        DOM.mobileMenuLinks.forEach(link => {
            link.addEventListener('click', (e) => {
                e.preventDefault();
                const panelId = link.dataset.panel;
                showPanel(panelId);
                
                // Update active state
                DOM.mobileMenuLinks.forEach(l => l.classList.remove('active'));
                link.classList.add('active');
                
                // Close mobile menu
                if (DOM.mobileMenu) {
                    DOM.mobileMenu.classList.remove('active');
                }
            });
        });
        
        // Tab navigation
        document.querySelectorAll('.tab-btn').forEach(btn => {
            btn.addEventListener('click', (e) => {
                const tabId = btn.dataset.tab;
                const tabGroup = btn.closest('.tabs');
                switchTab(tabGroup, tabId);
            });
        });
        
        // Journey planner
        if (DOM.swapBtn) {
            DOM.swapBtn.addEventListener('click', swapStations);
        }
        
        if (DOM.planJourneyBtn) {
            DOM.planJourneyBtn.addEventListener('click', planJourney);
        }
        
        // Modal close buttons
        document.querySelectorAll('.modal-close, .modal-cancel').forEach(btn => {
            btn.addEventListener('click', closeAllModals);
        });
        
        // Modal backdrop click to close
        document.querySelectorAll('.modal').forEach(modal => {
            modal.addEventListener('click', (e) => {
                if (e.target === modal) {
                    closeAllModals();
                }
            });
        });
        
        // Popular routes quick selection
        document.querySelectorAll('.popular-route-btn').forEach(btn => {
            btn.addEventListener('click', () => {
                const fromId = btn.dataset.from;
                const toId = btn.dataset.to;
                if (DOM.fromStation) DOM.fromStation.value = fromId;
                if (DOM.toStation) DOM.toStation.value = toId;
                updateStepHelper();
                planJourney();
            });
        });
        
        // Step helper updates when selecting stations
        if (DOM.fromStation) {
            DOM.fromStation.addEventListener('change', updateStepHelper);
        }
        if (DOM.toStation) {
            DOM.toStation.addEventListener('change', updateStepHelper);
        }
        
        // Admin actions
        setupAdminEventListeners();
        
        // User actions
        setupUserEventListeners();
        
        // Forms
        setupFormListeners();
        
        // Keyboard shortcuts
        document.addEventListener('keydown', handleKeyboardShortcuts);
    }

    // Setup admin panel event listeners
    function setupAdminEventListeners() {
        // Add Station button
        const addStationBtn = document.getElementById('addStationBtn');
        if (addStationBtn) {
            addStationBtn.addEventListener('click', () => openModal('addStationModal'));
        }
        
        // Add Line button
        const addLineBtn = document.getElementById('addLineBtn');
        if (addLineBtn) {
            addLineBtn.addEventListener('click', () => openModal('addLineModal'));
        }
        
        // Reset data button
        const resetDataBtn = document.getElementById('resetDataBtn');
        if (resetDataBtn) {
            resetDataBtn.addEventListener('click', resetDataConfirm);
        }
        
        // Export data button
        const exportDataBtn = document.getElementById('exportDataBtn');
        if (exportDataBtn) {
            exportDataBtn.addEventListener('click', exportData);
        }
        
        // Import data button
        const importDataBtn = document.getElementById('importDataBtn');
        if (importDataBtn) {
            importDataBtn.addEventListener('click', importData);
        }
    }

    // Handle quick action buttons
    function handleQuickAction(action) {
        switch (action) {
            case 'journey':
                showPanel('public');
                switchTab(document.querySelector('#publicPanel .tabs'), 'journeyPlanner');
                // Focus on from station after a short delay
                setTimeout(() => DOM.fromStation?.focus(), 100);
                break;
            case 'mytickets':
                showPanel('user');
                if (isLoggedIn) {
                    switchTab(document.querySelector('#userPanel .tabs'), 'ticketsTab');
                } else {
                    showToast('Login to view your tickets', 'info');
                    openModal('loginModal');
                }
                break;
            case 'fares':
                showPanel('public');
                switchTab(document.querySelector('#publicPanel .tabs'), 'faresTab');
                break;
            case 'timings':
                showPanel('public');
                switchTab(document.querySelector('#publicPanel .tabs'), 'infoTab');
                showToast('Metro runs from 5 AM to 11 PM daily', 'info');
                break;
            case 'map':
                showPanel('public');
                switchTab(document.querySelector('#publicPanel .tabs'), 'stationsTab');
                break;
            case 'recharge':
                showToast('Visit any metro station to recharge your card', 'info');
                break;
            case 'alerts':
                updateMetroStatus();
                showToast('No service alerts at this time', 'success');
                break;
        }
    }

    // Export data
    function exportData() {
        const data = {
            stations: MetroData.getStations(),
            lines: MetroData.getLines(),
            exportDate: new Date().toISOString()
        };
        
        const blob = new Blob([JSON.stringify(data, null, 2)], { type: 'application/json' });
        const url = URL.createObjectURL(blob);
        const a = document.createElement('a');
        a.href = url;
        a.download = `chennai-metro-backup-${new Date().toISOString().split('T')[0]}.json`;
        a.click();
        URL.revokeObjectURL(url);
        
        showToast('Data exported successfully!', 'success');
    }

    // Import data
    function importData() {
        const input = document.createElement('input');
        input.type = 'file';
        input.accept = '.json';
        input.onchange = (e) => {
            const file = e.target.files[0];
            if (file) {
                const reader = new FileReader();
                reader.onload = (event) => {
                    try {
                        const data = JSON.parse(event.target.result);
                        if (data.stations && data.lines) {
                            // Import stations
                            localStorage.setItem(MetroData.STORAGE_KEYS.STATIONS, JSON.stringify(data.stations));
                            // Import lines
                            localStorage.setItem(MetroData.STORAGE_KEYS.LINES, JSON.stringify(data.lines));
                            
                            showToast('Data imported successfully! Refreshing...', 'success');
                            
                            // Refresh UI
                            setTimeout(() => {
                                initializePanels();
                            }, 500);
                        } else {
                            showToast('Invalid backup file format', 'error');
                        }
                    } catch (err) {
                        showToast('Error reading backup file', 'error');
                    }
                };
                reader.readAsText(file);
            }
        };
        input.click();
    }

    // Setup user panel event listeners
    function setupUserEventListeners() {
        // Login button
        const loginBtn = document.getElementById('loginBtn');
        if (loginBtn) {
            loginBtn.addEventListener('click', () => openModal('loginModal'));
        }
        
        // Register button
        const registerBtn = document.getElementById('registerBtn');
        if (registerBtn) {
            registerBtn.addEventListener('click', () => openModal('registerModal'));
        }
        
        // Switch to register from login modal
        const switchToRegister = document.getElementById('switchToRegister');
        if (switchToRegister) {
            switchToRegister.addEventListener('click', (e) => {
                e.preventDefault();
                closeAllModals();
                openModal('registerModal');
            });
        }
        
        // Switch to login from register modal
        const switchToLogin = document.getElementById('switchToLogin');
        if (switchToLogin) {
            switchToLogin.addEventListener('click', (e) => {
                e.preventDefault();
                closeAllModals();
                openModal('loginModal');
            });
        }
        
        // Logout button
        const logoutBtn = document.getElementById('logoutBtn');
        if (logoutBtn) {
            logoutBtn.addEventListener('click', logout);
        }
        
        // Add to favorites
        const addFavoriteBtn = document.getElementById('addFavoriteBtn');
        if (addFavoriteBtn) {
            addFavoriteBtn.addEventListener('click', addCurrentRouteToFavorites);
        }
        
        // Password strength indicator
        const registerPassword = document.getElementById('registerPassword');
        if (registerPassword) {
            registerPassword.addEventListener('input', updatePasswordStrength);
        }
        
        // Forgot password link
        const forgotLink = document.querySelector('.forgot-link');
        if (forgotLink) {
            forgotLink.addEventListener('click', (e) => {
                e.preventDefault();
                showToast('Password reset functionality - Please contact support at 1860-425-1515', 'info');
            });
        }
    }

    // Setup form submission listeners
    function setupFormListeners() {
        // Add Station Form
        const addStationForm = document.getElementById('addStationForm');
        if (addStationForm) {
            addStationForm.addEventListener('submit', handleAddStation);
        }
        
        // Edit Station Form
        const editStationForm = document.getElementById('editStationForm');
        if (editStationForm) {
            editStationForm.addEventListener('submit', handleEditStation);
        }
        
        // Add Line Form
        const addLineForm = document.getElementById('addLineForm');
        if (addLineForm) {
            addLineForm.addEventListener('submit', handleAddLine);
        }
        
        // Edit Line Form
        const editLineForm = document.getElementById('editLineForm');
        if (editLineForm) {
            editLineForm.addEventListener('submit', handleEditLine);
        }
        
        // Login Form
        const loginForm = document.getElementById('loginForm');
        if (loginForm) {
            loginForm.addEventListener('submit', handleLogin);
        }
        
        // Register Form
        const registerForm = document.getElementById('registerForm');
        if (registerForm) {
            registerForm.addEventListener('submit', handleRegister);
        }
        
        // Profile Form
        const profileForm = document.getElementById('profileForm');
        if (profileForm) {
            profileForm.addEventListener('submit', handleProfileUpdate);
        }
        
        // Book Ticket Form
        const bookTicketForm = document.getElementById('bookTicketForm');
        if (bookTicketForm) {
            bookTicketForm.addEventListener('submit', handleBookTicket);
        }
    }

    // Panel switching
    function showPanel(panelName) {
        currentPanel = panelName;
        
        // Update panel buttons
        DOM.panelBtns.forEach(btn => {
            btn.classList.toggle('active', btn.dataset.panel === panelName);
        });
        
        // Hide all panels
        document.querySelectorAll('.panel').forEach(panel => {
            panel.classList.remove('active');
        });
        
        // Show selected panel
        const panel = document.getElementById(panelName + 'Panel');
        if (panel) {
            panel.classList.add('active');
        }
        
        // Refresh panel content
        refreshPanelContent(panelName);
        
        // Close mobile menu
        if (DOM.navLinks) {
            DOM.navLinks.classList.remove('active');
        }
    }

    // Initialize all panels
    function initializePanels() {
        populateStationDropdowns();
        populateStationsList();
        populateLinesList();
        populateFareChart();
        populateAdminTables();
        refreshStatistics();
    }

    // Refresh panel content
    function refreshPanelContent(panelName) {
        switch(panelName) {
            case 'public':
                populateStationDropdowns();
                break;
            case 'user':
                if (isLoggedIn) {
                    refreshUserTickets();
                    refreshUserFavorites();
                    populateUserProfile();
                }
                break;
            case 'admin':
                populateAdminTables();
                refreshStatistics();
                break;
        }
    }

    // Tab switching
    function switchTab(tabGroup, tabId) {
        if (!tabGroup) return;
        
        // Update tab buttons
        tabGroup.querySelectorAll('.tab-btn').forEach(btn => {
            btn.classList.toggle('active', btn.dataset.tab === tabId);
        });
        
        // Find parent panel
        const panel = tabGroup.closest('.panel');
        if (!panel) return;
        
        // Hide all tab contents in this panel
        panel.querySelectorAll('.tab-content').forEach(content => {
            content.classList.remove('active');
        });
        
        // Show selected tab content
        const tabContent = panel.querySelector(`#${tabId}`);
        if (tabContent) {
            tabContent.classList.add('active');
        }
    }

    // Mobile menu toggle
    function toggleMobileMenu() {
        if (DOM.mobileMenu) {
            DOM.mobileMenu.classList.toggle('active');
        }
    }

    // ========== Journey Planner ==========

    // Populate station dropdowns
    function populateStationDropdowns() {
        const stations = MetroData.getActiveStations();
        const lines = MetroData.getActiveLines();
        
        const dropdowns = document.querySelectorAll('.station-select');
        
        dropdowns.forEach(select => {
            const currentValue = select.value;
            select.innerHTML = '<option value="">Select Station</option>';
            
            lines.forEach(line => {
                const lineStations = stations
                    .filter(s => s.line === line.id)
                    .sort((a, b) => a.order - b.order);
                
                if (lineStations.length > 0) {
                    const optgroup = document.createElement('optgroup');
                    optgroup.label = line.name;
                    
                    lineStations.forEach(station => {
                        const option = document.createElement('option');
                        option.value = station.id;
                        option.textContent = station.name;
                        if (station.isInterchange) {
                            option.textContent += ' ⇆';
                        }
                        optgroup.appendChild(option);
                    });
                    
                    select.appendChild(optgroup);
                }
            });
            
            // Restore value if still valid
            if (currentValue && stations.find(s => s.id === currentValue)) {
                select.value = currentValue;
            }
        });
    }

    // Swap from/to stations
    function swapStations() {
        if (DOM.fromStation && DOM.toStation) {
            const temp = DOM.fromStation.value;
            DOM.fromStation.value = DOM.toStation.value;
            DOM.toStation.value = temp;
            updateStepHelper();
        }
    }
    
    // Update the step helper UI based on selection state
    function updateStepHelper() {
        const step1 = document.querySelector('.step-helper-item[data-step="1"]');
        const step2 = document.querySelector('.step-helper-item[data-step="2"]');
        const step3 = document.querySelector('.step-helper-item[data-step="3"]');
        
        if (!step1 || !step2 || !step3) return;
        
        const fromSelected = DOM.fromStation?.value;
        const toSelected = DOM.toStation?.value;
        
        // Reset all steps
        [step1, step2, step3].forEach(step => {
            step.classList.remove('active', 'completed');
        });
        
        if (!fromSelected && !toSelected) {
            // Nothing selected - step 1 active
            step1.classList.add('active');
        } else if (fromSelected && !toSelected) {
            // From selected - step 1 completed, step 2 active
            step1.classList.add('completed');
            step2.classList.add('active');
        } else if (fromSelected && toSelected) {
            // Both selected - steps 1 & 2 completed, step 3 active
            step1.classList.add('completed');
            step2.classList.add('completed');
            step3.classList.add('active');
        }
    }

    // Plan journey
    function planJourney() {
        const fromId = DOM.fromStation?.value;
        const toId = DOM.toStation?.value;
        
        if (!fromId || !toId) {
            showToast('Please select both stations', 'error');
            return;
        }
        
        if (fromId === toId) {
            showToast('Please select different stations', 'error');
            return;
        }
        
        // Show loading state
        DOM.routeResult.innerHTML = '<div class="loading-route"><i class="fas fa-spinner fa-spin"></i> Finding best route...</div>';
        
        const route = MetroGraph.findShortestPath(fromId, toId);
        
        if (!route.found) {
            showToast('No route found', 'error');
            DOM.routeResult.innerHTML = '<p class="no-result"><i class="fas fa-exclamation-circle"></i> No route found between selected stations.</p>';
            return;
        }
        
        displayRouteResult(route);
        
        // Scroll to result on mobile
        setTimeout(() => {
            DOM.routeResult.scrollIntoView({ behavior: 'smooth', block: 'start' });
        }, 100);
    }

    // Display route result
    function displayRouteResult(route) {
        const passengerType = document.getElementById('passengerType')?.value || 'adult';
        const paymentMethod = document.getElementById('paymentMethod')?.value || 'cash';
        
        const fareInfo = MetroFare.calculateFare(route, { passengerType, paymentMethod });
        
        const fromStation = MetroData.getStationById(route.path[0]);
        const toStation = MetroData.getStationById(route.path[route.path.length - 1]);
        
        let html = `
            <div class="route-summary">
                <div class="route-header">
                    <h3><i class="fas fa-check-circle" style="color: #28a745;"></i> Route Found!</h3>
                    <div class="route-endpoints">
                        <span class="from-name">${fromStation.name}</span>
                        <i class="fas fa-arrow-right"></i>
                        <span class="to-name">${toStation.name}</span>
                    </div>
                </div>
                
                <div class="route-quick-info">
                    <div class="info-item">
                        <i class="fas fa-subway"></i>
                        <span>${route.stationCount} stops</span>
                    </div>
                    <div class="info-item">
                        <i class="fas fa-road"></i>
                        <span>${route.distance} km</span>
                    </div>
                    <div class="info-item">
                        <i class="fas fa-clock"></i>
                        <span>~${route.estimatedTime} min</span>
                    </div>
                </div>
                
                <div class="route-fare-box">
                    <div class="fare-label">Ticket Fare</div>
                    <div class="fare-amount">${MetroFare.formatFare(fareInfo.singleFare)}</div>
                    <div class="fare-type">${fareInfo.paymentMethod}</div>
                    ${paymentMethod === 'cash' ? '<div class="fare-tip"><i class="fas fa-lightbulb"></i> Use Metro Card to save 20%!</div>' : ''}
                </div>
                
                <div class="route-path">
                    <div class="path-header"><i class="fas fa-route"></i> Journey Details</div>
        `;
        
        route.segments.forEach((segment, index) => {
            const lineInfo = segment.lineInfo || { name: 'Transfer', color: '#888' };
            
            html += `
                <div class="route-segment">
                    <div class="segment-line" style="background-color: ${lineInfo.color || '#888'}">
                        ${segment.isInterchange ? '⇆ Change Here' : lineInfo.name}
                    </div>
                    <div class="segment-stations">
            `;
            
            segment.stations.forEach((station, sIndex) => {
                const isFirst = sIndex === 0;
                const isLast = sIndex === segment.stations.length - 1;
                const isInterchange = station.isInterchange;
                
                html += `
                    <div class="station-stop ${isFirst ? 'first' : ''} ${isLast ? 'last' : ''} ${isInterchange ? 'interchange' : ''}">
                        <span class="station-dot"></span>
                        <span class="station-name">${station.name}</span>
                        ${isInterchange ? '<span class="interchange-badge">Change Line</span>' : ''}
                    </div>
                `;
            });
            
            html += `
                    </div>
                </div>
            `;
        });
        
        html += `
                </div>
                
                <div class="route-actions">
                    <button class="btn btn-primary btn-lg btn-book" id="bookTicketBtn">
                        <i class="fas fa-ticket-alt"></i> 
                        Book Ticket - ${MetroFare.formatFare(fareInfo.singleFare)}
                    </button>
                    ${isLoggedIn ? '<button class="btn btn-outline" id="addToFavoritesBtn"><i class="fas fa-heart"></i> Save Route</button>' : '<button class="btn btn-outline" id="loginToSaveBtn"><i class="fas fa-heart"></i> Login to Save</button>'}
                </div>
            </div>
        `;
        
        DOM.routeResult.innerHTML = html;
        DOM.routeResult.classList.add('active');
        
        // Add event listeners for new buttons
        const addToFavoritesBtn = document.getElementById('addToFavoritesBtn');
        if (addToFavoritesBtn) {
            addToFavoritesBtn.addEventListener('click', () => {
                addRouteToFavorites(route);
            });
        }
        
        const loginToSaveBtn = document.getElementById('loginToSaveBtn');
        if (loginToSaveBtn) {
            loginToSaveBtn.addEventListener('click', () => {
                openModal('loginModal');
            });
        }
        
        const bookTicketBtn = document.getElementById('bookTicketBtn');
        if (bookTicketBtn) {
            bookTicketBtn.addEventListener('click', () => {
                bookTicket(route, fareInfo);
            });
        }
    }

    // ========== Stations & Lines Display ==========

    // Populate stations list
    function populateStationsList() {
        const container = document.getElementById('stationsList');
        if (!container) return;
        
        const stations = MetroData.getActiveStations();
        const lines = MetroData.getActiveLines();
        
        let html = '';
        
        lines.forEach(line => {
            const lineStations = stations
                .filter(s => s.line === line.id)
                .sort((a, b) => a.order - b.order);
            
            html += `
                <div class="line-section">
                    <h3 class="line-header" style="border-left: 4px solid ${line.color}">
                        ${line.name}
                        <span class="station-count">${lineStations.length} stations</span>
                    </h3>
                    <div class="stations-grid">
            `;
            
            lineStations.forEach(station => {
                html += `
                    <div class="station-card ${station.isInterchange ? 'interchange' : ''}">
                        <div class="station-name">${station.name}</div>
                        ${station.isInterchange ? '<span class="interchange-badge">Interchange</span>' : ''}
                    </div>
                `;
            });
            
            html += `
                    </div>
                </div>
            `;
        });
        
        container.innerHTML = html;
    }

    // Populate lines list
    function populateLinesList() {
        const container = document.getElementById('linesList');
        if (!container) return;
        
        const lines = MetroData.getActiveLines();
        
        let html = '';
        
        lines.forEach(line => {
            html += `
                <div class="line-card" style="border-top: 4px solid ${line.color}">
                    <div class="line-info">
                        <h3>${line.fullName || line.name}</h3>
                        <p class="line-route">${line.start} ↔ ${line.end}</p>
                    </div>
                    <div class="line-stats">
                        <div class="stat">
                            <span class="stat-value">${line.distance}</span>
                            <span class="stat-label">km</span>
                        </div>
                        <div class="stat">
                            <span class="stat-value">${line.stations}</span>
                            <span class="stat-label">Stations</span>
                        </div>
                    </div>
                    <div class="line-meta">
                        <p><i class="fas fa-clock"></i> ${line.operatingHours}</p>
                        <p><i class="fas fa-sync"></i> Every ${line.frequency}</p>
                    </div>
                </div>
            `;
        });
        
        container.innerHTML = html;
    }

    // Populate fare chart
    function populateFareChart() {
        const container = document.getElementById('fareChart');
        if (!container) return;
        
        const fareMatrix = MetroFare.getFareMatrix();
        
        let html = `
            <table class="fare-table">
                <thead>
                    <tr>
                        <th>Distance (km)</th>
                        <th>Cash/Token</th>
                        <th>Metro Card</th>
                        <th>Student</th>
                        <th>Senior</th>
                        <th>Child</th>
                    </tr>
                </thead>
                <tbody>
        `;
        
        fareMatrix.forEach(row => {
            html += `
                <tr>
                    <td>${row.distance}</td>
                    <td>₹${row.cashFare}</td>
                    <td>₹${row.cardFare}</td>
                    <td>₹${row.studentFare}</td>
                    <td>₹${row.seniorFare}</td>
                    <td>₹${row.childFare}</td>
                </tr>
            `;
        });
        
        html += `
                </tbody>
            </table>
            <div class="fare-notes">
                <p><strong>Metro Card:</strong> 20% discount on all fares</p>
                <p><strong>Student/Senior:</strong> 25% discount (valid ID required)</p>
                <p><strong>Child (5-12):</strong> 50% discount</p>
                <p><strong>Infant (&lt;5):</strong> Free travel</p>
            </div>
        `;
        
        container.innerHTML = html;
    }

    // ========== Admin Panel ==========

    // Populate admin tables
    function populateAdminTables() {
        populateAdminStationsTable();
        populateAdminLinesTable();
    }

    // Populate admin stations table
    function populateAdminStationsTable() {
        const container = document.getElementById('adminStationsTable');
        if (!container) return;
        
        const stations = MetroData.getAllStations();
        const lines = MetroData.getAllLines();
        
        let html = `
            <table class="admin-table">
                <thead>
                    <tr>
                        <th>ID</th>
                        <th>Name</th>
                        <th>Line</th>
                        <th>Order</th>
                        <th>Status</th>
                        <th>Actions</th>
                    </tr>
                </thead>
                <tbody>
        `;
        
        stations.forEach(station => {
            const line = lines.find(l => l.id === station.line);
            html += `
                <tr>
                    <td>${station.id}</td>
                    <td>${station.name} ${station.isInterchange ? '⇆' : ''}</td>
                    <td>
                        <span class="line-badge" style="background-color: ${line?.color || '#888'}">
                            ${line?.name || station.line}
                        </span>
                    </td>
                    <td>${station.order}</td>
                    <td>
                        <span class="status-badge ${station.isActive ? 'active' : 'inactive'}">
                            ${station.isActive ? 'Active' : 'Inactive'}
                        </span>
                    </td>
                    <td class="actions">
                        <button class="btn btn-sm btn-secondary" onclick="MetroApp.editStation('${station.id}')">
                            <i class="fas fa-edit"></i>
                        </button>
                        <button class="btn btn-sm ${station.isActive ? 'btn-warning' : 'btn-success'}" 
                                onclick="MetroApp.toggleStation('${station.id}')">
                            <i class="fas fa-${station.isActive ? 'pause' : 'play'}"></i>
                        </button>
                        <button class="btn btn-sm btn-danger" onclick="MetroApp.deleteStation('${station.id}')">
                            <i class="fas fa-trash"></i>
                        </button>
                    </td>
                </tr>
            `;
        });
        
        html += '</tbody></table>';
        container.innerHTML = html;
    }

    // Populate admin lines table
    function populateAdminLinesTable() {
        const container = document.getElementById('adminLinesTable');
        if (!container) return;
        
        const lines = MetroData.getAllLines();
        
        let html = `
            <table class="admin-table">
                <thead>
                    <tr>
                        <th>ID</th>
                        <th>Name</th>
                        <th>Route</th>
                        <th>Distance</th>
                        <th>Stations</th>
                        <th>Status</th>
                        <th>Actions</th>
                    </tr>
                </thead>
                <tbody>
        `;
        
        lines.forEach(line => {
            html += `
                <tr>
                    <td>
                        <span class="color-dot" style="background-color: ${line.color}"></span>
                        ${line.id}
                    </td>
                    <td>${line.name}</td>
                    <td>${line.start} → ${line.end}</td>
                    <td>${line.distance} km</td>
                    <td>${line.stations}</td>
                    <td>
                        <span class="status-badge ${line.isActive ? 'active' : 'inactive'}">
                            ${line.isActive ? 'Active' : 'Inactive'}
                        </span>
                    </td>
                    <td class="actions">
                        <button class="btn btn-sm btn-secondary" onclick="MetroApp.editLine('${line.id}')">
                            <i class="fas fa-edit"></i>
                        </button>
                        <button class="btn btn-sm btn-danger" onclick="MetroApp.deleteLine('${line.id}')">
                            <i class="fas fa-trash"></i>
                        </button>
                    </td>
                </tr>
            `;
        });
        
        html += '</tbody></table>';
        container.innerHTML = html;
    }

    // Refresh statistics
    function refreshStatistics() {
        const stats = MetroData.getStatistics();
        
        // Update individual stat elements instead of replacing entire container
        const statTotalStations = document.getElementById('statTotalStations');
        if (statTotalStations) statTotalStations.textContent = stats.activeStations;
        
        const statTotalLines = document.getElementById('statTotalLines');
        if (statTotalLines) statTotalLines.textContent = stats.activeLines;
        
        const statTotalDistance = document.getElementById('statTotalDistance');
        if (statTotalDistance) {
            // Calculate total distance from lines
            const lines = MetroData.getActiveLines();
            const totalDistance = lines.reduce((sum, l) => sum + (l.distance || 0), 0);
            statTotalDistance.textContent = totalDistance.toFixed(1);
        }
        
        // Update admin header stats
        const adminTotalStations = document.getElementById('adminTotalStations');
        if (adminTotalStations) adminTotalStations.textContent = stats.activeStations;
        
        const adminTotalLines = document.getElementById('adminTotalLines');
        if (adminTotalLines) adminTotalLines.textContent = stats.activeLines;
        
        const adminActiveStations = document.getElementById('adminActiveStations');
        if (adminActiveStations) adminActiveStations.textContent = stats.activeStations;
        
        // Update hero stats
        const heroStations = document.getElementById('heroStations');
        if (heroStations) heroStations.textContent = stats.activeStations;
    }

    // ========== Station CRUD ==========

    function handleAddStation(e) {
        e.preventDefault();
        
        const form = e.target;
        const formData = new FormData(form);
        
        try {
            const station = {
                name: formData.get('stationName'),
                line: formData.get('stationLine'),
                order: parseInt(formData.get('stationOrder')),
                isInterchange: formData.get('isInterchange') === 'on',
                lat: parseFloat(formData.get('stationLat')) || 0,
                lng: parseFloat(formData.get('stationLng')) || 0
            };
            
            MetroData.addStation(station);
            showToast('Station added successfully', 'success');
            closeAllModals();
            form.reset();
            populateAdminTables();
            populateStationDropdowns();
        } catch (error) {
            showToast(error.message, 'error');
        }
    }

    function editStation(stationId) {
        const station = MetroData.getStationById(stationId);
        if (!station) {
            showToast('Station not found', 'error');
            return;
        }
        
        // Populate edit form
        const form = document.getElementById('editStationForm');
        if (form) {
            form.elements['editStationId'].value = station.id;
            form.elements['editStationName'].value = station.name;
            form.elements['editStationLine'].value = station.line;
            form.elements['editStationOrder'].value = station.order;
            form.elements['editIsInterchange'].checked = station.isInterchange;
            form.elements['editStationLat'].value = station.lat || '';
            form.elements['editStationLng'].value = station.lng || '';
        }
        
        openModal('editStationModal');
    }

    function handleEditStation(e) {
        e.preventDefault();
        
        const form = e.target;
        const formData = new FormData(form);
        const stationId = formData.get('editStationId');
        
        try {
            const updates = {
                name: formData.get('editStationName'),
                line: formData.get('editStationLine'),
                order: parseInt(formData.get('editStationOrder')),
                isInterchange: formData.get('editIsInterchange') === 'on',
                lat: parseFloat(formData.get('editStationLat')) || 0,
                lng: parseFloat(formData.get('editStationLng')) || 0
            };
            
            MetroData.updateStation(stationId, updates);
            showToast('Station updated successfully', 'success');
            closeAllModals();
            populateAdminTables();
            populateStationDropdowns();
        } catch (error) {
            showToast(error.message, 'error');
        }
    }

    function toggleStation(stationId) {
        try {
            const station = MetroData.toggleStationStatus(stationId);
            showToast(`Station ${station.isActive ? 'activated' : 'deactivated'}`, 'success');
            populateAdminTables();
            populateStationDropdowns();
        } catch (error) {
            showToast(error.message, 'error');
        }
    }

    function deleteStation(stationId) {
        if (!confirm('Are you sure you want to delete this station?')) {
            return;
        }
        
        try {
            MetroData.deleteStation(stationId);
            showToast('Station deleted successfully', 'success');
            populateAdminTables();
            populateStationDropdowns();
        } catch (error) {
            showToast(error.message, 'error');
        }
    }

    // ========== Line CRUD ==========

    function handleAddLine(e) {
        e.preventDefault();
        
        const form = e.target;
        const formData = new FormData(form);
        
        try {
            const line = {
                id: formData.get('lineId'),
                name: formData.get('lineName'),
                fullName: formData.get('lineFullName'),
                color: formData.get('lineColor'),
                start: formData.get('lineStart'),
                end: formData.get('lineEnd'),
                distance: parseFloat(formData.get('lineDistance')),
                stations: parseInt(formData.get('lineStations')),
                operatingHours: formData.get('lineOperatingHours'),
                frequency: formData.get('lineFrequency')
            };
            
            MetroData.addLine(line);
            showToast('Line added successfully', 'success');
            closeAllModals();
            form.reset();
            populateAdminTables();
        } catch (error) {
            showToast(error.message, 'error');
        }
    }

    function editLine(lineId) {
        const line = MetroData.getLineById(lineId);
        if (!line) {
            showToast('Line not found', 'error');
            return;
        }
        
        const form = document.getElementById('editLineForm');
        if (form) {
            form.elements['editLineId'].value = line.id;
            form.elements['editLineName'].value = line.name;
            form.elements['editLineFullName'].value = line.fullName || '';
            form.elements['editLineColor'].value = line.color;
            form.elements['editLineStart'].value = line.start;
            form.elements['editLineEnd'].value = line.end;
            form.elements['editLineDistance'].value = line.distance;
            form.elements['editLineStations'].value = line.stations;
            form.elements['editLineOperatingHours'].value = line.operatingHours;
            form.elements['editLineFrequency'].value = line.frequency;
        }
        
        openModal('editLineModal');
    }

    function handleEditLine(e) {
        e.preventDefault();
        
        const form = e.target;
        const formData = new FormData(form);
        const lineId = formData.get('editLineId');
        
        try {
            const updates = {
                name: formData.get('editLineName'),
                fullName: formData.get('editLineFullName'),
                color: formData.get('editLineColor'),
                start: formData.get('editLineStart'),
                end: formData.get('editLineEnd'),
                distance: parseFloat(formData.get('editLineDistance')),
                stations: parseInt(formData.get('editLineStations')),
                operatingHours: formData.get('editLineOperatingHours'),
                frequency: formData.get('editLineFrequency')
            };
            
            MetroData.updateLine(lineId, updates);
            showToast('Line updated successfully', 'success');
            closeAllModals();
            populateAdminTables();
        } catch (error) {
            showToast(error.message, 'error');
        }
    }

    function deleteLine(lineId) {
        if (!confirm('Are you sure you want to delete this line? This will not delete associated stations.')) {
            return;
        }
        
        try {
            MetroData.deleteLine(lineId);
            showToast('Line deleted successfully', 'success');
            populateAdminTables();
        } catch (error) {
            showToast(error.message, 'error');
        }
    }

    // Reset data
    function resetDataConfirm() {
        if (!confirm('Are you sure you want to reset all data to defaults? This cannot be undone.')) {
            return;
        }
        
        MetroData.resetToDefaults();
        showToast('Data reset to defaults', 'success');
        initializePanels();
    }

    // ========== User Panel ==========

    async function checkExistingLogin() {
        // First check if we have a token and server is running
        if (API.getToken()) {
            try {
                const serverRunning = await API.checkServer();
                if (serverRunning) {
                    const user = await API.getCurrentUser();
                    if (user) {
                        currentUser = user;
                        isLoggedIn = true;
                        updateUIForLogin();
                        return true;
                    }
                }
            } catch (e) {
                // Token invalid, fall through to localStorage check
            }
        }
        
        // Fallback to localStorage
        const user = MetroData.getCurrentUser();
        if (user) {
            currentUser = user;
            isLoggedIn = true;
            updateUIForLogin();
            return true;
        }
        
        return false;
    }

    async function handleLogin(e) {
        e.preventDefault();
        
        const form = e.target;
        const email = form.elements['loginEmail'].value;
        const password = form.elements['loginPassword'].value;
        
        try {
            // Try API first (if server is running)
            const serverRunning = await API.checkServer();
            
            if (serverRunning) {
                const user = await API.login(email, password);
                currentUser = user;
                isLoggedIn = true;
                showToast('Login successful', 'success');
                closeAllModals();
                form.reset();
                updateUIForLogin();
            } else {
                // Fallback to localStorage
                const user = await MetroData.loginUser(email, password);
                currentUser = user;
                isLoggedIn = true;
                showToast('Login successful (offline mode)', 'success');
                closeAllModals();
                form.reset();
                updateUIForLogin();
            }
        } catch (error) {
            showToast(error.message, 'error');
        }
    }

    async function handleRegister(e) {
        e.preventDefault();
        
        const form = e.target;
        const formData = new FormData(form);
        
        const password = formData.get('registerPassword');
        const confirmPassword = formData.get('registerConfirmPassword');
        
        if (password !== confirmPassword) {
            showToast('Passwords do not match', 'error');
            return;
        }
        
        const userData = {
            name: formData.get('registerName'),
            email: formData.get('registerEmail'),
            phone: formData.get('registerPhone'),
            password: password
        };
        
        try {
            // Try API first (if server is running)
            const serverRunning = await API.checkServer();
            
            if (serverRunning) {
                const user = await API.register(userData.name, userData.email, userData.phone, userData.password);
                currentUser = user;
                isLoggedIn = true;
                showToast('Registration successful!', 'success');
                closeAllModals();
                form.reset();
                updateUIForLogin();
            } else {
                // Fallback to localStorage
                await MetroData.registerUser(userData);
                showToast('Registration successful! Please login. (offline mode)', 'success');
                closeAllModals();
                form.reset();
                openModal('loginModal');
            }
        } catch (error) {
            showToast(error.message, 'error');
        }
    }

    async function logout() {
        try {
            const serverRunning = await API.checkServer();
            if (serverRunning) {
                await API.logout();
            } else {
                MetroData.logoutUser();
            }
        } catch (e) {
            // Ignore logout errors
        }
        currentUser = null;
        isLoggedIn = false;
        showToast('Logged out successfully', 'success');
        updateUIForLogout();
    }

    function updateUIForLogin() {
        document.querySelectorAll('.logged-in-only').forEach(el => el.style.display = '');
        document.querySelectorAll('.logged-out-only').forEach(el => el.style.display = 'none');
        
        // Show admin elements if user is admin
        if (currentUser && currentUser.role === 'admin') {
            document.querySelectorAll('.admin-only').forEach(el => el.style.display = '');
        } else {
            document.querySelectorAll('.admin-only').forEach(el => el.style.display = 'none');
        }
        
        const userNameDisplay = document.getElementById('userNameDisplay');
        if (userNameDisplay && currentUser) {
            userNameDisplay.textContent = currentUser.name;
        }
        
        // Update member since
        const memberSince = document.getElementById('memberSince');
        if (memberSince && currentUser && currentUser.createdAt) {
            const date = new Date(currentUser.createdAt);
            memberSince.textContent = date.toLocaleDateString('en-IN', { month: 'short', year: 'numeric' });
        }
        
        // Update user stats
        updateUserStats();
        
        if (currentPanel === 'user') {
            refreshUserTickets();
            refreshUserFavorites();
            populateUserProfile();
        }
    }
    
    // Update user quick stats
    function updateUserStats() {
        if (!currentUser) return;
        
        const tickets = MetroData.getUserTickets(currentUser.id);
        const activeTickets = tickets.filter(t => t.status === 'active' || t.status === 'used');
        
        // Total trips
        const totalTripsEl = document.getElementById('totalTrips');
        if (totalTripsEl) {
            totalTripsEl.textContent = activeTickets.length;
        }
        
        // Calculate saved amount (20% card savings)
        const totalSpent = activeTickets.reduce((sum, t) => sum + t.fare, 0);
        const savedAmount = Math.round(totalSpent * 0.25); // Approx savings
        const savedAmountEl = document.getElementById('savedAmount');
        if (savedAmountEl) {
            savedAmountEl.textContent = `₹${savedAmount}`;
        }
        
        // Carbon saved (avg 150g CO2 per km saved vs car)
        const totalDistance = activeTickets.length * 8; // Approx 8km per trip
        const carbonSaved = Math.round(totalDistance * 0.15); // kg CO2
        const carbonSavedEl = document.getElementById('carbonSaved');
        if (carbonSavedEl) {
            carbonSavedEl.textContent = `${carbonSaved}kg`;
        }
    }
    
    // Password strength indicator
    function updatePasswordStrength() {
        const password = document.getElementById('registerPassword').value;
        const strengthBar = document.querySelector('.strength-bar');
        const strengthText = document.querySelector('.strength-text');
        
        if (!strengthBar || !strengthText) return;
        
        let strength = 0;
        let text = 'Too weak';
        let color = '#dc3545';
        
        if (password.length >= 6) strength++;
        if (password.length >= 8) strength++;
        if (/[A-Z]/.test(password)) strength++;
        if (/[0-9]/.test(password)) strength++;
        if (/[^A-Za-z0-9]/.test(password)) strength++;
        
        switch (strength) {
            case 0:
            case 1:
                text = 'Too weak';
                color = '#dc3545';
                break;
            case 2:
                text = 'Weak';
                color = '#fd7e14';
                break;
            case 3:
                text = 'Fair';
                color = '#ffc107';
                break;
            case 4:
                text = 'Good';
                color = '#28a745';
                break;
            case 5:
                text = 'Strong';
                color = '#20c997';
                break;
        }
        
        strengthBar.style.width = `${(strength / 5) * 100}%`;
        strengthBar.style.backgroundColor = color;
        strengthText.textContent = text;
        strengthText.style.color = color;
    }

    function updateUIForLogout() {
        document.querySelectorAll('.logged-in-only').forEach(el => el.style.display = 'none');
        document.querySelectorAll('.logged-out-only').forEach(el => el.style.display = '');
    }

    function populateUserProfile() {
        if (!currentUser) return;
        
        const form = document.getElementById('profileForm');
        if (form) {
            form.elements['profileName'].value = currentUser.name || '';
            form.elements['profileEmail'].value = currentUser.email || '';
            form.elements['profilePhone'].value = currentUser.phone || '';
            form.elements['profileMetroCard'].value = currentUser.metroCard || '';
        }
    }

    function handleProfileUpdate(e) {
        e.preventDefault();
        
        if (!currentUser) return;
        
        const form = e.target;
        const formData = new FormData(form);
        
        try {
            const updates = {
                name: formData.get('profileName'),
                phone: formData.get('profilePhone'),
                metroCard: formData.get('profileMetroCard')
            };
            
            currentUser = MetroData.updateUserProfile(currentUser.id, updates);
            showToast('Profile updated successfully', 'success');
            updateUIForLogin();
        } catch (error) {
            showToast(error.message, 'error');
        }
    }

    // ========== Tickets ==========

    function refreshUserTickets() {
        if (!currentUser) return;
        
        const container = document.getElementById('ticketsList');
        if (!container) return;
        
        const tickets = MetroData.getUserTickets(currentUser.id);
        
        if (tickets.length === 0) {
            container.innerHTML = `
                <div class="empty-state">
                    <i class="fas fa-ticket-alt"></i>
                    <h3>No Tickets Yet</h3>
                    <p>Book your first journey to see tickets here</p>
                    <button class="btn btn-primary" onclick="MetroApp.showPanel('public')">
                        <i class="fas fa-route"></i> Plan a Journey
                    </button>
                </div>
            `;
            return;
        }
        
        let html = '<div class="tickets-grid">';
        
        tickets.sort((a, b) => new Date(b.createdAt) - new Date(a.createdAt)).forEach(ticket => {
            const fromStation = MetroData.getStationById(ticket.from);
            const toStation = MetroData.getStationById(ticket.to);
            const isExpired = new Date(ticket.validUntil) < new Date();
            const status = ticket.status === 'cancelled' ? 'cancelled' : (isExpired ? 'expired' : ticket.status);
            const statusLabel = status === 'active' ? 'Valid' : status.charAt(0).toUpperCase() + status.slice(1);
            
            html += `
                <div class="ticket-card-new ${status}">
                    <div class="ticket-card-header">
                        <span class="ticket-logo">🚇</span>
                        <span class="ticket-status-badge ${status}">${statusLabel}</span>
                    </div>
                    <div class="ticket-card-route">
                        <div class="station-from">
                            <small>From</small>
                            <strong>${fromStation?.name || ticket.from}</strong>
                        </div>
                        <i class="fas fa-arrow-right route-arrow"></i>
                        <div class="station-to">
                            <small>To</small>
                            <strong>${toStation?.name || ticket.to}</strong>
                        </div>
                    </div>
                    <div class="ticket-card-info">
                        <div class="info-item">
                            <i class="fas fa-rupee-sign"></i>
                            <span>₹${ticket.fare}</span>
                        </div>
                        <div class="info-item">
                            <i class="fas fa-calendar"></i>
                            <span>${new Date(ticket.createdAt).toLocaleDateString('en-IN', {day: 'numeric', month: 'short'})}</span>
                        </div>
                        <div class="info-item">
                            <i class="fas fa-clock"></i>
                            <span>${new Date(ticket.createdAt).toLocaleTimeString('en-IN', {hour: '2-digit', minute: '2-digit'})}</span>
                        </div>
                    </div>
                    <div class="ticket-card-footer">
                        <span class="ticket-id-small">${ticket.id}</span>
                        ${status === 'active' ? `
                            <button class="btn btn-sm btn-outline-danger" onclick="MetroApp.cancelTicket('${ticket.id}')">
                                <i class="fas fa-times"></i> Cancel
                            </button>
                        ` : ''}
                    </div>
                </div>
            `;
        });
        
        html += '</div>';
        container.innerHTML = html;
    }

    function bookTicket(route, fareInfo) {
        // Confirm booking
        const fromStation = MetroData.getStationById(route.path[0]);
        const toStation = MetroData.getStationById(route.path[route.path.length - 1]);
        
        try {
            const ticket = MetroData.createTicket({
                userId: currentUser?.id || null,
                from: route.path[0],
                to: route.path[route.path.length - 1],
                route: route.path,
                fare: fareInfo.singleFare,
                passengerType: fareInfo.passengerType,
                paymentMethod: fareInfo.paymentMethod
            });
            
            // Show ticket confirmation with details
            showTicketConfirmation(ticket, fromStation, toStation, fareInfo);
            
            if (isLoggedIn) {
                refreshUserTickets();
                updateUserStats();
            }
            
            refreshStatistics();
        } catch (error) {
            showToast(error.message, 'error');
        }
    }
    
    // Show ticket confirmation modal/display
    function showTicketConfirmation(ticket, fromStation, toStation, fareInfo) {
        const ticketHtml = `
            <div class="ticket-confirmation">
                <div class="ticket-success-icon">
                    <i class="fas fa-check-circle"></i>
                </div>
                <h3>Ticket Booked Successfully!</h3>
                
                <div class="ticket-display">
                    <div class="ticket-header-bar">
                        <span class="ticket-logo">🚇 Chennai Metro</span>
                        <span class="ticket-id">${ticket.id}</span>
                    </div>
                    
                    <div class="ticket-route-display">
                        <div class="ticket-station">
                            <span class="station-label">FROM</span>
                            <span class="station-name">${fromStation.name}</span>
                        </div>
                        <div class="ticket-arrow">
                            <i class="fas fa-arrow-right"></i>
                        </div>
                        <div class="ticket-station">
                            <span class="station-label">TO</span>
                            <span class="station-name">${toStation.name}</span>
                        </div>
                    </div>
                    
                    <div class="ticket-details-grid">
                        <div class="ticket-detail">
                            <span class="detail-label">Fare</span>
                            <span class="detail-value">₹${ticket.fare}</span>
                        </div>
                        <div class="ticket-detail">
                            <span class="detail-label">Type</span>
                            <span class="detail-value">${fareInfo.passengerType}</span>
                        </div>
                        <div class="ticket-detail">
                            <span class="detail-label">Valid Until</span>
                            <span class="detail-value">${new Date(ticket.validUntil).toLocaleTimeString('en-IN', {hour: '2-digit', minute: '2-digit'})}</span>
                        </div>
                        <div class="ticket-detail">
                            <span class="detail-label">Date</span>
                            <span class="detail-value">${new Date().toLocaleDateString('en-IN')}</span>
                        </div>
                    </div>
                    
                    <div class="ticket-qr">
                        <div class="qr-placeholder">
                            <i class="fas fa-qrcode"></i>
                            <span>Show at gate</span>
                        </div>
                    </div>
                    
                    <div class="ticket-footer">
                        <p><i class="fas fa-info-circle"></i> Show this ticket at the metro gate</p>
                    </div>
                </div>
                
                <div class="ticket-actions">
                    <button class="btn btn-primary" onclick="MetroApp.closeAllModals(); MetroApp.showPanel('public');">
                        <i class="fas fa-home"></i> Done
                    </button>
                    ${!isLoggedIn ? '<button class="btn btn-outline" onclick="MetroApp.closeAllModals(); MetroApp.openModal(\'registerModal\');">Create Account to Save</button>' : ''}
                </div>
            </div>
        `;
        
        // Create a modal for the ticket
        const modal = document.createElement('div');
        modal.className = 'modal active';
        modal.id = 'ticketConfirmModal';
        modal.innerHTML = `<div class="modal-content modal-ticket">${ticketHtml}</div>`;
        modal.addEventListener('click', (e) => {
            if (e.target === modal) {
                modal.remove();
            }
        });
        document.body.appendChild(modal);
    }

    function cancelTicket(ticketId) {
        if (!confirm('Are you sure you want to cancel this ticket?')) {
            return;
        }
        
        try {
            MetroData.cancelTicket(ticketId);
            showToast('Ticket cancelled successfully', 'success');
            refreshUserTickets();
            updateUserStats();
        } catch (error) {
            showToast(error.message, 'error');
        }
    }

    // ========== Favorites ==========

    function refreshUserFavorites() {
        if (!currentUser) return;
        
        const container = document.getElementById('favoritesList');
        if (!container) return;
        
        const favorites = MetroData.getUserFavorites(currentUser.id);
        
        if (favorites.length === 0) {
            container.innerHTML = '<p class="no-data">No favorites yet. Add routes from the journey planner.</p>';
            return;
        }
        
        let html = '<div class="favorites-grid">';
        
        favorites.forEach(fav => {
            const fromStation = MetroData.getStationById(fav.from);
            const toStation = MetroData.getStationById(fav.to);
            
            html += `
                <div class="favorite-card">
                    <div class="favorite-name">${fav.name}</div>
                    <div class="favorite-route">
                        ${fromStation?.name || fav.from} → ${toStation?.name || fav.to}
                    </div>
                    <div class="favorite-actions">
                        <button class="btn btn-sm btn-primary" onclick="MetroApp.useFavorite('${fav.from}', '${fav.to}')">
                            <i class="fas fa-search"></i> Plan
                        </button>
                        <button class="btn btn-sm btn-danger" onclick="MetroApp.removeFavorite('${fav.id}')">
                            <i class="fas fa-trash"></i>
                        </button>
                    </div>
                </div>
            `;
        });
        
        html += '</div>';
        container.innerHTML = html;
    }

    function addRouteToFavorites(route) {
        if (!isLoggedIn) {
            showToast('Please login to save favorites', 'error');
            return;
        }
        
        const fromStation = MetroData.getStationById(route.path[0]);
        const toStation = MetroData.getStationById(route.path[route.path.length - 1]);
        
        try {
            MetroData.addFavorite(currentUser.id, {
                from: route.path[0],
                to: route.path[route.path.length - 1],
                name: `${fromStation.name} to ${toStation.name}`
            });
            
            showToast('Added to favorites', 'success');
            refreshUserFavorites();
        } catch (error) {
            showToast(error.message, 'error');
        }
    }
    
    // Add current route to favorites (from the journey planner)
    function addCurrentRouteToFavorites() {
        const fromId = DOM.fromStation?.value;
        const toId = DOM.toStation?.value;
        
        if (!fromId || !toId) {
            showToast('Please select a route first', 'error');
            return;
        }
        
        if (!isLoggedIn) {
            showToast('Please login to save favorites', 'error');
            openModal('loginModal');
            return;
        }
        
        const fromStation = MetroData.getStationById(fromId);
        const toStation = MetroData.getStationById(toId);
        
        try {
            MetroData.addFavorite(currentUser.id, {
                from: fromId,
                to: toId,
                name: `${fromStation.name} to ${toStation.name}`
            });
            
            showToast('Route added to favorites!', 'success');
            refreshUserFavorites();
        } catch (error) {
            showToast(error.message, 'error');
        }
    }

    function removeFavorite(favoriteId) {
        try {
            MetroData.removeFavorite(favoriteId);
            showToast('Removed from favorites', 'success');
            refreshUserFavorites();
        } catch (error) {
            showToast(error.message, 'error');
        }
    }

    function useFavorite(fromId, toId) {
        if (DOM.fromStation) DOM.fromStation.value = fromId;
        if (DOM.toStation) DOM.toStation.value = toId;
        
        showPanel('public');
        planJourney();
    }

    // ========== Modals ==========

    function openModal(modalId) {
        const modal = document.getElementById(modalId);
        if (modal) {
            modal.classList.add('active');
            document.body.style.overflow = 'hidden';
        }
    }

    function closeAllModals() {
        document.querySelectorAll('.modal').forEach(modal => {
            modal.classList.remove('active');
        });
        document.body.style.overflow = '';
    }

    // ========== Toast Notifications ==========

    function showToast(message, type = 'info') {
        const toast = document.createElement('div');
        toast.className = `toast toast-${type}`;
        toast.innerHTML = `
            <span class="toast-message">${message}</span>
            <button class="toast-close">&times;</button>
        `;
        
        DOM.toastContainer.appendChild(toast);
        
        // Auto remove after 5 seconds
        setTimeout(() => {
            toast.classList.add('fade-out');
            setTimeout(() => toast.remove(), 300);
        }, 5000);
        
        // Close button
        toast.querySelector('.toast-close').addEventListener('click', () => {
            toast.remove();
        });
    }

    // ========== Keyboard Shortcuts ==========

    function handleKeyboardShortcuts(e) {
        // Escape to close modals
        if (e.key === 'Escape') {
            closeAllModals();
        }
        
        // Ctrl/Cmd + Number for panel switching
        if ((e.ctrlKey || e.metaKey) && e.key >= '1' && e.key <= '3') {
            e.preventDefault();
            const panels = ['public', 'user', 'admin'];
            showPanel(panels[parseInt(e.key) - 1]);
        }
    }

    // Initialize when DOM is ready
    if (document.readyState === 'loading') {
        document.addEventListener('DOMContentLoaded', init);
    } else {
        init();
    }


    // ==================== QUICK START GUIDE ====================
    
    // Setup quick start guide
    function setupQuickStartGuide() {
        const guide = document.getElementById('quickStartGuide');
        const closeBtn = document.getElementById('closeGuideBtn');
        
        if (!guide || !closeBtn) return;
        
        // Check if user has dismissed guide before
        const guideDismissed = localStorage.getItem('guideDissmissed');
        if (guideDismissed === 'true') {
            guide.classList.add('hidden');
        }
        
        // Close button handler
        closeBtn.addEventListener('click', () => {
            guide.classList.add('hidden');
            localStorage.setItem('guideDissmissed', 'true');
        });
        
        // Help button to show guide again
        const helpBtn = document.getElementById('showGuideBtn');
        if (helpBtn) {
            helpBtn.addEventListener('click', () => {
                guide.classList.remove('hidden');
                guide.scrollIntoView({ behavior: 'smooth', block: 'start' });
            });
        }
    }
    
    // Show guide again (can be called from help menu)
    function showQuickStartGuide() {
        const guide = document.getElementById('quickStartGuide');
        if (guide) {
            guide.classList.remove('hidden');
            guide.scrollIntoView({ behavior: 'smooth', block: 'start' });
        }
    }

    // Public API
    return {
        init,
        showPanel,
        planJourney,
        swapStations,
        
        // Station CRUD
        editStation,
        toggleStation,
        deleteStation,
        
        // Line CRUD
        editLine,
        deleteLine,
        
        // Tickets
        cancelTicket,
        
        // Favorites
        useFavorite,
        removeFavorite,
        
        // Modals
        openModal,
        closeAllModals,
        
        // Toast
        showToast,
        
        // Utils
        refreshStatistics
    };
})();
