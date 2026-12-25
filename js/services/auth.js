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

    function readPeople(key) {
        try {
            return JSON.parse(localStorage.getItem(key) || "[]");
        } catch (error) {
            return [];
        }
    }

    function sameText(a, b) {
        return String(a || "").trim().toLowerCase() === String(b || "").trim().toLowerCase();
    }

    function defaultPassword(person) {
        var first = String(person && person.name ? person.name : "user").trim().split(/\s+/)[0].toLowerCase().replace(/[^a-z0-9]/g, "");
        return (first || "user") + "123";
    }

    function roleType(session) {
        session = session || getSession() || {};
        var type = String(session.type || "").toLowerCase();
        if (type === "student" || type === "employee" || type === "admin") {
            return type;
        }
        var role = String(session.role || "").toLowerCase();
        if (role.indexOf("student") !== -1) {
            return "student";
        }
        if (role.indexOf("employee") !== -1) {
            return "employee";
        }
        return "admin";
    }

    function isAdmin(session) {
        return roleType(session) === "admin";
    }

    function personName(session) {
        session = session || getSession() || {};
        return String(session.name || "").trim();
    }

    function matchPerson(list, user, pass) {
        return (list || []).find(function (item) {
            var ids = [item.username, item.email, item.phone, item.name];
            var idMatch = ids.some(function (value) {
                return value && sameText(value, user);
            });
            if (!idMatch) {
                return false;
            }
            return String(item.password || defaultPassword(item)) === pass;
        });
    }

    function allowedFiles(type) {
        if (type === "employee") {
            return ["dashboard.html", "profile.html", "time-tracking.html", "employee-time-tracking.html", "leave.html"];
        }
        if (type === "student") {
            return ["dashboard.html", "profile.html", "time-tracking.html", "student-time-tracking.html", "leave.html"];
        }
        return null;
    }

    function canAccess(file, session) {
        var type = roleType(session);
        var allowed = allowedFiles(type);
        if (!allowed) {
            return true;
        }
        return allowed.indexOf(file) !== -1;
    }

    function menuForSession(session) {
        var type = roleType(session);
        var items = (window.JKRConfig && JKRConfig.MENU) || [];

        function filter(list) {
            return (list || []).reduce(function (out, item) {
                var roles = item.roles || ["admin"];
                if (roles.indexOf(type) === -1) {
                    return out;
                }
                var copy = {};
                Object.keys(item).forEach(function (key) {
                    copy[key] = item[key];
                });
                if (String(copy.href || "").indexOf("time-tracking.html") !== -1) {
                    if (type === "employee") {
                        copy.href = "pages/employee-time-tracking.html";
                    } else if (type === "student") {
                        copy.href = "pages/student-time-tracking.html";
                    }
                }
                if (item.children && item.children.length) {
                    copy.children = filter(item.children);
                }
                out.push(copy);
                return out;
            }, []);
        }

        return filter(items);
    }

    function withEmbed(url) {
        if (window.self === window.top) {
            return url;
        }
        return url + (url.indexOf("?") === -1 ? "?" : "&") + "embed=1";
    }

    function homePage(session) {
        return href("pages/dashboard.html");
    }

   
function matchAdmin(user, pass) {

    var customPassword = localStorage.getItem("jkrAdminPassword");
    var defaultAdminPassword = customPassword || DEFAULT_USER.password;

    // DEFAULT ADMIN LOGIN
    if (
        user.toLowerCase() === DEFAULT_USER.username &&
        pass === defaultAdminPassword
    ) {
        return {
            username: DEFAULT_USER.username,
            adminId: DEFAULT_USER.username,
            name: DEFAULT_USER.name,
            email: "",
            phone: "",
            photo: "",
            role: DEFAULT_USER.role,
            status: "Active",
            type: "admin"
        };
    }

    // CUSTOM ADMIN LOGIN
    var matchedAdmin = getAdmins().find(function (admin) {

        var idMatch = [
            admin.adminId,
            admin.email,
            admin.name
        ].some(function (value) {
            return String(value || "").trim().toLowerCase() === user.toLowerCase();
        });

        return idMatch && String(admin.password || "") === pass;
    });

    if (!matchedAdmin) {
        return null;
    }

    return {
        username: matchedAdmin.adminId || user,
        adminId: matchedAdmin.adminId || user,
        name: matchedAdmin.name || "Admin",
        email: matchedAdmin.email || "",
        phone: matchedAdmin.phone || "",
        photo: matchedAdmin.photo || "",
        role: matchedAdmin.role || "Administrator",
        status: matchedAdmin.status || "Active",
        type: "admin"
    };
}


    function sessionFromPerson(matched, type, user) {
        return {
            username: matched.username || matched.email || user,
            name: matched.name,
            role: type === "student" ? "Student" : "Employee",
            type: type
        };
    }

    function login(username, password, role) {
        var user = String(username || "").trim();
        var pass = String(password || "");
        var prefer = String(role || "").toLowerCase();

        if (!user || !pass) {
            return { ok: false, message: "Please enter username and password." };
        }

        var attempts = [];
        if (prefer === "admin") {
            attempts = ["admin", "employee", "student"];
        } else if (prefer === "employee") {
            attempts = ["employee", "admin", "student"];
        } else if (prefer === "student") {
            attempts = ["student", "admin", "employee"];
        } else {
            attempts = ["admin", "employee", "student"];
        }

        var i;
        var session = null;
        for (i = 0; i < attempts.length; i++) {
            if (attempts[i] === "admin") {
                session = matchAdmin(user, pass);
            } else if (attempts[i] === "employee") {
                var employee = matchPerson(readPeople("jkrEmployees"), user, pass);
                session = employee ? sessionFromPerson(employee, "employee", user) : null;
            } else {
                var student = matchPerson(readPeople("jkrStudents"), user, pass);
                session = student ? sessionFromPerson(student, "student", user) : null;
            }
            if (session) {
                session.loginAt = new Date().toISOString();
                setSession(session);
                return { ok: true };
            }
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
                window.location.replace(homePage());
            }
            return;
        }

        var session = getSession();
        if (!session) {
            window.location.replace(href("login.html"));
            return;
        }

        var file = currentFile();
        var type = roleType(session);
        if (type === "employee" && file === "time-tracking.html") {
            window.location.replace(withEmbed(href("pages/employee-time-tracking.html")));
            return;
        }
        if (type === "student" && file === "time-tracking.html") {
            window.location.replace(withEmbed(href("pages/student-time-tracking.html")));
            return;
        }
        if (!canAccess(file, session)) {
            window.location.replace(withEmbed(homePage()));
        }
    }

    function ensureLoginAccounts() {
        function patch(key) {
            var list = readPeople(key);
            var changed = false;
            list.forEach(function (item) {
                if (!item.username && item.email) {
                    item.username = String(item.email).split("@")[0];
                    changed = true;
                }
                if (!item.password) {
                    item.password = defaultPassword(item);
                    changed = true;
                }
            });
            if (changed) {
                localStorage.setItem(key, JSON.stringify(list));
            }
        }
        patch("jkrEmployees");
        patch("jkrStudents");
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
                joiningDate: "2024-01-08",
                username: "manoj",
                password: "manoj123"
            },
            {
                name: "Dharshini",
                designation: "Receptionist",
                department: "Administration",
                phone: "9876543210",
                email: "dharshini@jkrnexora.com",
                employmentType: "Full-Time",
                status: "Active",
                joiningDate: "2024-06-12",
                username: "dharshini",
                password: "dharshini123"
            },
            {
                name: "Surya",
                designation: "Operation Executive",
                department: "Operations",
                phone: "9123456780",
                email: "surya@jkrnexora.com",
                employmentType: "Full-Time",
                status: "Active",
                joiningDate: "2025-02-03",
                username: "surya",
                password: "surya123"
            }
        ];

        var students = [
            {
                name: "Dharshini",
                course: "Full Stack Development",
                batch: "Sep-Feb",
                phone: "9000000001",
                email: "dharshini.student@jkrnexora.com",
                status: "Active",
                username: "dharshini.student",
                password: "dharshini123"
            },
            {
                name: "JK",
                course: "Python Programming",
                batch: "Sep-Feb",
                phone: "9000000002",
                email: "jk@jkrnexora.com",
                status: "Active",
                username: "jk",
                password: "jk123"
            },
            {
                name: "Viswa",
                course: "UI / UX Design",
                batch: "Sep-Feb",
                phone: "9000000003",
                email: "viswa@jkrnexora.com",
                status: "Active",
                username: "viswa",
                password: "viswa123"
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
        seedDemoData: seedDemoData,
        roleType: roleType,
        isAdmin: isAdmin,
        personName: personName,
        canAccess: canAccess,
        menuForSession: menuForSession,
        homePage: homePage
    };

    seedDemoData();
    ensureLoginAccounts();
    requireLogin();
})(window);
