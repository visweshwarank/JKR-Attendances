(function (window) {
    if (window.self !== window.top) {
        document.documentElement.classList.add("jkr-embed");
        document.addEventListener("DOMContentLoaded", function () {
            document.body.classList.add("jkr-embed");
        });
    }

    var SESSION_KEY = "jkrSession";
    var REMEMBER_KEY = "jkrRememberUser";
    var DEFAULT_USER = {
        username: "admin",
        password: "admin123",
        name: "Admin",
        role: "Administrator"
    };
    var APP_FOLDERS = ["/pages/"];

    function currentFile() {
        var parts = window.location.pathname.split("/");
        return (parts[parts.length - 1] || "index.html").split("?")[0];
    }

    function appRoot() {
        var path = window.location.pathname;
        var i;
        for (i = 0; i < APP_FOLDERS.length; i++) {
            var index = path.lastIndexOf(APP_FOLDERS[i]);
            if (index !== -1) {
                return path.substring(0, index + 1);
            }
        }
        return path.substring(0, path.lastIndexOf("/") + 1);
    }

    function href(path) {
        return appRoot() + path.replace(/^\//, "");
    }

    function isLoginPage() {
        var file = currentFile();
        return file === "" || file === "login.html" || file === "index.html";
    }

    function getSession() {
        try {
            return JSON.parse(sessionStorage.getItem(SESSION_KEY) || "null");
        } catch (error) {
            return null;
        }
    }

    function setSession(data) {
        sessionStorage.setItem(SESSION_KEY, JSON.stringify(data));
    }

    function clearSession() {
        sessionStorage.removeItem(SESSION_KEY);
    }

    function getAdmins() {
        try {
            return JSON.parse(localStorage.getItem("jkrAdminRows") || "[]");
        } catch (error) {
            return [];
        }
    }

    function login(username, password) {
        var user = String(username || "").trim();
        var pass = String(password || "");

        if (!user || !pass) {
            return { ok: false, message: "Please enter username and password." };
        }

        var customPassword = localStorage.getItem("jkrAdminPassword");
        var defaultPassword = customPassword || DEFAULT_USER.password;

        if (user.toLowerCase() === DEFAULT_USER.username && pass === defaultPassword) {
            setSession({
                username: DEFAULT_USER.username,
                name: DEFAULT_USER.name,
                role: DEFAULT_USER.role,
                loginAt: new Date().toISOString()
            });
            return { ok: true };
        }

        var matched = getAdmins().find(function (admin) {
            var idMatch = [admin.adminId, admin.email, admin.name].some(function (value) {
                return String(value || "").trim().toLowerCase() === user.toLowerCase();
            });
            return idMatch && String(admin.password || "") === pass;
        });

        if (matched) {
            setSession({
                username: matched.adminId || user,
                name: matched.name || "Admin",
                role: matched.role || "Administrator",
                loginAt: new Date().toISOString()
            });
            return { ok: true };
        }

        return { ok: false, message: "Invalid username or password." };
    }

    function logout() {
        clearSession();
        window.location.replace(href("login.html"));
    }

    function requireLogin() {
        if (isLoginPage()) {
            if (getSession()) {
                window.location.replace(href("pages/dashboard.html"));
            }
            return;
        }

        if (!getSession()) {
            window.location.replace(href("login.html"));
        }
    }

    function localDate(offsetDays) {
        var date = new Date();
        date.setDate(date.getDate() + (offsetDays || 0));
        var month = String(date.getMonth() + 1).padStart(2, "0");
        var day = String(date.getDate()).padStart(2, "0");
        return date.getFullYear() + "-" + month + "-" + day;
    }

    function todayDemoAttendance(today) {
        return [
            { date: today, type: "employee", name: "Manoj", status: "Present", time: "09:00 AM" },
            { date: today, type: "employee", name: "Dharshini", status: "Late", time: "09:25 AM" },
            { date: today, type: "employee", name: "Surya", status: "Present", time: "09:10 AM" },
            { date: today, type: "student", name: "JK", status: "Present", time: "06:00 PM" },
            { date: today, type: "student", name: "Viswa", status: "Present", time: "06:00 PM" },
            { date: today, type: "student", name: "Dharshini", status: "Absent", time: "-" }
        ];
    }

    function todayDemoTimeLogs(today) {
        return [
            { date: today, group: "employee", name: "Manoj", checkIn: "09:00 AM", checkOut: "", hours: "" },
            { date: today, group: "employee", name: "Dharshini", checkIn: "09:25 AM", checkOut: "", hours: "" },
            { date: today, group: "employee", name: "Surya", checkIn: "09:10 AM", checkOut: "", hours: "" }
        ];
    }

    function ensureTodayDemo() {
        var today = localDate(0);
        var attendance = [];
        var timeLogs = [];
        var leaves = [];
        try {
            attendance = JSON.parse(localStorage.getItem("jkrAttendance") || "[]");
            timeLogs = JSON.parse(localStorage.getItem("jkrTimeLogs") || "[]");
            leaves = JSON.parse(localStorage.getItem("jkrLeaves") || "[]");
        } catch (error) {
            attendance = [];
            timeLogs = [];
            leaves = [];
        }

        if (!attendance.some(function (row) { return row.date === today; })) {
            localStorage.setItem("jkrAttendance", JSON.stringify(todayDemoAttendance(today).concat(attendance)));
        }
        if (!timeLogs.some(function (row) { return row.date === today; })) {
            localStorage.setItem("jkrTimeLogs", JSON.stringify(todayDemoTimeLogs(today).concat(timeLogs)));
        }
        if (!leaves.length) {
            leaves.unshift({
                id: "LV" + today.replace(/-/g, ""),
                employee: "Surya",
                type: "Casual",
                from: today,
                to: today,
                status: "Pending"
            });
            localStorage.setItem("jkrLeaves", JSON.stringify(leaves));
        }
    }

    function seedDemoData() {
        if (localStorage.getItem("jkrSeedVersion") === "demo-v2") {
            ensureTodayDemo();
            return;
        }

        var employees = [
            {
                name: "Manoj",
                designation: "CTO",
                department: "Management",
                phone: "9360176520",
                email: "manoj@jkrnexora.com",
                employmentType: "Full-Time",
                status: "Active",
                joiningDate: "2024-01-08"
            },
            {
                name: "Dharshini",
                designation: "Receptionist",
                department: "Administration",
                phone: "9876543210",
                email: "dharshini@jkrnexora.com",
                employmentType: "Full-Time",
                status: "Active",
                joiningDate: "2024-06-12"
            },
            {
                name: "Surya",
                designation: "Operation Executive",
                department: "Operations",
                phone: "9123456780",
                email: "surya@jkrnexora.com",
                employmentType: "Full-Time",
                status: "Active",
                joiningDate: "2025-02-03"
            }
        ];

        var students = [
            {
                name: "Dharshini",
                course: "Full Stack Development",
                batch: "Sep-Feb",
                phone: "9000000001",
                email: "dharshini.student@jkrnexora.com",
                status: "Active"
            },
            {
                name: "JK",
                course: "Python Programming",
                batch: "Sep-Feb",
                phone: "9000000002",
                email: "jk@jkrnexora.com",
                status: "Active"
            },
            {
                name: "Viswa",
                course: "UI / UX Design",
                batch: "Sep-Feb",
                phone: "9000000003",
                email: "viswa@jkrnexora.com",
                status: "Active"
            }
        ];

        var today = localDate(0);
        var attendance = todayDemoAttendance(today);

        var day;
        for (day = 1; day <= 6; day++) {
            var stamp = localDate(-day);
            attendance.push(
                { date: stamp, type: "employee", name: "Manoj", status: "Present", time: "09:00 AM" },
                { date: stamp, type: "employee", name: "Dharshini", status: day % 2 ? "Present" : "Late", time: "09:15 AM" },
                { date: stamp, type: "employee", name: "Surya", status: day === 3 ? "Absent" : "Present", time: "09:05 AM" },
                { date: stamp, type: "student", name: "JK", status: "Present", time: "06:00 PM" },
                { date: stamp, type: "student", name: "Viswa", status: day === 2 ? "Late" : "Present", time: "06:00 PM" },
                { date: stamp, type: "student", name: "Dharshini", status: day === 5 ? "Absent" : "Present", time: "06:05 PM" }
            );
        }

        localStorage.setItem("jkrEmployees", JSON.stringify(employees));
        localStorage.setItem("jkrStudents", JSON.stringify(students));
        localStorage.setItem("jkrAttendance", JSON.stringify(attendance));
        localStorage.setItem("jkrTimeLogs", JSON.stringify(todayDemoTimeLogs(today)));
        localStorage.setItem("jkrLeaves", JSON.stringify([]));
        localStorage.setItem("jkrSeedVersion", "demo-v2");
        ensureTodayDemo();
    }

    window.JKRAuth = {
        DEFAULT_USER: DEFAULT_USER,
        SESSION_KEY: SESSION_KEY,
        REMEMBER_KEY: REMEMBER_KEY,
        currentFile: currentFile,
        appRoot: appRoot,
        href: href,
        isLoginPage: isLoginPage,
        getSession: getSession,
        login: login,
        logout: logout,
        requireLogin: requireLogin,
        seedDemoData: seedDemoData
    };

    seedDemoData();
    requireLogin();
})(window);
