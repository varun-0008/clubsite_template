const navSlide = () => {
    const hamburger = document.querySelector('.hamburger');
    const nav = document.querySelector('.nav-content');
    const navLinks = document.querySelectorAll('.nav-links li');

    if (!hamburger || !nav) return; // Don't run if elements don't exist

    hamburger.addEventListener('click', () => {
        // Toggle Nav
        nav.classList.toggle('nav-active');

        // Animate Links
        navLinks.forEach((link, index) => {
            if (link.style.animation) {
                link.style.animation = '';
            } else {
                link.style.animation = `navLinkFade 0.5s ease forwards ${index / 7 + 0.3}s`;
            }
        });

        // Toggle hamburger animation
        hamburger.classList.toggle('toggle');
    });
};

const handleAuthUI = async () => {
    const authSection = document.querySelector('.auth-section');
    const profilePic = document.querySelector('.profile-pic');
    const authButtonsContainer = document.querySelector('.auth-buttons-container');
    const navLinks = document.querySelector('.nav-links');

    if (!authSection || !profilePic || !authButtonsContainer) return;

    try {
        const response = await fetch('/api/session');
        if (response.ok) {
            const user = await response.json();
            if (user && user.loggedIn) {
                // User is logged in
                profilePic.style.display = 'none'; // Hide the profile picture circle
                authButtonsContainer.innerHTML = `
                    <a href="/profile.html" class="auth-button">Profile</a>
                    <a href="#" id="logout-btn" class="auth-button signup">Logout</a>
                `;

                // Add Admin link if user is an admin
                if (user.isAdmin) {
                    const adminLink = document.createElement('li');
                    adminLink.innerHTML = `<a href="/admin/admin.html">Admin</a>`;
                    navLinks.appendChild(adminLink);
                }

                document.getElementById('logout-btn').addEventListener('click', async (e) => {
                    e.preventDefault();
                    await fetch('/api/logout', { method: 'POST' });
                    window.location.href = '/login.html';
                });

            } else {
                // User is not logged in
                profilePic.style.display = 'none';
                authButtonsContainer.innerHTML = `
                    <a href="/login.html" class="auth-button login">Login</a>
                    <a href="/signup.html" class="auth-button signup">Sign Up</a>
                `;
            }
        }
    } catch (error) {
        console.error('Session check failed:', error);
        // Assume logged out on error
        profilePic.style.display = 'none';
    }
};

// New function to handle dynamic page settings from the database
const handlePageSettings = async () => {
    try {
        const response = await fetch('/api/settings');
        if (!response.ok) return;
        const settings = await response.json();

        // --- Update Footer ---
        const footerCopyright = document.getElementById('footer-copyright');
        if (footerCopyright) {
            footerCopyright.textContent = `© ${new Date().getFullYear()} ${settings.club_name || 'Alan Turing Club'}. All Rights Reserved.`;
        }
        const contactEmailLink = document.getElementById('footer-contact-email');
        if (contactEmailLink) {
            contactEmailLink.textContent = settings.contact_email || 'yourclub@yourschool.edu';
            contactEmailLink.href = `mailto:${settings.contact_email}`;
        }
        const instagramLink = document.getElementById('social-instagram-link');
        if (instagramLink) instagramLink.href = settings.social_instagram || '#';

        const discordLink = document.getElementById('social-discord-link');
        if (discordLink) discordLink.href = settings.social_discord || '#';

        const linkedinLink = document.getElementById('social-linkedin-link');
        if (linkedinLink) linkedinLink.href = settings.social_linkedin || '#';

        const githubLink = document.getElementById('social-github-link');
        if (githubLink) githubLink.href = settings.social_github || '#';


        // --- Update Homepage Specific Elements (if they exist) ---
        const heroTitle = document.querySelector('.hero-text h1');
        if (heroTitle && heroTitle.querySelector('.gradient-text')) {
            heroTitle.innerHTML = `Welcome to <span class="gradient-text">${settings.club_name}</span>`;
        }
        const heroSubtitle = document.querySelector('.hero-text p');
        if (heroSubtitle) heroSubtitle.textContent = settings.hero_subtitle;

        const memberCount = document.getElementById('member-count');
        if(memberCount) memberCount.textContent = `${settings.member_count || 0}+`;

        const eventCount = document.getElementById('event-count');
        if(eventCount) eventCount.textContent = `${settings.event_count || 0}+`;

        const clubRanking = document.getElementById('club-ranking');
        if (clubRanking) {
            const rankingText = settings.club_ranking || '#1 Biggest Club';
            clubRanking.textContent = rankingText.split(' ')[0];
            const rankingP = document.querySelector('#club-ranking + p');
            if(rankingP) rankingP.textContent = rankingText.substring(rankingText.indexOf(' ') + 1);
        }

        const elementsToUpdate = {
            'months-active': settings.months_active || '12+',
            'core-members': settings.core_members || '20+',
            'workshops-conducted': settings.workshops_conducted || '50+',
            'partnerships': settings.partnerships || '5+',
            'why-join-1-title': settings.why_join_1_title,
            'why-join-1-text': settings.why_join_1_text,
            'why-join-2-title': settings.why_join_2_title,
            'why-join-2-text': settings.why_join_2_text,
            'why-join-3-title': settings.why_join_3_title,
            'why-join-3-text': settings.why_join_3_text,
            'why-join-4-title': settings.why_join_4_title,
            'why-join-4-text': settings.why_join_4_text,
            'vision-subtitle': settings.vision_subtitle,
            'vision-1-title': settings.vision_1_title,
            'vision-1-text': settings.vision_1_text,
            'vision-2-title': settings.vision_2_title,
            'vision-2-text': settings.vision_2_text,
            'vision-3-title': settings.vision_3_title,
            'vision-3-text': settings.vision_3_text,
        };

        for (const id in elementsToUpdate) {
            const el = document.getElementById(id);
            if (el) el.textContent = elementsToUpdate[id];
        }
    } catch (error) {
        console.error('Failed to load page settings:', error);
    }
};

// Run on every page load
document.addEventListener('DOMContentLoaded', () => {
    navSlide();
    handleAuthUI();
    handlePageSettings();
});
