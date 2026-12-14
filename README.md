# SkillsHub.ng — Nigerian Digital E-Learning & Business Skills Academy

SkillsHub.ng is a full-stack online learning management system (LMS) designed for Nigerian entrepreneurs, founders, and professionals to master practical business compliance, CAC registration, tax filing, paid advertising, and digital tech skills.

## Tech Stack
- **Frontend:** React (Vite), React Router DOM, Custom CSS3
- **Backend:** Node.js, Express.js, JSON Web Tokens (JWT), bcryptjs
- **Database:** MySQL (`skillshub_db` via XAMPP / phpMyAdmin)

## Key Features
- **Role-Based Authentication:** Secure registration and login for **Students**, **Instructors**, and **Administrators** with encrypted passwords and protected routes.
- **Course Catalogue & Search:** Filterable course directory across multiple business and tech categories.
- **Checkout & Enrollment Flow:** Naira (`₦`) checkout verification (`SHUB-PAY-...`) that automatically records paid enrollments in MySQL.
- **Protected Video Player (`/learn/:courseId`):** Streams HD video lessons exclusively to enrolled, paying students.
- **Instructor Studio:** Allows instructors to publish new courses, attach YouTube/MP4 video links, and edit course prices, titles, and descriptions in real time.
- **Executive Admin Portal:** Platform-wide oversight of users, published courses, and learner support messages.

## Local Setup Instructions

### 1. Database Setup (XAMPP / phpMyAdmin)
1. Start **Apache** and **MySQL** in the XAMPP Control Panel.
2. Open `http://localhost/phpmyadmin` and create a database named `skillshub_db`.
3. Import or run the SQL schema (`users`, `courses`, `enrollments`, `support_messages`).

### 2. Backend Setup (Port 5000)
```bash
cd backend
npm install
npm start