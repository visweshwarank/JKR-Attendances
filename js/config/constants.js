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
            notificationReads: "jkrNotificationReads",
            countries: "jkrCountries",
            states: "jkrStates",
            cities: "jkrCities",
            villages: "jkrVillages",
            pincodes: "jkrPincodes"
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
        ROLES: {
            admin: "admin",
            employee: "employee",
            student: "student"
        },
        MENU: [
            { href: "pages/dashboard.html", icon: "bi-grid-fill", label: "Dashboard", match: ["dashboard.html"], roles: ["admin", "employee", "student"] },
            { href: "pages/profile.html", icon: "bi-person-circle", label: "My Profile", match: ["profile.html"], roles: ["employee", "student", "admin"] },
            { href: "pages/employees.html", icon: "bi-people", label: "Employees", match: ["employees.html", "employee-list.html"], roles: ["admin"] },
            { href: "pages/students.html", icon: "bi-mortarboard", label: "Students", match: ["students.html", "student-list.html"], roles: ["admin"] },
            {
                href: "pages/attendance.html",
                icon: "bi-calendar-check",
                label: "Attendance",
                match: ["attendance.html", "employee-attendance.html", "student-attendance.html"],
                roles: ["admin"]
            },
            {
                href: "pages/time-tracking.html",
                icon: "bi-clock",
                label: "Time Tracking",
                match: ["time-tracking.html", "employee-time-tracking.html", "student-time-tracking.html"],
                roles: ["admin", "employee", "student"]
            },
            { href: "pages/leave.html", icon: "bi-calendar-minus", label: "Leave Management", match: ["leave.html"], roles: ["admin", "employee", "student"] },
            {
                href: "pages/reports.html",
                icon: "bi-file-earmark-bar-graph",
                label: "Reports",
                match: ["reports.html", "employee-reports.html", "student-reports.html"],
                roles: ["admin"]
            },
            {
                href: "pages/settings.html",
                icon: "bi-gear",
                label: "Settings",
                match: [
                    "settings.html",
                    "location.html",
                    "location-country.html",
                    "location-state.html",
                    "location-city.html",
                    "location-village.html",
                    "location-pincode.html",
                    "qualification.html",
                    "qualification-school.html",
                    "qualification-college.html",
                    "course.html",
                ],
                roles: ["admin"],
                children: [
                    {
                        href: "pages/location.html",
                        label: "Location",
                        match: [
                            "location.html",
                            "location-country.html",
                            "location-state.html",
                            "location-city.html",
                            "location-village.html",
                            "location-pincode.html"
                        ],
                        children: [
                            { href: "pages/location-country.html", label: "Country" },
                            { href: "pages/location-state.html", label: "State" },
                            { href: "pages/location-city.html", label: "City" },
                            { href: "pages/location-village.html", label: "Village / Town" },
                            { href: "pages/location-pincode.html", label: "Pincode" }
                        ]
                    },
                ],
                children: [
                    {
                        href: "pages/qualification.html",
                        label: "Qualification",
                        match: [
                            "qualification.html",
                            "qualification-school.html",
                            "qualification-college.html"
                        ],
                        children: [
                            { href: "pages/qualification-school.html", label: "School"},
                            { href: "pages/qualification-college.html", label: "College"}
                        ]
                    },
                    { href: "pages/course.html", label: "Course & Fees" },
                    { href: "pages/admin.html", label: "Admin" }
                ],
            },
        ],
    };
})(window);
