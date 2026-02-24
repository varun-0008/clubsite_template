const db = require('./database_new.js');

function run(sql, params=[]) {
  return new Promise((resolve, reject) => {
    db.run(sql, params, function(err) {
      if (err) return reject(err);
      resolve(this.lastID);
    });
  });
}

function getAll(sql, params=[]) {
  return new Promise((resolve, reject) => {
    db.all(sql, params, (err, rows) => {
      if (err) return reject(err);
      resolve(rows);
    });
  });
}

(async () => {
  try {
    console.log('Starting DB write/read tests...');

    // Events
    const evTitle = 'Test Event ' + Date.now();
    const evId = await run(`INSERT INTO events (title, date, time, location, description, registration_link, image_url) VALUES (?, ?, ?, ?, ?, ?, ?)`,
      [evTitle, '2025-11-02', '12:00', 'Test Location', 'Desc', 'https://example.com', 'https://example.com/img.jpg']);
    console.log('Inserted event id=', evId);
    const events = await getAll('SELECT * FROM events WHERE id = ?', [evId]);
    console.log('Event row:', events[0]);

    // Announcements
    const anTitle = 'Test Ann ' + Date.now();
    const anId = await run(`INSERT INTO announcements (title, content) VALUES (?, ?)`, [anTitle, 'Announcement content']);
    console.log('Inserted announcement id=', anId);
    const anns = await getAll('SELECT * FROM announcements WHERE id = ?', [anId]);
    console.log('Announcement row:', anns[0]);

    // Resources
    const resTitle = 'Test Resource ' + Date.now();
    const resId = await run(`INSERT INTO resources (title, link, description) VALUES (?, ?, ?)`, [resTitle, 'https://resource.example', 'Resource desc']);
    console.log('Inserted resource id=', resId);
    const ress = await getAll('SELECT * FROM resources WHERE id = ?', [resId]);
    console.log('Resource row:', ress[0]);

    // Board members
    const bmName = 'Test Member ' + Date.now();
    const bmId = await run(`INSERT INTO board_members (name, role, category, photo_url, email, linkedin_url, github_url) VALUES (?, ?, ?, ?, ?, ?, ?)`,
      [bmName, 'Tester', 'Core', 'https://example.com/photo.jpg', 'test@example.com', 'https://linkedin', 'https://github']);
    console.log('Inserted board member id=', bmId);
    const bms = await getAll('SELECT * FROM board_members WHERE id = ?', [bmId]);
    console.log('Board member row:', bms[0]);

    // Gallery sections
    const gTitle = 'Test Gallery ' + Date.now();
    const gId = await run(`INSERT INTO gallery_sections (title, image_url_1, image_url_2) VALUES (?, ?, ?)`, [gTitle, 'https://example.com/g1.jpg', 'https://example.com/g2.jpg']);
    console.log('Inserted gallery_section id=', gId);
    const gs = await getAll('SELECT * FROM gallery_sections WHERE id = ?', [gId]);
    console.log('Gallery section row:', gs[0]);

    // Settings read
    const settings = await getAll('SELECT * FROM settings');
    console.log('Settings count:', settings.length);

    console.log('DB tests completed successfully.');
  } catch (err) {
    console.error('DB test error:', err);
  } finally {
    // Close DB and exit
    db.close((e) => {
      if (e) console.error('Error closing DB:', e);
      else console.log('DB closed.');
      process.exit(0);
    });
  }
})();
