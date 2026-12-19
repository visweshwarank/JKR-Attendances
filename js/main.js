(function () {
    if (window.self !== window.top) {
        document.documentElement.classList.add("jkr-embed");
        var markEmbed = function () {
            document.body.classList.add("jkr-embed");
        };
        if (document.body) {
            markEmbed();
        } else {
            document.addEventListener("DOMContentLoaded", markEmbed);
        }
        return;
    }

    if (!window.JKRAuth || JKRAuth.isLoginPage()) {
        return;
    }

    var MENU = window.JKRAuth && typeof JKRAuth.menuForSession === "function"
        ? JKRAuth.menuForSession()
        : ((window.JKRConfig && JKRConfig.MENU) || []);

    function ensureStylesheet(href) {
        var exists = Array.prototype.some.call(document.querySelectorAll("link[rel='stylesheet']"), function (link) {
            return link.href.indexOf(href) !== -1 || (link.getAttribute("href") || "").indexOf(href) !== -1;
        });
        if (exists) {
            return;
        }
        var tag = document.createElement("link");
        tag.rel = "stylesheet";
        tag.href = href;
        document.head.appendChild(tag);
    }

    function ensureScript(src, callback) {
        var exists = Array.prototype.some.call(document.querySelectorAll("script"), function (script) {
            return (script.src || "").indexOf(src) !== -1;
        });
        if (exists) {
            if (callback) {
                callback();
            }
            return;
        }
        var tag = document.createElement("script");
        tag.src = src;
        tag.onload = callback || function () {};
        document.body.appendChild(tag);
    }

    function sectionFromHref(href) {
        try {
            var url = new URL(href, window.location.href);
            return url.searchParams.get("section") || (url.hash || "").replace(/^#/, "") || "";
        } catch (error) {
            return "";
        }
    }

    function navItems(items, file, section) {
        return items.map(function (item) {
            var icon = item.icon ? '<i class="bi ' + item.icon + '"></i> ' : "";
            var match = item.match && item.match.length
                ? item.match
                : [String(item.href || "").split("?")[0].split("/").pop()];
            if (item.children && item.children.length) {
                var childActive = match.indexOf(file) !== -1;
                var openClass = childActive ? " open" : "";
                var parentClass = childActive ? " active-parent" : "";
                return (
                    '<li class="nav-item has-sub' + openClass + parentClass + '">' +
                        '<a class="nav-link" href="' + JKRAuth.href(item.href) + '">' +
                            icon + item.label +
                            '<i class="bi bi-chevron-down nav-caret"></i>' +
                        "</a>" +
                        '<ul class="nav-sub">' + navItems(item.children, file, section) + "</ul>" +
                    "</li>"
                );
            }
            var active = match.indexOf(file) !== -1 ? " active" : "";
            return (
                '<li class="nav-item">' +
                    '<a class="nav-link' + active + '" href="' + JKRAuth.href(item.href) + '">' +
                        icon + item.label +
                    "</a>" +
                "</li>"
            );
        }).join("");
    }

    function pageTitle(file, section) {
        var map = {
            "dashboard.html": ["Dashboard", JKRAuth.isAdmin() ? "Company Overview" : "Your attendance overview"],
            "profile.html": ["My Profile", "Your personal details"],
            "employees.html": ["Employees", "Manage and monitor employee details"],
            "employee-list.html": ["Employee Management", "Add, edit and view employees"],
            "students.html": ["Students", "Manage and monitor student details"],
            "student-list.html": ["Student Management", "Add, edit and view students"],
            "attendance.html": ["Attendance", "Employee and student attendance"],
            "employee-attendance.html": ["Employee Attendance", "Mark and review employee attendance"],
            "student-attendance.html": ["Student Attendance", "Mark and review student attendance"],
            "time-tracking.html": ["Time Tracking", "Check-in, check-out and working hours"],
            "employee-time-tracking.html": ["Employee Time Tracking", "Employee working hours"],
            "student-time-tracking.html": ["Student Time Tracking", "Student class hours"],
            "leave.html": ["Leave Management", "Apply and track leave requests"],
            "reports.html": ["Reports", "Attendance reports"],
            "employee-reports.html": ["Employee Reports", "Daily, monthly and overall reports"],
            "student-reports.html": ["Student Reports", "Daily, monthly and overall reports"],
            "settings.html": ["Settings", "Location, courses, qualifications and admins"],
            "location.html": ["Location", "Country, state, city, village / town and pincode"],
            "location-country.html": ["Country", "Add and manage countries"],
            "location-state.html": ["State", "Add and manage states"],
            "location-city.html": ["City", "Add and manage cities"],
            "location-village.html": ["Village / Town", "Add and manage villages and towns"],
            "location-pincode.html": ["Pincode", "Add and manage pincodes"],
            "qualification.html": ["Qualification", "Manage qualification types"],
            "course.html": ["Course & Fees", "Manage courses and fees"],
            "admin.html": ["Admin", "Manage admin users"]
        };
        return map[file] || [document.title.replace("JKR NEXORA", "").replace("|", "").trim() || "JKR NEXORA", "Attendance Management System"];
    }

    function initials(name) {
        var parts = String(name || "A").trim().split(/\s+/);
        return ((parts[0] || "A").charAt(0) + (parts[1] ? parts[1].charAt(0) : "")).toUpperCase();
    }

    function mount() {
        if (document.body.classList.contains("has-app-layout")) {
            return;
        }

        ensureStylesheet("https://cdn.jsdelivr.net/npm/bootstrap-icons@1.11.3/font/bootstrap-icons.min.css");
        ensureStylesheet(JKRAuth.href("css/main.css") + "?v=1");

        var file = JKRAuth.currentFile();
        var session = JKRAuth.getSession() || { name: "Admin", role: "Administrator", type: "admin" };
        var admin = JKRAuth.isAdmin(session);
        var title = pageTitle(file, sectionFromHref(window.location.href));
        var profileLinks = admin
            ? '<a href="' + JKRAuth.href("pages/admin.html") + '" class="dropdown-item"><i class="bi bi-person me-2"></i>My Profile</a>' +
                '<a href="' + JKRAuth.href("pages/settings.html") + '" class="dropdown-item"><i class="bi bi-gear me-2"></i>Settings</a>' +
                '<hr class="my-2">'
            : '<a href="' + JKRAuth.href("pages/profile.html") + '" class="dropdown-item"><i class="bi bi-person me-2"></i>My Profile</a>' +
                '<hr class="my-2">';

        var sidebar = document.createElement("aside");
        sidebar.className = "app-sidebar";
        sidebar.id = "appSidebar";
        sidebar.innerHTML =
            '<button class="sidebar-close d-lg-none" type="button" id="sidebarClose" aria-label="Close menu">' +
                '<i class="bi bi-x-lg"></i>' +
            "</button>" +
            '<a class="sidebar-brand" href="' + JKRAuth.href("pages/dashboard.html") + '">' +
                '<img src="' + JKRAuth.href("assets/images/logo.png") + '?v=3" alt="JKR NEXORA" class="sidebar-logo">' +
            "</a>" +
            '<p class="subtitle">ATTENDANCE SYSTEM</p>' +
            '<ul class="nav flex-column">' + navItems(MENU, file, sectionFromHref(window.location.href)) + "</ul>";

        var topbar = document.createElement("header");
        topbar.className = "app-topbar";
        topbar.innerHTML =
            '<div class="d-flex align-items-center gap-3">' +
                '<button class="sidebar-toggle d-lg-none" type="button" id="sidebarToggle" aria-label="Open menu">' +
                    '<i class="bi bi-list"></i>' +
                "</button>" +
                "<div>" +
                    '<h5 class="fw-bold mb-0">' + title[0] + "</h5>" +
                    '<small class="text-muted">' + title[1] + "</small>" +
                "</div>" +
            "</div>" +
            '<div class="d-flex align-items-center gap-3">' +
                '<div class="notification-wrap" id="notificationWrap">' +
                    '<button class="notification-bell" type="button" id="notificationBell" aria-label="Notifications" aria-expanded="false">' +
                        '<i class="bi bi-bell"></i>' +
                        '<span class="notification-count" id="notificationCount" hidden>0</span>' +
                    "</button>" +
                    '<div class="notification-panel" id="notificationPanel" hidden>' +
                        '<div class="notification-head">' +
                            "<strong>Notifications</strong>" +
                            '<button type="button" class="notification-mark" id="notificationMarkAll">Mark all read</button>' +
                        "</div>" +
                        '<div class="notification-list" id="notificationList"></div>' +
                        '<div class="notification-empty" id="notificationEmpty" hidden>No notifications yet.</div>' +
                    "</div>" +
                "</div>" +
                '<div class="dropdown profile-area">' +
                    '<button class="profile-button" type="button" data-bs-toggle="dropdown" aria-expanded="false">' +
                        '<div class="avatar">' + initials(session.name) + "</div>" +
                        '<div class="profile-info">' +
                            "<strong>" + (session.name || "Admin") + "</strong>" +
                            "<small><i class='bi bi-circle-fill' style='font-size:7px;'></i> Online</small>" +
                        "</div>" +
                        '<i class="bi bi-chevron-down"></i>' +
                    "</button>" +
                    '<div class="dropdown-menu dropdown-menu-end profile-dropdown">' +
                        '<div class="dropdown-header-box">' +
                            '<div class="avatar">' + initials(session.name) + "</div>" +
                            "<div><strong>" + (session.name || "Admin") + "</strong>" +
                            '<small class="d-block text-muted">' + (session.role || "Administrator") + "</small></div>" +
                        "</div>" +
                        profileLinks +
                        '<button class="dropdown-item logout-item" type="button" data-bs-toggle="modal" data-bs-target="#logoutModal">' +
                            '<i class="bi bi-box-arrow-right me-2"></i>Logout' +
                        "</button>" +
                    "</div>" +
                "</div>" +
            "</div>";

        var overlay = document.createElement("div");
        overlay.className = "sidebar-overlay";
        overlay.id = "sidebarOverlay";

        var modal = document.createElement("div");
        modal.className = "modal fade";
        modal.id = "logoutModal";
        modal.tabIndex = -1;
        modal.innerHTML =
            '<div class="modal-dialog modal-dialog-centered">' +
                '<div class="modal-content border-0" style="border-radius:15px;">' +
                    '<div class="modal-header" style="background:#0b1f5c;color:#fff;">' +
                        '<h5 class="modal-title"><i class="bi bi-box-arrow-right me-2"></i>Confirm Logout</h5>' +
                        '<button type="button" class="btn-close btn-close-white" data-bs-dismiss="modal"></button>' +
                    "</div>" +
                    '<div class="modal-body text-center p-4">' +
                        '<i class="bi bi-question-circle" style="font-size:50px;color:#c9972b;"></i>' +
                        '<h5 class="mt-3">Are you sure?</h5>' +
                        '<p class="text-muted mb-0">Do you really want to logout from JKR Nexora?</p>' +
                    "</div>" +
                    '<div class="modal-footer justify-content-center">' +
                        '<button type="button" class="btn btn-secondary" data-bs-dismiss="modal">Cancel</button>' +
                        '<button type="button" class="btn btn-danger" id="confirmLogoutBtn">Yes, Logout</button>' +
                    "</div>" +
                "</div>" +
            "</div>";

        document.body.classList.add("has-app-layout");
        document.body.prepend(overlay);
        document.body.prepend(topbar);
        document.body.prepend(sidebar);

        var stage = document.createElement("div");
        stage.className = "app-stage";
        stage.id = "appStage";

        var content = document.createElement("div");
        content.id = "appContent";
        content.className = "app-content-inner";

        var loader = document.createElement("div");
        loader.className = "app-page-loader";
        loader.id = "appPageLoader";
        loader.innerHTML =
            '<div class="jkr-spinner" role="status">' +
                '<svg class="jkr-spinner-ring" viewBox="0 0 100 100" aria-hidden="true">' +
                    '<circle cx="50" cy="50" r="46" fill="none" stroke="#c9a227" stroke-width="4" stroke-linecap="round" stroke-dasharray="70 220"></circle>' +
                "</svg>" +
                '<img src="' + JKRAuth.href("assets/images/loader.png") + '" alt="JKR NEXORA">' +
                '<span id="appPageLoaderText" class="visually-hidden">Loading...</span>' +
            "</div>";

        Array.prototype.slice.call(document.body.children).forEach(function (node) {
            if (node === sidebar || node === topbar || node === overlay) {
                return;
            }
            if (node.tagName === "SCRIPT") {
                return;
            }
            content.appendChild(node);
        });

        stage.appendChild(content);
        stage.appendChild(loader);
        document.body.appendChild(stage);
        document.body.appendChild(modal);

        var frame = null;
        var loaderShownAt = 0;

        function closeSidebar() {
            sidebar.classList.remove("open");
            overlay.classList.remove("show");
        }

        function fileFromHref(href) {
            var path = String(href || "").split("#")[0].split("?")[0];
            var parts = path.split("/");
            return parts[parts.length - 1] || "dashboard.html";
        }

        function publicUrl(href) {
            var url = new URL(href, window.location.href);
            url.searchParams.delete("embed");
            url.searchParams.delete("v");
            url.searchParams.delete("_");
            return url.pathname + url.search + url.hash;
        }

        function embedUrl(href) {
            var url = new URL(href, window.location.href);
            url.searchParams.set("embed", "1");
            url.searchParams.set("_", String(Date.now()));
            return url.pathname + url.search + url.hash;
        }

        function isAppHtml(href) {
            try {
                var url = new URL(href, window.location.href);
                if (url.origin !== window.location.origin) {
                    return false;
                }
                var file = (url.pathname.split("/").pop() || "").toLowerCase();
                if (file === "login.html" || file === "index.html") {
                    return false;
                }
                return /\.html$/i.test(file);
            } catch (error) {
                return false;
            }
        }

        function setActiveNav(file, section) {
            var links = document.querySelectorAll(".app-sidebar .nav-link");
            var i;
            for (i = 0; i < links.length; i++) {
                links[i].classList.remove("active");
            }
            document.querySelectorAll(".app-sidebar .nav-item.has-sub").forEach(function (item) {
                var childLinks = item.querySelectorAll(".nav-sub .nav-link");
                var matched = false;
                childLinks.forEach(function (link) {
                    if (fileFromHref(link.href) !== file) {
                        return;
                    }
                    if (!matched) {
                        link.classList.add("active");
                        matched = true;
                    }
                });
                var parentLink = item.querySelector(":scope > .nav-link");
                var parentOpen = matched || (parentLink && fileFromHref(parentLink.href) === file);
                item.classList.toggle("open", parentOpen);
                item.classList.toggle("active-parent", parentOpen);
            });
            document.querySelectorAll(".app-sidebar > ul > .nav-item:not(.has-sub) > .nav-link").forEach(function (link) {
                if (fileFromHref(link.href) === file) {
                    link.classList.add("active");
                }
            });
        }

        function setTopbar(file, section) {
            var title = pageTitle(file, section);
            var heading = topbar.querySelector("h5");
            var subtitle = topbar.querySelector("small.text-muted");
            if (heading) {
                heading.textContent = title[0];
            }
            if (subtitle) {
                subtitle.textContent = title[1];
            }
            document.title = title[0] + " | JKR NEXORA";
        }

        function showLoader(label) {
            var text = document.getElementById("appPageLoaderText");
            if (text) {
                text.textContent = label || "Loading...";
            }
            loaderShownAt = Date.now();
            loader.classList.add("show");
        }

        function hideLoader() {
            var wait = 700 - (Date.now() - loaderShownAt);
            window.setTimeout(function () {
                loader.classList.remove("show");
            }, wait > 0 ? wait : 0);
        }

        function bindFrameDocument() {
            if (!frame) {
                return;
            }
            var win = frame.contentWindow;
            var doc = frame.contentDocument;
            if (!win || !doc) {
                return;
            }

            var url = publicUrl(win.location.href);
            var file = fileFromHref(url);
            var section = sectionFromHref(url);
            setActiveNav(file, section);
            setTopbar(file, section);
            if (doc.title) {
                document.title = doc.title;
            }
            if (url !== publicUrl(window.location.href)) {
                history.replaceState({ url: url }, doc.title || file, url);
            }
            if (window.JKRNotify && typeof JKRNotify.refresh === "function") {
                JKRNotify.refresh();
            }

            doc.addEventListener("click", function (event) {
                var link = event.target.closest("a[href]");
                if (!link) {
                    return;
                }
                if (link.target === "_blank" || event.metaKey || event.ctrlKey || event.shiftKey) {
                    return;
                }
                if (link.hasAttribute("download") || link.getAttribute("data-bs-toggle")) {
                    return;
                }
                if (!isAppHtml(link.href)) {
                    return;
                }
                event.preventDefault();
                event.stopPropagation();
                loadPage(link.href, true);
            }, true);
        }

        function loadPage(href, push) {
            var url = publicUrl(href);
            var file = fileFromHref(url);
            if (JKRAuth.canAccess && !JKRAuth.canAccess(file)) {
                url = publicUrl(JKRAuth.homePage());
                file = fileFromHref(url);
            }
            var section = sectionFromHref(url);
            var title = pageTitle(file, section);

            if (push && url === publicUrl(window.location.href) && frame) {
                return;
            }

            setActiveNav(file, section);
            setTopbar(file, section);
            showLoader("Loading " + title[0] + "...");
            closeSidebar();

            if (push) {
                history.pushState({ url: url }, title[0], url);
            }

            if (!frame) {
                frame = document.createElement("iframe");
                frame.id = "appFrame";
                frame.title = "Page content";
                frame.addEventListener("load", function () {
                    var href = "";
                    try {
                        href = frame.contentWindow && frame.contentWindow.location.href;
                    } catch (error) {
                        href = "";
                    }
                    if (!href || href === "about:blank") {
                        return;
                    }
                    bindFrameDocument();
                    hideLoader();
                });
                stage.insertBefore(frame, loader);
                if (content && content.parentNode) {
                    content.remove();
                    content = null;
                }
            }

            frame.src = embedUrl(url);
        }

        document.getElementById("sidebarToggle").addEventListener("click", function () {
            sidebar.classList.add("open");
            overlay.classList.add("show");
        });
        document.getElementById("sidebarClose").addEventListener("click", closeSidebar);
        overlay.addEventListener("click", closeSidebar);
        sidebar.addEventListener("click", function (event) {
            var caret = event.target.closest(".nav-caret");
            if (!caret) {
                return;
            }
            event.preventDefault();
            event.stopPropagation();
            var item = caret.closest(".nav-item.has-sub");
            if (item) {
                item.classList.toggle("open");
            }
        });
        document.getElementById("confirmLogoutBtn").addEventListener("click", function () {
            JKRAuth.logout();
        });

        if (window.JKRNotify && typeof JKRNotify.init === "function") {
            JKRNotify.init();
        }

        document.addEventListener("click", function (event) {
            var link = event.target.closest("a[href]");
            if (!link) {
                return;
            }
            if (link.target === "_blank" || event.metaKey || event.ctrlKey || event.shiftKey) {
                return;
            }
            if (link.hasAttribute("download") || link.getAttribute("data-bs-toggle")) {
                return;
            }
            var raw = link.getAttribute("href");
            if (!raw || raw.charAt(0) === "#") {
                return;
            }
            if (!isAppHtml(link.href)) {
                return;
            }
            event.preventDefault();
            loadPage(link.href, true);
        });

        window.addEventListener("popstate", function () {
            loadPage(window.location.href, false);
        });
    }

    function start() {
        mount();
        if (!window.bootstrap) {
            ensureScript("https://cdn.jsdelivr.net/npm/bootstrap@5.3.3/dist/js/bootstrap.bundle.min.js");
        }
    }

    if (document.readyState === "loading") {
        document.addEventListener("DOMContentLoaded", start);
    } else {
        start();
    }
})();
