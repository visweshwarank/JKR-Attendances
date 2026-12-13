(function (window) {
    window.JKRConfig = {
        STORAGE: {
            session: "jkrSession",
            remember: "jkrRememberUser",
            employees: "jkrEmployees",
            students: "jkrStudents",
            attendance: "jkrAttendance",
            timeLogs: "jkrTimeLogs",
            leaves: "jkrLeaves",
            adminRows: "jkrAdminRows",
            adminPassword: "jkrAdminPassword",
            seedVersion: "jkrSeedVersion",
            notifications: "jkrNotifications",
            notificationReads: "jkrNotificationReads"
        },
        SEED_VERSION: "demo-v2",
        PATHS: {
            login: "login.html",
            dashboard: "pages/dashboard.html"
        },
        API: {
            countries: "https://countriesnow.space/api/v0.1"
        },
        DEFAULT_USER: {
            username: "admin",
            password: "admin123",
            name: "Admin",
            role: "Administrator"
        },
        MENU: [
            { href: "pages/dashboard.html", icon: "bi-grid-fill", label: "Dashboard", match: ["dashboard.html"] },
            { href: "pages/employees.html", icon: "bi-people", label: "Employees", match: ["employees.html", "employee-list.html"] },
            { href: "pages/students.html", icon: "bi-mortarboard", label: "Students", match: ["students.html", "student-list.html"] },
            {
                href: "pages/attendance.html",
                icon: "bi-calendar-check",
                label: "Attendance",
                match: ["attendance.html", "employee-attendance.html", "student-attendance.html"]
            },
            {
                href: "pages/time-tracking.html",
                icon: "bi-clock",
                label: "Time Tracking",
                match: ["time-tracking.html", "employee-time-tracking.html", "student-time-tracking.html"]
            },
            { href: "pages/leave.html", icon: "bi-calendar-minus", label: "Leave Management", match: ["leave.html"] },
            {
                href: "pages/reports.html",
                icon: "bi-file-earmark-bar-graph",
                label: "Reports",
                match: ["reports.html", "employee-reports.html", "student-reports.html"]
            },
            {
                href: "pages/settings.html",
                icon: "bi-gear",
                label: "Settings",
                match: ["settings.html", "location.html", "qualification.html", "course.html", "admin.html"],
                children: [
                    { href: "pages/location.html", label: "Location" },
                    { href: "pages/qualification.html", label: "Qualification" },
                    { href: "pages/course.html", label: "Course & Fees" },
                    { href: "pages/admin.html", label: "Admin" }
                ]
            }
        ]
    };
})(window);
