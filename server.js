const express = require('express');
const path = require('path');
const db = require('./database_new.js');
const bcrypt = require('bcrypt');
const session = require('express-session');
const SQLiteStore = require('connect-sqlite3')(session);

const app = express();
const port = 3000;
const saltRounds = 10;

// --- Admin Credentials (Use environment variables in production) ---
const ADMIN_EMAIL = 'alanturingmruh2025@gmail.com';
const ADMIN_PASSWORD = 'ATCLUBMRUH2025';

// --- Middleware Setup ---

// Middleware to parse JSON and form data
app.use(express.json());
app.use(express.urlencoded({ extended: true }));

// Session Middleware
app.use(session({
    store: new SQLiteStore({ db: 'sessions.db', dir: './' }),
    secret: 'your-secret-key', // Replace with a real secret in production
    resave: false,
    saveUninitialized: false,
    cookie: { maxAge: 7 * 24 * 60 * 60 * 1000 } // 1 week
}));

// Middleware to check if user is an admin
const isAdmin = (req, res, next) => {
    if (req.session.user && req.session.user.role === 'admin') {
        return next();
    }
    res.status(403).json({ message: "Forbidden: Admins only." });
};

// Middleware to check if user is logged in
const isLoggedIn = (req, res, next) => {
    if (req.session.user) {
        return next();
    }
    res.status(401).json({ message: "Unauthorized: Please log in." });
};

// Simple email validation utility
const isValidEmail = (email) => {
    if (!email || typeof email !== 'string') return false;
    return /^[^\s@]+@[^\s@]+\.[^\s@]+$/.test(email);
};

// --- Static File Serving ---

// Protect the /admin route and serve files from the 'admin' directory
app.use('/admin', isAdmin, express.static(path.join(__dirname, 'admin')));
app.use(express.static(__dirname)); // Serve public files from the root

// No local file uploads: admin will provide image URL via `image_url` field

// --- API Endpoints ---

// Signup Endpoint
app.post('/api/signup', (req, res) => {
    const { email, password, first_name, last_name, roll_no, mobile_no, gender } = req.body;
    const name = `${first_name} ${last_name}`; // Combine to create full name

    if (!email || !password || !first_name || !last_name || !roll_no) {
        return res.status(400).json({ message: "Please fill out all required fields." });
    }

    bcrypt.hash(password, saltRounds, (err, hash) => {
        if (err) return res.status(500).json({ message: "Error hashing password." });

        const sql = `INSERT INTO users (email, password_hash, name, first_name, last_name, roll_no, mobile_no, gender) VALUES (?, ?, ?, ?, ?, ?, ?, ?)`;
        db.run(sql, [email, hash, name, first_name, last_name, roll_no, mobile_no, gender], function(err) {
            if (err) {
                // 'UNIQUE constraint failed' error
                if (err.errno === 19) return res.status(409).json({ message: "Email already exists." });
                return res.status(500).json({ message: "Database error on user creation." });
            }
            res.status(201).json({ message: "User created successfully!", userId: this.lastID });
        });
    });
});

// Login Endpoint
app.post('/api/login', (req, res) => {
    const { email, password } = req.body;

    if (!email || !password) {
        return res.status(400).json({ message: "Email and password are required." });
    }

    // --- Special Admin Login Check ---
    if (email === ADMIN_EMAIL && password === ADMIN_PASSWORD) {
        console.log("Admin login attempt successful.");
        req.session.user = { id: 'admin', email: ADMIN_EMAIL, role: 'admin' };
        // Respond with a flag for the frontend to handle redirection
        return res.status(200).json({ message: "Admin login successful!", isAdmin: true, user: req.session.user });
    }

    const sql = `SELECT * FROM users WHERE email = ?`;
    db.get(sql, [email], (err, user) => {
        if (err) return res.status(500).json({ message: "Database error on login." });
        if (!user) return res.status(404).json({ message: "User not found." });

        bcrypt.compare(password, user.password_hash, (err, result) => {
            if (err) return res.status(500).json({ message: "Error during password comparison." });
            if (result) {
                // Passwords match
                req.session.user = { id: user.id, email: user.email, role: user.role };
                res.status(200).json({ message: "Login successful!", user: req.session.user });
            } else {
                // Passwords don't match
                res.status(401).json({ message: "Invalid credentials." });
            }
        });
    });
});

// Logout Endpoint
app.post('/api/logout', (req, res) => {
    req.session.destroy(err => {
        if (err) {
            return res.status(500).json({ message: "Could not log out, please try again." });
        }
        res.clearCookie('connect.sid');
        res.status(200).json({ message: "Logout successful." });
    });
});

// Check session status endpoint
app.get('/api/session', (req, res) => {
    if (req.session.user) {
        // User is logged in
        res.status(200).json({ loggedIn: true, user: req.session.user });
    } else {
        // User is not logged in
        res.status(200).json({ loggedIn: false });
    }
});

// --- User Profile API Endpoints ---

// Create a router for protected profile routes
const profileRouter = express.Router();
profileRouter.use(isLoggedIn); // Apply login check to all routes in this router

// Get current user's profile
profileRouter.get('/', (req, res) => {
    const sql = `SELECT id, email, name, bio, roll_no, mobile_no, gender FROM users WHERE id = ?`;
    db.get(sql, [req.session.user.id], (err, row) => {
        if (err) return res.status(500).json({ message: "Database error." });
        if (!row) return res.status(404).json({ message: "User not found." });
        res.json(row);
    });
});

// Update current user's profile
profileRouter.put('/', (req, res) => {
    const { name, bio, roll_no, mobile_no, gender } = req.body;
    const sql = `UPDATE users SET name = ?, bio = ?, roll_no = ?, mobile_no = ?, gender = ? WHERE id = ?`;
    db.run(sql, [name, bio, roll_no, mobile_no, gender, req.session.user.id], function(err) {
        if (err) return res.status(500).json({ message: "Error updating profile." });
        res.status(200).json({ message: "Profile updated successfully." });
    });
});

// Update current user's password
profileRouter.put('/password', (req, res) => {
    const { currentPassword, newPassword } = req.body;
    if (!currentPassword || !newPassword) {
        return res.status(400).json({ message: "All password fields are required." });
    }

    const sqlSelect = `SELECT password_hash FROM users WHERE id = ?`;
    db.get(sqlSelect, [req.session.user.id], (err, user) => {
        if (err) return res.status(500).json({ message: "Database error." });
        if (!user) return res.status(404).json({ message: "User not found." });

        // Check if current password is correct
        bcrypt.compare(currentPassword, user.password_hash, (err, result) => {
            if (err) return res.status(500).json({ message: "Error comparing passwords." });
            if (!result) return res.status(401).json({ message: "Incorrect current password." });

            // Hash new password
            bcrypt.hash(newPassword, saltRounds, (err, hash) => {
                if (err) return res.status(500).json({ message: "Error hashing new password." });

                // Update password in DB
                const sqlUpdate = `UPDATE users SET password_hash = ? WHERE id = ?`;
                db.run(sqlUpdate, [hash, req.session.user.id], function(err) {
                    if (err) return res.status(500).json({ message: "Error updating password." });
                    res.status(200).json({ message: "Password updated successfully." });
                });
            });
        });
    });
});

// Mount the protected router
app.use('/api/profile', profileRouter);

// --- Public Content API Endpoints ---

const createPublicCrudEndpoints = (tableName) => {
    app.get(`/api/${tableName}`, (req, res) => {
        db.all(`SELECT * FROM ${tableName} ORDER BY id DESC`, [], (err, rows) => {
            if (err) return res.status(500).json({ message: `Error fetching ${tableName}.` });
            res.json(rows);
        });
    });
};

createPublicCrudEndpoints('events');
createPublicCrudEndpoints('announcements');
createPublicCrudEndpoints('resources');
createPublicCrudEndpoints('board_members');
createPublicCrudEndpoints('gallery_sections');

app.get('/api/settings', (req, res) => {
    // Use Promise.all to run queries in parallel
    Promise.all([
        new Promise((resolve, reject) => db.all(`SELECT * FROM settings`, [], (err, rows) => err ? reject(err) : resolve(rows))),
        new Promise((resolve, reject) => db.get(`SELECT COUNT(*) as count FROM users`, (err, row) => err ? reject(err) : resolve(row.count))),
        new Promise((resolve, reject) => db.get(`SELECT COUNT(*) as count FROM events`, (err, row) => err ? reject(err) : resolve(row.count))),
    ]).then(([settingsRows, memberCount, eventCount]) => {
        // Convert array of {key, value} to a single object
        const settings = settingsRows.reduce((acc, row) => {
            acc[row.key] = row.value;
            return acc;
        }, {});

        // Add dynamic counts to the settings object
        settings.member_count = memberCount;
        settings.event_count = eventCount;

        res.json(settings);
    }).catch(err => {
        console.error("Error fetching settings and counts:", err);
        res.status(500).json({ message: `Error fetching settings.` });
    });
});

// --- Admin API Endpoints ---

// Generic CRUD factory for admin
const createAdminCrudEndpoints = (tableName, fields) => {
    const placeholders = fields.map(() => '?').join(', ');
    const updatePlaceholders = fields.map(f => `${f} = ?`).join(', ');

    // Get all
    app.get(`/api/admin/${tableName}`, isAdmin, (req, res) => {
        db.all(`SELECT * FROM ${tableName} ORDER BY id DESC`, [], (err, rows) => {
            if (err) {
                console.error(`Error fetching ${tableName}:`, err);
                return res.status(500).json({ message: `Error fetching ${tableName}.` });
            }
            res.json(rows);
        });
    });

    // Create one
    app.post(`/api/admin/${tableName}`, isAdmin, (req, res) => {
        const values = fields.map(f => req.body[f] || null); // Ensure undefined becomes null
        db.run(`INSERT INTO ${tableName} (${fields.join(', ')}) VALUES (${placeholders})`, values, function(err) {
            if (err) {
                console.error(`Error creating ${tableName}:`, err, 'payload:', req.body);
                return res.status(500).json({ message: `Error creating ${tableName}.` });
            }
            res.status(201).json({ id: this.lastID });
        });
    });

    // Update one
    app.put(`/api/admin/${tableName}/:id`, isAdmin, (req, res) => {
        const values = fields.map(f => req.body[f] || null); // Ensure undefined becomes null
        db.run(`UPDATE ${tableName} SET ${updatePlaceholders} WHERE id = ?`, [...values, req.params.id], function(err) {
            if (err) {
                console.error(`Error updating ${tableName} id=${req.params.id}:`, err, 'payload:', req.body);
                return res.status(500).json({ message: `Error updating ${tableName}.` });
            }
            res.status(200).json({ changes: this.changes });
        });
    });

    // Delete one
    app.delete(`/api/admin/${tableName}/:id`, isAdmin, (req, res) => {
        db.run(`DELETE FROM ${tableName} WHERE id = ?`, req.params.id, function(err) {
            if (err) {
                console.error(`Error deleting ${tableName} id=${req.params.id}:`, err);
                return res.status(500).json({ message: `Error deleting ${tableName}.` });
            }
            res.status(200).json({ changes: this.changes });
        });
    });
};

// Create custom admin endpoints for events to handle better error checking
app.get('/api/admin/events', isAdmin, (req, res) => {
    db.all('SELECT * FROM events ORDER BY date DESC, time DESC', [], (err, rows) => {
        if (err) {
            console.error('Error fetching events:', err);
            return res.status(500).json({ message: 'Error fetching events.' });
        }
        res.json(rows);
    });
});

app.post('/api/admin/events', isAdmin, (req, res) => {
    const { title, date, time, location, description, registration_link, image_url } = req.body;

    // Validate required fields
    if (!title || !date || !time || !location) {
        return res.status(400).json({ message: 'Title, date, time, and location are required.' });
    }

    db.run(
        `INSERT INTO events (title, date, time, location, description, registration_link, image_url) 
         VALUES (?, ?, ?, ?, ?, ?, ?)`,
        [title, date, time, location, description || null, registration_link || null, image_url || null],
        function(err) {
            if (err) {
                console.error('Error creating event:', err);
                return res.status(500).json({ message: 'Error creating event.' });
            }
            res.status(201).json({ id: this.lastID });
        }
    );
});

app.put('/api/admin/events/:id', isAdmin, (req, res) => {
    const { title, date, time, location, description, registration_link, image_url } = req.body;
    const { id } = req.params;

    // Validate required fields
    if (!title || !date || !time || !location) {
        return res.status(400).json({ message: 'Title, date, time, and location are required.' });
    }

    // If image_url provided (non-empty), update it; otherwise leave existing value
    const updateWithImage = image_url !== undefined && image_url !== null && String(image_url).trim() !== '';

    const sql = updateWithImage
        ? `UPDATE events SET title = ?, date = ?, time = ?, location = ?, description = ?, registration_link = ?, image_url = ? WHERE id = ?`
        : `UPDATE events SET title = ?, date = ?, time = ?, location = ?, description = ?, registration_link = ? WHERE id = ?`;

    const params = updateWithImage
        ? [title, date, time, location, description || null, registration_link || null, image_url, id]
        : [title, date, time, location, description || null, registration_link || null, id];

    db.run(sql, params, function(err) {
        if (err) {
            console.error('Error updating event:', err);
            return res.status(500).json({ message: 'Error updating event.' });
        }
        if (this.changes === 0) {
            return res.status(404).json({ message: 'Event not found.' });
        }
        res.json({ message: 'Event updated successfully.' });
    });
});

app.delete('/api/admin/events/:id', isAdmin, (req, res) => {
    db.run('DELETE FROM events WHERE id = ?', req.params.id, function(err) {
        if (err) {
            console.error('Error deleting event:', err);
            return res.status(500).json({ message: 'Error deleting event.' });
        }
        if (this.changes === 0) {
            return res.status(404).json({ message: 'Event not found.' });
        }
        res.json({ message: 'Event deleted successfully.' });
    });
});
    // Custom POST for resources with validation and logging to avoid DB constraint 500s
    app.post('/api/admin/resources', isAdmin, (req, res) => {
        const { title, link, description, image_url } = req.body || {};

        // Validate required fields according to DB schema
        if (!title || !link) {
            return res.status(400).json({ message: 'Title and link are required for resources.' });
        }

        db.run(`INSERT INTO resources (title, link, description, image_url) VALUES (?, ?, ?, ?)`,
            [title, link, description || null, image_url || null], function(err) {
                if (err) {
                    console.error('Error creating resource:', err, 'payload:', req.body);
                    return res.status(500).json({ message: 'Error creating resource.' });
                }
                res.status(201).json({ id: this.lastID });
            }
        );
    });

    createAdminCrudEndpoints('announcements', ['title', 'content']);
    createAdminCrudEndpoints('resources', ['title', 'link', 'description', 'image_url']);
    createAdminCrudEndpoints('board_members', ['name', 'role', 'category', 'photo_url', 'email', 'linkedin_url', 'github_url']);
    createAdminCrudEndpoints('gallery_sections', ['title', 'image_url_1', 'image_url_2', 'image_url_3', 'image_url_4', 'image_url_5', 'image_url_6']);

// Special endpoint for members (users)
app.get('/api/admin/members', isAdmin, (req, res) => {
    db.all(`SELECT id, name, email, gender, roll_no, role FROM users`, [], (err, rows) => {
        if (err) return res.status(500).json({ message: `Error fetching members.` });
        res.json(rows);
    });
});

// Special endpoint for deleting a member
app.delete('/api/admin/members/:id', isAdmin, (req, res) => {
    const memberIdToDelete = req.params.id;

    // Safety check: prevent admin from deleting themselves
    if (req.session.user.id == memberIdToDelete) {
        return res.status(400).json({ message: "Action forbidden: You cannot delete your own account." });
    }

    db.run(`DELETE FROM users WHERE id = ?`, memberIdToDelete, function(err) {
        if (err) return res.status(500).json({ message: `Error deleting member.` });
        if (this.changes === 0) return res.status(404).json({ message: "Member not found." });
        res.status(200).json({ message: "Member deleted successfully." });
    });
});

// Special endpoint for settings
app.put('/api/admin/settings', isAdmin, async (req, res) => {
    const settings = req.body;
    if (!settings || Object.keys(settings).length === 0) {
        return res.status(400).json({ message: 'No settings provided for update.' });
    }

    // Trim string values for cleanliness
    Object.keys(settings).forEach(k => {
        if (typeof settings[k] === 'string') settings[k] = settings[k].trim();
    });

    // Validate contact email if present
    if (settings.contact_email && !isValidEmail(settings.contact_email)) {
        return res.status(400).json({ message: 'Invalid contact_email format.' });
    }

    const sql = `UPDATE settings SET value = ?, updated_at = CURRENT_TIMESTAMP WHERE key = ?`;
    
    try {
        await new Promise((resolve, reject) => {
            db.serialize(() => {
                db.run('BEGIN TRANSACTION');
                
                const updates = Object.entries(settings).map(([key, value]) => {
                    return new Promise((resolveUpdate, rejectUpdate) => {
                        db.run(sql, [value, key], (err) => {
                            if (err) {
                                console.error(`Error updating setting ${key}:`, err);
                                rejectUpdate(err);
                            } else {
                                resolveUpdate();
                            }
                        });
                    });
                });

                Promise.all(updates)
                    .then(() => {
                        db.run('COMMIT', resolve);
                    })
                    .catch(err => {
                        db.run('ROLLBACK', () => reject(err));
                    });
            });
        });

        res.status(200).json({ message: 'Settings updated successfully.' });
    } catch (error) {
        console.error('Settings update failed:', error);
        res.status(500).json({ 
            message: 'Error updating settings.',
            error: process.env.NODE_ENV === 'development' ? error.message : undefined
        });
    }
});

const server = app.listen(port, () => {
    console.log(`Server running at http://localhost:${port}`);
});

server.on('error', (err) => {
    if (err.code === 'EADDRINUSE') {
        console.error(`Port ${port} is already in use. Please stop the process using it or set a different PORT environment variable and restart.`);
        process.exit(1);
    } else {
        console.error('Server error:', err);
    }
});