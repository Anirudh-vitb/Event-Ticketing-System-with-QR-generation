// script.js - Application Logic

// --- Data Representation ---
// We simulate a backend by hardcoding events and storing user/booking data in localStorage

const DEFAULT_EVENTS = [
    {
        id: 'e1',
        title: 'Neon Nights Cyberpunk Festival',
        date: 'Nov 12, 2026',
        location: 'Downtown Arena',
        price: '₹7,500',
        image: 'https://images.unsplash.com/photo-1540039155732-d682496a77d7?auto=format&fit=crop&q=80&w=800'
    },
    {
        id: 'e2',
        title: 'Future Tech Summit 2026',
        date: 'Dec 05, 2026',
        location: 'Silicon Convention Center',
        price: 'Free',
        image: 'https://images.unsplash.com/photo-1540575467063-178a50c2df87?auto=format&fit=crop&q=80&w=800'
    },
    {
        id: 'e3',
        title: 'Orchestral Under The Stars',
        date: 'Jan 15, 2027',
        location: 'Grand Symphony Park',
        price: '₹9,999',
        image: 'https://images.unsplash.com/photo-1465847899084-d164df4dedc6?auto=format&fit=crop&q=80&w=800'
    },
    {
        id: 'e4',
        title: 'AI & Web3 Innovation Expo',
        date: 'Feb 20, 2027',
        location: 'Global Exhibition Hub',
        price: '₹4,200',
        image: 'https://images.unsplash.com/photo-1558494949-ef010cbdcc31?auto=format&fit=crop&q=80&w=800'
    }
];

function getEvents() {
    let events = localStorage.getItem('eventTick_events');
    if (!events) {
        localStorage.setItem('eventTick_events', JSON.stringify(DEFAULT_EVENTS));
        return DEFAULT_EVENTS;
    }
    return JSON.parse(events);
}

function saveEvents(evts) {
    localStorage.setItem('eventTick_events', JSON.stringify(evts));
}

// --- Utilities & State Management ---

// Get current logged-in user
function getCurrentUser() {
    return JSON.parse(localStorage.getItem('eventTick_currentUser'));
}

// Log in user
function loginUser(userData) {
    localStorage.setItem('eventTick_currentUser', JSON.stringify(userData));
}

// Log out user
function logoutUser() {
    localStorage.removeItem('eventTick_currentUser');
    window.location.reload();
}

// Ensure the Navbar reflects logged-in state
function updateNavbar() {
    const navActions = document.getElementById('nav-actions');
    if (!navActions) return; // Not on a page with navbar actions (like index.html)

    const user = getCurrentUser();
    if (user) {
        let adminLink = user.role === 'admin' ? `<a href="admin.html" style="margin-right:1rem; color:var(--primary);">Admin Panel</a>` : '';
        navActions.innerHTML = `
            ${adminLink}
            <span class="user-greeting">Hi, ${user.name.split(' ')[0]}</span>
            <button onclick="logoutUser()" class="btn btn-outline" style="padding: 0.5rem 1rem; margin-left: 1rem;">Log Out</button>
        `;
    } else {
        navActions.innerHTML = `
            <a href="login.html">Log In</a>
            <a href="signup.html" class="btn btn-primary" style="padding: 0.5rem 1rem;">Sign Up</a>
        `;
    }
}

// --- Page Controllers ---

// 1. Index / Home Page Logic
function initIndexPage() {
    const eventsContainer = document.getElementById('events-container');
    if (!eventsContainer) return;

    eventsContainer.innerHTML = '';
    
    getEvents().forEach((event, index) => {
        const card = document.createElement('div');
        card.className = `glass-card event-card fade-in`;
        card.style.animationDelay = `${index * 0.1}s`;
        
        card.innerHTML = `
            <img src="${event.image}" alt="${event.title}" class="event-image">
            <div class="event-details-card">
                <h3>${event.title}</h3>
                <div class="event-info">
                    <span>📅 ${event.date}</span>
                    <span>📍 ${event.location}</span>
                </div>
                <div style="display:flex; justify-content:space-between; align-items:center; margin-top:1rem;">
                    <span class="event-price">${event.price}</span>
                    <button class="btn btn-primary" onclick="bookEvent('${event.id}')">Book Now</button>
                </div>
            </div>
        `;
        eventsContainer.appendChild(card);
    });

    updateNavbar();
}

// Booking function
function bookEvent(eventId) {
    const user = getCurrentUser();
    if (!user) {
        // Redirect to login, maybe store intended event
        localStorage.setItem('eventTick_intendedBooking', eventId);
        window.location.href = 'login.html';
        return;
    }

    const event = getEvents().find(e => e.id === eventId);
    if (!event) return;

    // Generate unique ticket ID
    const ticketId = 'TICK-' + Math.random().toString(36).substr(2, 6).toUpperCase();
    
    // Save pending checkout
    const bookingDetails = {
        ticketId: ticketId,
        userName: user.name,
        userEmail: user.email,
        eventName: event.title,
        eventDate: event.date,
        eventLocation: event.location,
        eventPrice: event.price
    };
    
    localStorage.setItem('eventTick_pendingCheckout', JSON.stringify(bookingDetails));
    
    // Redirect to payment page
    window.location.href = 'payment.html';
}

// 2. Signup Page Logic
function initSignupPage() {
    const signupForm = document.getElementById('signup-form');
    if (!signupForm) return;

    signupForm.addEventListener('submit', (e) => {
        e.preventDefault();
        const name = document.getElementById('name').value.trim();
        const email = document.getElementById('email').value.trim();
        const password = document.getElementById('password').value;
        const roleInput = document.querySelector('input[name="role"]:checked');
        const role = roleInput ? roleInput.value : 'user';

        // Retrieve existing users database
        let users = JSON.parse(localStorage.getItem('eventTick_users')) || [];
        
        // Basic check if email exists
        if (users.find(u => u.email === email)) {
            alert('Email already registered! Please log in.');
            return;
        }

        const newUser = { name, email, password, role }; // In a real app, hash password!
        users.push(newUser);
        localStorage.setItem('eventTick_users', JSON.stringify(users));
        
        // Auto log in after signup
        loginUser({ name, email, role });

        if (role === 'admin') {
            window.location.href = 'admin.html';
            return;
        }
        
        // Check if there was an intended booking
        const intendedBooking = localStorage.getItem('eventTick_intendedBooking');
        if (intendedBooking) {
            localStorage.removeItem('eventTick_intendedBooking');
            bookEvent(intendedBooking); // Trigger booking flow immediately
        } else {
            window.location.href = 'index.html';
        }
    });
}

// 3. Login Page Logic
function initLoginPage() {
    const loginForm = document.getElementById('login-form');
    if (!loginForm) return;

    loginForm.addEventListener('submit', (e) => {
        e.preventDefault();
        const email = document.getElementById('login-email').value.trim();
        const password = document.getElementById('login-password').value;
        const roleInput = document.querySelector('input[name="role"]:checked');
        const role = roleInput ? roleInput.value : 'user';
        const errorMsg = document.getElementById('login-error');

        let users = JSON.parse(localStorage.getItem('eventTick_users')) || [];
        const validUser = users.find(u => u.email === email && u.password === password && (u.role || 'user') === role);

        if (validUser) {
            loginUser({ name: validUser.name, email: validUser.email, role: validUser.role || 'user' });
            errorMsg.style.display = 'none';
            
            if ((validUser.role || 'user') === 'admin') {
                window.location.href = 'admin.html';
                return;
            }
            
            // Check intended booking
            const intendedBooking = localStorage.getItem('eventTick_intendedBooking');
            if (intendedBooking) {
                localStorage.removeItem('eventTick_intendedBooking');
                bookEvent(intendedBooking);
            } else {
                window.location.href = 'index.html';
            }
        } else {
            errorMsg.style.display = 'block';
        }
    });
}

// 3.5 Payment Page Logic
function initPaymentPage() {
    const paymentForm = document.getElementById('payment-form');
    if (!paymentForm) return;

    const checkoutJSON = localStorage.getItem('eventTick_pendingCheckout');
    if (!checkoutJSON) {
        window.location.href = 'index.html';
        return;
    }

    const checkout = JSON.parse(checkoutJSON);
    
    document.getElementById('pay-event-name').textContent = checkout.eventName;
    document.getElementById('pay-amount').textContent = checkout.eventPrice;

    paymentForm.addEventListener('submit', (e) => {
        e.preventDefault();
        
        const btn = document.getElementById('pay-btn');
        btn.innerHTML = '<span style="display:inline-block; width:14px; height:14px; border:2px solid rgba(255,255,255,0.3); border-radius:50%; border-top-color:white; animation:spin 1s linear infinite; vertical-align:middle; margin-right:8px;"></span> Processing...';
        
        // Add style for keyframes if not present
        if (!document.getElementById('spin-style')) {
            const style = document.createElement('style');
            style.id = 'spin-style';
            style.innerHTML = '@keyframes spin { 100% { transform:rotate(360deg); } }';
            document.head.appendChild(style);
        }

        btn.style.opacity = '0.7';
        btn.style.cursor = 'not-allowed';

        setTimeout(() => {
            // Move from pending to latest booking
            localStorage.setItem('eventTick_latestBooking', JSON.stringify(checkout));
            localStorage.removeItem('eventTick_pendingCheckout');
            
            // Redirect to ticket success
            window.location.href = 'ticket.html';
        }, 2000); // Simulate network delay
    });
}

// 4. Ticket Page Logic (QR Generation)
function initTicketPage() {
    const ticketDisplay = document.getElementById('ticket-display');
    const noTicketMsg = document.getElementById('no-ticket-message');
    if (!ticketDisplay || !noTicketMsg) return;

    const bookingJSON = localStorage.getItem('eventTick_latestBooking');
    const user = getCurrentUser();

    if (!bookingJSON || !user) {
        noTicketMsg.style.display = 'block';
        return;
    }

    const booking = JSON.parse(bookingJSON);
    
    // Inject Data
    document.getElementById('ticket-event-name').textContent = booking.eventName;
    document.getElementById('ticket-event-date').textContent = booking.eventDate;
    document.getElementById('ticket-event-location').textContent = booking.eventLocation;
    document.getElementById('ticket-user-name').textContent = booking.userName;
    document.getElementById('ticket-id').textContent = '#' + booking.ticketId;

    // Generate QR Code containing verification JSON string
    const qrData = JSON.stringify({
        id: booking.ticketId,
        event: booking.eventName,
        user: booking.userEmail
    });

    const qrContainer = document.getElementById('qrcode');
    qrContainer.innerHTML = ''; // Clear fallback
    
    // Initialize QRCode (from included library)
    new QRCode(qrContainer, {
        text: qrData,
        width: 160,
        height: 160,
        colorDark : "#000000",
        colorLight : "#ffffff",
        correctLevel : QRCode.CorrectLevel.M
    });

    ticketDisplay.style.display = 'block';
}

// 5. Admin Page Logic
function initAdminPage() {
    const user = getCurrentUser();
    if (!user || user.role !== 'admin') {
        window.location.href = 'index.html'; // Kick out unauthorized users
        return;
    }

    const adminForm = document.getElementById('admin-add-form');
    const eventsList = document.getElementById('admin-events-list');
    if (!adminForm || !eventsList) return;

    function renderAdminEvents() {
        const events = getEvents();
        eventsList.innerHTML = '';
        events.forEach(evt => {
            const tr = document.createElement('tr');
            tr.innerHTML = `
                <td style="padding: 1rem 0;"><img src="${evt.image}" style="width: 50px; height: 50px; border-radius: 8px; object-fit: cover;"></td>
                <td style="padding: 1rem 0;">
                    <strong style="color: var(--text);">${evt.title}</strong><br>
                    <span style="font-size: 0.8em; color: var(--text-muted);">ID: ${evt.id}</span>
                </td>
                <td style="padding: 1rem 0;">
                    ${evt.location}<br>
                    <span style="font-size: 0.85em; color: var(--text-muted);">${evt.date}</span>
                </td>
                <td style="padding: 1rem 0; color: var(--accent); font-weight: 600;">${evt.price}</td>
                <td style="padding: 1rem 0; text-align: right;">
                    <button class="btn btn-outline" style="color: #ef4444; border-color: rgba(239,68,68,0.3); padding: 0.4rem 0.8rem; font-size: 0.85rem;" onclick="deleteEvent('${evt.id}')">Delete</button>
                </td>
            `;
            tr.style.borderBottom = '1px solid rgba(255,255,255,0.05)';
            eventsList.appendChild(tr);
        });
    }

    // Attach global delete function for onclick
    window.deleteEvent = function(id) {
        if(confirm('Are you sure you want to delete this event?')) {
            let events = getEvents();
            events = events.filter(e => e.id !== id);
            saveEvents(events);
            renderAdminEvents();
        }
    };

    adminForm.addEventListener('submit', (e) => {
        e.preventDefault();
        const newEvent = {
            id: 'e' + Date.now().toString(36), // simple unique ID
            title: document.getElementById('add-title').value.trim(),
            date: document.getElementById('add-date').value.trim(),
            location: document.getElementById('add-location').value.trim(),
            price: document.getElementById('add-price').value.trim(),
            image: document.getElementById('add-image').value.trim()
        };

        const events = getEvents();
        events.push(newEvent);
        saveEvents(events);
        
        adminForm.reset();
        renderAdminEvents();
    });

    renderAdminEvents();
}

// --- Initialization Router ---
document.addEventListener('DOMContentLoaded', () => {
    // Determine which page we are on by path or specific element IDs
    if (document.getElementById('events-container')) {
        initIndexPage();
    } else if (document.getElementById('signup-form')) {
        initSignupPage();
    } else if (document.getElementById('login-form')) {
        initLoginPage();
    } else if (document.getElementById('payment-form')) {
        initPaymentPage();
    } else if (document.getElementById('ticket-display')) {
        initTicketPage();
    } else if (document.getElementById('admin-events-list')) {
        initAdminPage();
    }
});
