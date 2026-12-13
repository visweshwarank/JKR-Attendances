# JKR NEXORA Attendance

Static HTML/CSS/JS attendance app for employees and students.

## Structure

```
JKR-Attendances/
├── login.html                 # Login (entry point)
├── index.html                 # Redirects to login.html
├── pages/                     # Admin views
├── assets/
│   ├── images/                # Logo, favicon, loader, login background
│   └── icons/
├── css/
│   ├── base/                  # Reset and design tokens
│   ├── layout/                # Shell, sidebar, header
│   ├── components/            # Cards, tables, forms, modals, loader
│   ├── pages/                 # Page-specific styles
│   └── main.css               # Imports the shared CSS layers
├── js/
│   ├── config/constants.js    # Storage keys, menu, demo login
│   ├── services/              # Auth and localStorage/API helpers
│   ├── components/            # Sidebar, modal, notification helpers
│   ├── pages/                 # Page logic
│   └── main.js                # App shell (sidebar, header, SPA iframe)
└── README.md
```

## Run locally

Serve the folder with MAMP (Apache) or any static server:

`http://localhost/JKR-Attendances/`

Demo login: `admin` / `admin123`

## Notes

- Shared UI lives in `css/main.css` (`@import` of base, layout, and components).
- Each feature page in `pages/` loads `css/pages/*.css` and `js/pages/*.js`.
- `js/main.js` mounts the sidebar/header and loads other pages in an iframe so the shell does not full-reload.
