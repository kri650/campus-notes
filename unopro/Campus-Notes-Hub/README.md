# 🎨 Campus Notes Hub - Premium Edition

## ✨ Overview
The **Campus Notes Hub** is a premium web application featuring a unique **Navy + Gold design system** that allows students to collaborate, share, and access high-quality academic notes. Built with a professional, formal aesthetic that stands out from generic educational platforms.

### 🎯 What Makes It Premium?
- **Unique Design**: Navy + Gold color scheme (not generic purple)
- **Glassmorphism**: Modern depth with backdrop-filter effects
- **3D Micro-interactions**: Premium hover animations throughout
- **Animated Gradients**: Living, breathing interface
- **Professional Typography**: Poppins + Inter font pairing
- **Executive Aesthetic**: Formal and sophisticated UI/UX

### 🚀 Quick Start
```bash
# Backend (Port 5000)
cd backend && npm run dev

# Frontend (Port 3000)
cd frontend && NODE_OPTIONS=--openssl-legacy-provider npm start
```

**Access**: http://localhost:3000

---

## 📊 Project Status: 89% Complete (25/28 Features)

### ✅ Core Features
- [x] JWT Authentication + bcrypt
- [x] User profiles with avatars
- [x] Dashboard with statistics
- [x] Multi-step upload wizard
- [x] Advanced search & filters
- [x] Instagram-style comments
- [x] User following system
- [x] Real-time notifications
- [x] Note detail pages
- [x] Responsive mobile design

### ✅ Premium UI (100% Complete)
- [x] Animated hero section
- [x] 3D note cards with gold accents
- [x] Glassmorphism auth page
- [x] Premium dashboard
- [x] Gold progress wizard
- [x] Professional header/footer
- [x] Premium search interface

### ⏳ Optional Features
- [ ] PDF viewer/preview
- [ ] Admin moderation panel
- [ ] Social sharing (WhatsApp, Twitter, Facebook)

---

## 🎨 Design System

### Color Palette
```css
Navy:  #0f1729, #1a2332, #2d3e5f  /* Professional depth */
Gold:  #d4af37, #f4d03f            /* Premium accents */
```

### Typography
- **Display**: Poppins (600, 700, 800) - Headings & CTAs
- **Body**: Inter (400, 500, 600, 700) - Content & UI

### Key Effects
- ✨ Glassmorphism (backdrop-filter: blur 40px)
- 🎯 3D Transforms (translateY + rotateX)
- 🌊 Animated Gradients (15s shift)
- ⚡ Gold Shimmer (3s animation)
- 💫 Ripple Effects (button interactions)

---

## Project Structure
```
Campus-Notes-Hub
├── backend
│   ├── src
│   │   ├── controllers
│   │   ├── models
│   │   ├── routes
│   │   ├── middleware
│   │   ├── utils
│   │   ├── config
│   │   ├── app.js
│   │   └── server.js
│   ├── package.json
│   ├── .env.example
│   ├── .gitignore
│   └── README.md
├── frontend
│   ├── package.json
│   ├── public
│   ├── src
│   ├── .env
│   ├── .gitignore
│   └── README.md
├── package.json
├── .gitignore
└── README.md
```

## Backend
The backend is built using Node.js and Express. It handles user authentication and note management.

### Key Features
- User registration and login
- Create, read, update, and delete notes
- Middleware for authentication

### Setup
1. Navigate to the `backend` directory.
2. Install dependencies: `npm install`.
3. Create a `.env` file based on `.env.example` and configure your MongoDB connection.
4. Start the server: `node src/server.js`.

## Frontend
The frontend is built using React. It provides a user-friendly interface for interacting with the notes.

### Key Features
- User authentication
- Note management interface
- Responsive design

### Setup
1. Navigate to the `frontend` directory.
2. Install dependencies: `npm install`.
3. Start the development server: `npm start`.

## Contributing
Contributions are welcome! Please open an issue or submit a pull request for any enhancements or bug fixes.

## License
This project is licensed under the MIT License.