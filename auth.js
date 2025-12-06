// auth.js - Authentication system
const AUTH_KEY = 'perfumy_users';
const CURRENT_USER_KEY = 'perfumy_current_user';
const ORDERS_KEY = 'perfumy_orders';
const NEWSLETTER_KEY = 'perfumy_newsletter';

// Initialize storage
function initStorage() {
    if (!localStorage.getItem(AUTH_KEY)) {
        const defaultUsers = [
            {
                id: 1,
                fullName: "Demo User",
                email: "demo@perfumy.com",
                phone: "9876543210",
                password: "demo123",
                preference: "oriental",
                isAdmin: false,
                joinDate: new Date().toISOString(),
                orders: [],
                loyaltyPoints: 100,
                membershipLevel: "Gold"
            }
        ];
        localStorage.setItem(AUTH_KEY, JSON.stringify(defaultUsers));
    }
    
    if (!localStorage.getItem(ORDERS_KEY)) {
        localStorage.setItem(ORDERS_KEY, JSON.stringify([]));
    }
    
    if (!localStorage.getItem(NEWSLETTER_KEY)) {
        localStorage.setItem(NEWSLETTER_KEY, JSON.stringify([]));
    }
}

// Get all users
function getUsers() {
    return JSON.parse(localStorage.getItem(AUTH_KEY)) || [];
}

// Save users
function saveUsers(users) {
    localStorage.setItem(AUTH_KEY, JSON.stringify(users));
}

// Get all orders
function getOrders() {
    return JSON.parse(localStorage.getItem(ORDERS_KEY)) || [];
}

// Save orders
function saveOrders(orders) {
    localStorage.setItem(ORDERS_KEY, JSON.stringify(orders));
}

// Register new user
function registerUser(userData) {
    const users = getUsers();
    
    if (users.find(user => user.email === userData.email)) {
        return { success: false, message: "Email already registered!" };
    }
    
    const newUser = {
        id: Date.now(),
        ...userData,
        isAdmin: false,
        joinDate: new Date().toISOString(),
        orders: [],
        loyaltyPoints: 100,
        membershipLevel: "Silver"
    };
    
    users.push(newUser);
    saveUsers(users);
    setCurrentUser(newUser);
    
    return { success: true, message: "Registration successful!", user: newUser };
}

// Login user
function loginUser(email, password) {
    const users = getUsers();
    const user = users.find(u => u.email === email && u.password === password);
    
    if (user) {
        setCurrentUser(user);
        return { success: true, message: "Login successful!", user };
    }
    
    return { success: false, message: "Invalid email or password!" };
}

// Logout user
function logoutUser() {
    localStorage.removeItem(CURRENT_USER_KEY);
    return { success: true, message: "Logged out successfully!" };
}

// Get current user
function getCurrentUser() {
    const user = localStorage.getItem(CURRENT_USER_KEY);
    return user ? JSON.parse(user) : null;
}

// Set current user
function setCurrentUser(user) {
    localStorage.setItem(CURRENT_USER_KEY, JSON.stringify(user));
}

// Add order
function addOrder(orderData) {
    const orders = getOrders();
    const order = {
        id: 'ORD' + Date.now().toString().slice(-8),
        ...orderData,
        date: new Date().toISOString(),
        status: 'processing',
        trackingNumber: 'TRK' + Date.now().toString().slice(-10)
    };
    
    orders.push(order);
    saveOrders(orders);
    
    // Add to user's orders
    const currentUser = getCurrentUser();
    if (currentUser) {
        const users = getUsers();
        const userIndex = users.findIndex(u => u.id === currentUser.id);
        if (userIndex !== -1) {
            if (!users[userIndex].orders) {
                users[userIndex].orders = [];
            }
            users[userIndex].orders.push(order.id);
            
            // Add loyalty points
            const pointsEarned = Math.floor(orderData.total / 100);
            users[userIndex].loyaltyPoints = (users[userIndex].loyaltyPoints || 0) + pointsEarned;
            
            // Update membership
            if (users[userIndex].loyaltyPoints > 1000) {
                users[userIndex].membershipLevel = "Platinum";
            } else if (users[userIndex].loyaltyPoints > 500) {
                users[userIndex].membershipLevel = "Gold";
            }
            
            saveUsers(users);
            setCurrentUser(users[userIndex]);
        }
    }
    
    return { success: true, message: "Order placed successfully!", order };
}

// Get user orders
function getUserOrders(userId) {
    const orders = getOrders();
    const user = getUsers().find(u => u.id === userId);
    
    if (user && user.orders) {
        return orders.filter(order => user.orders.includes(order.id));
    }
    
    return [];
}

// Subscribe to newsletter
function subscribeNewsletter(email) {
    const subscribers = JSON.parse(localStorage.getItem(NEWSLETTER_KEY)) || [];
    
    if (subscribers.includes(email)) {
        return { success: false, message: "Already subscribed!" };
    }
    
    subscribers.push(email);
    localStorage.setItem(NEWSLETTER_KEY, JSON.stringify(subscribers));
    return { success: true, message: "Subscribed successfully!" };
}

// Initialize
initStorage();