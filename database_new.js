const sqlite3 = require('sqlite3').verbose();
const path = require('path');

// Connect to the database (or create it if it doesn't exist)
const db = new sqlite3.Database(path.join(__dirname, 'club.db'), sqlite3.OPEN_READWRITE | sqlite3.OPEN_CREATE, (err) => {
    if (err) {
        console.error('Database connection error:', err.message);
        process.exit(1); // Exit if we can't connect to the database
    }
    console.log('Connected to the club database.');
});

// Create tables and set up database schema
db.serialize(() => {
    // Users table
    db.run(`CREATE TABLE IF NOT EXISTS users (
        id INTEGER PRIMARY KEY AUTOINCREMENT,
        email TEXT NOT NULL UNIQUE,
        password_hash TEXT NOT NULL,
        role TEXT NOT NULL DEFAULT 'member',
        name TEXT,
        first_name TEXT,
        last_name TEXT,
        mobile_no TEXT,
        roll_no TEXT,
        gender TEXT,
        bio TEXT
    )`);

    // Events table (include image_url for event pictures)
    db.run(`CREATE TABLE IF NOT EXISTS events (
        id INTEGER PRIMARY KEY AUTOINCREMENT,
        title TEXT NOT NULL,
        date TEXT NOT NULL,
        time TEXT NOT NULL,
        location TEXT NOT NULL,
        description TEXT,
        registration_link TEXT,
        image_url TEXT
    )`);

    // Announcements table
    db.run(`CREATE TABLE IF NOT EXISTS announcements (
        id INTEGER PRIMARY KEY AUTOINCREMENT,
        title TEXT NOT NULL,
        content TEXT NOT NULL,
        created_at DATETIME DEFAULT CURRENT_TIMESTAMP
    )`);

    // Resources table
    db.run(`CREATE TABLE IF NOT EXISTS resources (
        id INTEGER PRIMARY KEY AUTOINCREMENT,
        title TEXT NOT NULL,
        link TEXT NOT NULL,
        description TEXT,
        image_url TEXT
    )`);

    // Board members table
    db.run(`CREATE TABLE IF NOT EXISTS board_members (
        id INTEGER PRIMARY KEY AUTOINCREMENT,
        name TEXT NOT NULL,
        role TEXT NOT NULL,
        category TEXT NOT NULL DEFAULT 'Core',
        photo_url TEXT,
        email TEXT,
        linkedin_url TEXT,
        github_url TEXT
    )`);

    // Gallery sections table
    db.run(`CREATE TABLE IF NOT EXISTS gallery_sections (
        id INTEGER PRIMARY KEY AUTOINCREMENT,
        title TEXT NOT NULL,
        image_url_1 TEXT,
        image_url_2 TEXT,
        image_url_3 TEXT,
        image_url_4 TEXT,
        image_url_5 TEXT,
        image_url_6 TEXT
    )`);

    // Settings table with timestamps
    db.run(`CREATE TABLE IF NOT EXISTS settings (
        key TEXT PRIMARY KEY,
        value TEXT,
        created_at DATETIME DEFAULT CURRENT_TIMESTAMP,
        updated_at DATETIME DEFAULT CURRENT_TIMESTAMP
    )`);

    // Insert default settings
    const defaultSettings = [
        { key: 'club_name', value: 'Your Club Name' },
        { key: 'hero_title', value: 'Welcome to [Your Club Name]!' },
        { key: 'hero_subtitle', value: 'The best place on campus to learn, connect, and grow.' },
        { key: 'mission_statement', value: 'Our club is dedicated to...' },
        { key: 'contact_email', value: 'yourclub@yourschool.edu' },
        { key: 'club_ranking', value: '#1 Biggest Club' },
        { key: 'months_active', value: '12+' },
        { key: 'core_members', value: '20+' },
        { key: 'workshops_conducted', value: '50+' },
        { key: 'partnerships', value: '5+' },
        { key: 'why_join_1_title', value: 'Cutting-edge Learning' },
        { key: 'why_join_1_text', value: 'Access to the latest technologies and resources.' },
        { key: 'why_join_2_title', value: 'Community Building' },
        { key: 'why_join_2_text', value: 'Connect with like-minded peers.' },
        { key: 'why_join_3_title', value: 'Leadership Opportunities' },
        { key: 'why_join_3_text', value: 'Develop leadership skills.' },
        { key: 'why_join_4_title', value: 'Industry Exposure' },
        { key: 'why_join_4_text', value: 'Get access to professionals and opportunities.' },
        { key: 'vision_subtitle', value: 'We envision a future where technology serves humanity.' },
        { key: 'vision_1_title', value: 'Innovation' },
        { key: 'vision_1_text', value: 'Fostering creativity and breakthrough thinking.' },
        { key: 'vision_2_title', value: 'Collaboration' },
        { key: 'vision_2_text', value: 'Building bridges between academia and industry.' },
        { key: 'vision_3_title', value: 'Learning' },
        { key: 'vision_3_text', value: 'Embracing continuous improvement.' },
        { key: 'social_instagram', value: '#' },
        { key: 'social_discord', value: '#' },
        { key: 'social_linkedin', value: '#' },
        { key: 'social_github', value: '#' }
    ];

    // Prepare and execute insert statements for default settings
    const insertStmt = db.prepare('INSERT OR IGNORE INTO settings (key, value) VALUES (?, ?)');
    defaultSettings.forEach(setting => {
        insertStmt.run(setting.key, setting.value);
    });
    insertStmt.finalize();

    // Migration: ensure events table has image_url column for older DBs
    db.all("PRAGMA table_info('events')", (err, cols) => {
        if (err) {
            console.error('Error reading events table info for migration:', err.message);
            return;
        }
        const hasImageUrl = cols && cols.some(c => c.name === 'image_url');
        if (!hasImageUrl) {
            db.run("ALTER TABLE events ADD COLUMN image_url TEXT", (alterErr) => {
                if (alterErr) console.error('Error adding image_url column to events:', alterErr.message);
                else console.log('Migration: added image_url column to events table');
            });
        }
    });
});

// Handle process termination
process.on('exit', () => {
    db.close((err) => {
        if (err) {
            console.error('Error closing database:', err.message);
        }
    });
});

module.exports = db;