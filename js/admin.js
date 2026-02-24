document.addEventListener('DOMContentLoaded', () => {
    const logoutBtn = document.getElementById('logout-btn');
    if (logoutBtn) {
        logoutBtn.addEventListener('click', async () => {
            await fetch('/api/logout', { method: 'POST' });
            window.location.href = '/get-started.html';
        });
    }

    // --- Generic CRUD Helper Functions ---
    const fetchData = async (endpoint) => {
        const response = await fetch(`/api/admin/${endpoint}`);
        if (!response.ok) {
            console.error(`Failed to fetch ${endpoint}`);
            return [];
        }
        return response.json();
    };

    const postData = async (endpoint, data) => {
        return fetch(`/api/admin/${endpoint}`, {
            method: 'POST',
            headers: { 'Content-Type': 'application/json' },
            body: JSON.stringify(data)
        });
    };

    const putData = async (endpoint, id, data) => {
        return fetch(`/api/admin/${endpoint}/${id}`, {
            method: 'PUT',
            headers: { 'Content-Type': 'application/json' },
            body: JSON.stringify(data)
        });
    };

    const deleteData = async (endpoint, id) => {
        return fetch(`/api/admin/${endpoint}/${id}`, { method: 'DELETE' });
    };

    // --- Settings Management ---
    const settingsForm = document.getElementById('settings-form');
    const loadSettings = async () => {
        const response = await fetch('/api/settings');
        const settingsData = await response.json();
        for (const key in settingsData) {
            if (settingsForm.elements[key]) {
                settingsForm.elements[key].value = settingsData[key];
            }
        }
    };
    settingsForm.addEventListener('submit', async (e) => {
        e.preventDefault();
        const formData = new FormData(settingsForm);
        const data = {};
        formData.forEach((value, key) => {
            data[key] = value;
        });

        // Client-side validation for contact email
        if (data.contact_email && !/^[^\s@]+@[^\s@]+\.[^\s@]+$/.test(data.contact_email)) {
            alert('Please enter a valid contact email address.');
            return;
        }

        const response = await fetch('/api/admin/settings', {
            method: 'PUT',
            headers: { 'Content-Type': 'application/json' },
            body: JSON.stringify(data),
        });

        if (response.ok) {
            alert('Settings updated successfully!');
        } else {
            alert('Failed to update settings.');
        }
    });

    // --- Generic Section Manager Factory ---
    const manageSection = async (sectionName, formId, listId, fields, renderFn) => {
        const form = document.getElementById(formId);
        const list = document.getElementById(listId);
        const submitBtn = form.querySelector('button[type="submit"]');
        const cancelBtn = form.querySelector('button[type="button"]');
        const originalSubmitText = submitBtn.textContent;

        const render = (items) => {
            list.innerHTML = '';
            items.forEach(item => {
                const itemEl = document.createElement('div');
                itemEl.className = 'data-item';

                const contentEl = document.createElement('div');
                const renderedContent = renderFn(item);
                if (typeof renderedContent === 'string') {
                    contentEl.innerHTML = renderedContent;
                } else {
                    contentEl.appendChild(renderedContent);
                }

                const deleteBtn = document.createElement('button');
                deleteBtn.textContent = 'Delete';
                deleteBtn.className = 'auth-button'; // Re-use button style
                deleteBtn.onclick = async () => {
                    if (confirm('Are you sure you want to delete this item?')) {
                        await deleteData(sectionName, item.id);
                        load();
                    }
                };

                const editBtn = document.createElement('button');
                editBtn.textContent = 'Edit';
                editBtn.className = 'auth-button';
                editBtn.style.marginRight = '0.5rem';
                editBtn.onclick = () => {
                    // Populate form for editing
                    ['id', ...fields].forEach(field => {
                        if (form[field]) form[field].value = item[field] || '';
                    });
                    form.id.value = item.id; // Set the hidden ID
                    submitBtn.textContent = 'Update Item';
                    if (cancelBtn) cancelBtn.style.display = 'inline-block';
                    form.classList.add('editing');
                    form.scrollIntoView({ behavior: 'smooth' });
                };

                const buttonContainer = document.createElement('div');
                buttonContainer.appendChild(editBtn);
                buttonContainer.appendChild(deleteBtn);

                itemEl.appendChild(contentEl);
                itemEl.appendChild(buttonContainer);
                list.appendChild(itemEl);
            });
        };

        const load = async () => {
            const items = await fetchData(sectionName);
            render(items);
        };

        form.addEventListener('submit', async (e) => {
            e.preventDefault();
            const id = form.id.value;
            const data = {};
            fields.forEach(field => { if(form[field]) data[field] = form[field].value });

            if (id) { // If ID exists, we are updating
                await putData(sectionName, id, data);
            } else { // Otherwise, we are creating
                await postData(sectionName, data);
            }

            resetForm();
            load();
        });

        const resetForm = () => {
            form.reset();
            form.id.value = ''; // Clear the hidden ID
            if (originalSubmitText) submitBtn.textContent = originalSubmitText;
            if (cancelBtn) cancelBtn.style.display = 'none';
            form.classList.remove('editing');
        };

        if (cancelBtn) cancelBtn.addEventListener('click', resetForm);

        load();
    };

    // --- Initialize all manageable sections ---
    loadSettings();

    manageSection('events', 'event-form', 'events-list',
        ['title', 'date', 'time', 'location', 'description', 'registration_link', 'image_url'], // 'id' is handled automatically
        (item) => `<div><p><strong>${item.title}</strong></p><p>${item.date} at ${item.time} - ${item.location}</p></div>`
    );

    manageSection('announcements', 'announcement-form', 'announcements-list',
        ['title', 'content'], // 'id' is handled automatically
        (item) => `<div><p><strong>${item.title}</strong></p><p>${item.content}</p></div>`
    );

    manageSection('resources', 'resource-form', 'resources-list',
        ['title', 'link', 'description', 'image_url'], // 'id' is handled automatically
        (item) => `<div><p><strong>${item.title}</strong></p><p><a href="${item.link}" target="_blank">${item.link}</a></p></div>`
    );

    manageSection('gallery_sections', 'gallery-section-form', 'gallery-sections-list',
        ['title', 'image_url_1', 'image_url_2', 'image_url_3', 'image_url_4', 'image_url_5', 'image_url_6'],
        (item) => `<div><p><strong>${item.title}</strong></p></div>`
    );

    manageSection('board_members', 'board-member-form', 'board-members-list',
        ['name', 'role', 'category', 'email', 'photo_url', 'linkedin_url', 'github_url'],
        (item) => {
            // Use DOM creation for a more robust and secure render function
            const container = document.createElement('div');
            container.style.display = 'flex';
            container.style.alignItems = 'center';
            container.style.gap = '1rem';

            const img = document.createElement('img');
            img.src = item.photo_url || 'images/profile-placeholder.png';
            img.style.width = '50px';
            img.style.height = '50px';
            img.style.borderRadius = '50%';
            img.style.objectFit = 'cover';

            const textInfo = document.createElement('div');
            textInfo.innerHTML = `<p><strong></strong></p><p><span class="role"></span> - <span class="category" style="color: var(--gold);"></span></p>`;
            textInfo.querySelector('strong').textContent = item.name;
            textInfo.querySelector('.role').textContent = item.role;
            textInfo.querySelector('.category').textContent = item.category;

            container.appendChild(img);
            container.appendChild(textInfo);
            return container;
        }
    );

    // --- Special handling for members (read-only) ---
    const loadMembers = async () => {
        const members = await fetchData('members');
        const list = document.getElementById('members-list');
        list.innerHTML = '';
        members.forEach(member => {
            const itemEl = document.createElement('div');
            itemEl.className = 'data-item';
            
            const contentEl = document.createElement('div');
            contentEl.innerHTML = `<p><strong>${member.name || member.email}</strong></p><p>Email: ${member.email} | Roll: ${member.roll_no} | Gender: ${member.gender || 'N/A'}</p>`;
            itemEl.appendChild(contentEl);

            // Add a delete button for each member
            const deleteBtn = document.createElement('button');
            deleteBtn.textContent = 'Delete';
            deleteBtn.className = 'auth-button';
            deleteBtn.onclick = async () => {
                if (confirm(`Are you sure you want to delete the user: ${member.email}? This action cannot be undone.`)) {
                    await deleteData('members', member.id);
                    loadMembers(); // Refresh the list
                }
            };
            itemEl.appendChild(deleteBtn);

            list.appendChild(itemEl);
        });
    };
    loadMembers();
});
