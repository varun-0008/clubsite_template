# Alan Turing Club Web Application

## Overview
This is a Node.js + Express web application for the Alan Turing Club. It provides:
- Public pages (home, events, resources, gallery, etc.)
- Member signup/login and profile management
- Admin panel for managing club content (events, announcements, gallery, board members, resources, settings)

## Admin Login Credentials
**Email:** alanturingmruh2025@gmail.com  
**Password:** ATCLUBMRUH2025

> **Important:** These credentials are hardcoded in the source code for demo/testing. **Do NOT use these in production!**

## How to Run (Step-by-Step)
1. **Install Node.js** (if not already installed)
   - Download from [nodejs.org](https://nodejs.org/)
2. **Install dependencies**
   - Open a terminal in the project folder and run:
     ```powershell
     npm install
     ```
3. **Start the server**
   - Run:
     ```powershell
     node server.js
     ```
   - You should see: `Server running at http://localhost:3000`
4. **Open the website**
   - Go to [http://localhost:3000/get-started.html](http://localhost:3000/get-started.html) for the landing page
   - Go to [http://localhost:3000/admin/admin.html](http://localhost:3000/admin/admin.html) for the admin panel

## Technologies Used
- **Node.js**: JavaScript runtime for server-side code
- **Express**: Web framework for routing and middleware
- **SQLite**: Lightweight database (via `sqlite3` and `connect-sqlite3`)
- **bcrypt**: Password hashing for user security
- **express-session**: Session management for login/logout
- **HTML/CSS/JS**: Frontend pages and scripts
- **Poppins**: Google Fonts for modern typography

## Dependencies
All dependencies are listed in `package.json`. Key ones:
- `express`
- `sqlite3`
- `bcrypt`
- `express-session`
- `connect-sqlite3`

Install all with:
```powershell
npm install
```

## Security Flaws (If Deployed As-Is)
**This code is for demo/learning. DO NOT deploy without fixing these issues!**

1. **Hardcoded Admin Credentials**
   - Anyone with the code can see and use the admin email/password.
   - Solution: Use environment variables and a secure password manager.
2. **No HTTPS**
   - All data (including passwords) is sent in plain text.
   - Solution: Use HTTPS with SSL certificates.
3. **No Rate Limiting / Brute Force Protection**
   - Attackers can try many passwords quickly.
   - Solution: Add rate limiting and lockout after failed attempts.
4. **No Email Verification**
   - Anyone can sign up with any email.
   - Solution: Add email verification for new users.
5. **Session Secret Hardcoded**
   - The session secret is visible in the code.
   - Solution: Store secrets in environment variables.
6. **No Input Validation/Sanitization**
   - Could be vulnerable to SQL injection or XSS if not careful.
   - Solution: Use parameterized queries and sanitize all user input.
7. **No Password Strength Enforcement**
   - Users can set weak passwords.
   - Solution: Require strong passwords.
8. **No Logging/Monitoring**
   - No alerts for suspicious activity.
   - Solution: Add logging and monitoring tools.
9. **Uploads Directory**
   - If file uploads are enabled, could be a risk for malware.
   - Solution: Validate and scan all uploads.

## How to Change Admin Credentials
- Open `server.js` and update these lines:
  ```js
  const ADMIN_EMAIL = 'your_new_email@example.com';
  const ADMIN_PASSWORD = 'your_new_password';
  ```
- Restart the server after changes.

## How to Add More Features
- Follow the structure in `server.js` for new endpoints.
- Add new HTML pages in the root or relevant folders.
- Update the database schema in `database_new.js` as needed.

## Getting Help
If you get stuck:
- Check the terminal for error messages.
- Make sure all dependencies are installed.
- Ask for help or search for errors online (Stack Overflow, GitHub, etc.).

---
**For production, always secure your app before deploying!**
**developed by**
- K.Varun
- kompellivarun@outlook.com
- kompellivarun8 @intsa

**Important extensions for VS code**
- sqlite viewer
- git copilot for help

**Things that admin panel can't do**
- it can't add or remove logos
- cannot change the design
- cannot change pics of the cards, but can only change the text

**Always clear history after admin login for additional security**