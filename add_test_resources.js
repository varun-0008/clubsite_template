const db = require('./database_new.js');

// Add image_url column to resources table if it doesn't exist
db.all("PRAGMA table_info('resources')", (err, cols) => {
    if (err) {
        console.error('Error reading resources table info:', err.message);
        return;
    }
    const hasImageUrl = cols && cols.some(c => c.name === 'image_url');
    if (!hasImageUrl) {
        console.log('Adding image_url column to resources table...');
        db.run("ALTER TABLE resources ADD COLUMN image_url TEXT", (alterErr) => {
            if (alterErr) {
                console.error('Error adding image_url column:', alterErr.message);
            } else {
                console.log('Successfully added image_url column to resources table');
                // Now add the test resources
                addTestResources();
            }
        });
    } else {
        console.log('image_url column already exists in resources table');
        addTestResources();
    }
});

const testResources = [
    {
        title: 'Programming Guide',
        link: 'https://example.com/guide',
        description: 'Comprehensive programming guide for beginners',
        image_url: 'https://picsum.photos/300/200?random=1'
    },
    {
        title: 'Web Development Tutorial',
        link: 'https://example.com/tutorial',
        description: 'Learn web development from scratch',
        image_url: 'https://picsum.photos/300/200?random=2'
    },
    {
        title: 'Database Design Tips',
        link: 'https://example.com/database',
        description: 'Essential tips for database design',
        image_url: 'https://picsum.photos/300/200?random=3'
    }
];

function addTestResources() {
    console.log('Adding test resources...');
    let completed = 0;
    
    for (const resource of testResources) {
        db.run(
            'INSERT INTO resources (title, link, description, image_url) VALUES (?, ?, ?, ?)',
            [resource.title, resource.link, resource.description, resource.image_url],
            function(err) {
                if (err) {
                    console.error('Error adding resource:', err);
                } else {
                    console.log('Added resource:', resource.title, 'with ID:', this.lastID);
                }
                completed++;
                if (completed === testResources.length) {
                    console.log('Finished adding test resources');
                    db.close((err) => {
                        if (err) console.error('Error closing database:', err);
                        else console.log('Database closed');
                        process.exit(0);
                    });
                }
            }
        );
    }
}