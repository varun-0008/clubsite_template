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

// Create the users table
db.serialize(() => {
    db.run(`CREATE TABLE IF NOT EXISTS users (
        id INTEGER PRIMARY KEY AUTOINCREMENT,
        email TEXT NOT NULL UNIQUE,
        password_hash TEXT NOT NULL,        
        role TEXT NOT NULL DEFAULT 'member',
        name TEXT, /* Full Name */
        first_name TEXT,
        last_name TEXT,
        mobile_no TEXT,
        roll_no TEXT,        
        gender TEXT,
        bio TEXT
    )`, (err) => {
        if (err) console.error(err.message);
        else console.log("Users table created or already exists.");
    });

    // Create other tables for dynamic content
    db.run(`CREATE TABLE IF NOT EXISTS events (
        id INTEGER PRIMARY KEY AUTOINCREMENT,
        title TEXT NOT NULL,
        date TEXT NOT NULL,
        time TEXT NOT NULL,
        location TEXT NOT NULL,
        description TEXT,
        registration_link TEXT
    )`, (err) => { if (err) console.error(err.message); });

    db.run(`CREATE TABLE IF NOT EXISTS announcements (
        id INTEGER PRIMARY KEY AUTOINCREMENT,
        title TEXT NOT NULL,
        content TEXT NOT NULL,
        created_at DATETIME DEFAULT CURRENT_TIMESTAMP
    )`, (err) => { if (err) console.error(err.message); });

    db.run(`CREATE TABLE IF NOT EXISTS resources (
        id INTEGER PRIMARY KEY AUTOINCREMENT,
        title TEXT NOT NULL,
        link TEXT NOT NULL,
        description TEXT
    )`, (err) => { if (err) console.error(err.message); });

    // Create board_members table for public display
    db.run(`CREATE TABLE IF NOT EXISTS board_members (
        id INTEGER PRIMARY KEY AUTOINCREMENT,
        name TEXT NOT NULL,
        role TEXT NOT NULL,
        category TEXT NOT NULL DEFAULT 'Core', /* Leadership, Core, Technical */
        photo_url TEXT,
        email TEXT,
        linkedin_url TEXT,
        github_url TEXT
    )`, (err) => { if (err) console.error(err.message); });

    db.run(`CREATE TABLE IF NOT EXISTS settings (
        key TEXT PRIMARY KEY,
        value TEXT,
        created_at DATETIME DEFAULT CURRENT_TIMESTAMP,
        updated_at DATETIME DEFAULT CURRENT_TIMESTAMP
    )`, function(err) {
        if (err) {
            console.error('Error creating settings table:', err.message);
            return;
        }
        console.log('Settings table created or already exists');
        
        // Insert default settings if they don't exist
        const settings = [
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
                { key: 'why_join_1_text', value: 'Access to the latest Microsoft technologies, tools, and learning resources. Stay ahead with hands-on workshops and expert-led sessions.' },
                { key: 'why_join_2_title', value: 'Community Building' },
                { key: 'why_join_2_text', value: 'Connect with like-minded peers, build lasting relationships, and collaborate on exciting projects that make a real impact.' },
                { key: 'why_join_3_title', value: 'Leadership Opportunities' },
                { key: 'why_join_3_text', value: 'Develop leadership skills by organizing events, mentoring juniors, and taking on responsibilities that shape your future.' },
                { key: 'why_join_4_title', value: 'Industry Exposure' },
                { key: 'why_join_4_text', value: 'Get direct access to industry professionals, internship opportunities, and insights into the latest tech trends and career paths.' },
                { key: 'vision_subtitle', value: 'We envision a future where technology serves humanity, and every student has the opportunity to be a part of that transformation.' },
                { key: 'vision_1_title', value: 'Innovation' },
                { key: 'vision_1_text', value: 'Fostering a culture of creativity and breakthrough thinking that drives technological advancement.' },
                { key: 'vision_2_title', value: 'Collaboration' },
                { key: 'vision_2_text', value: 'Building bridges between students, faculty, and industry to create meaningful partnerships.' },
                { key: 'vision_3_title', value: 'Continuous Learning' },
                { key: 'vision_3_text', value: 'Embracing lifelong learning and staying at the forefront of technological evolution.' },
                { key: 'social_instagram', value: '#' },
                { key: 'social_discord', value: '#' },
                { key: 'social_linkedin', value: '#' },
                { key: 'social_github', value: '#' }
            ];
            settings.forEach(s => db.run(`INSERT OR IGNORE INTO settings (key, value) VALUES (?, ?)`, [s.key, s.value]));
        }
    });
});

module.exports = db;