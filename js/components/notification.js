(function (window) {
    var READ_KEY = "jkrNotificationReads";
    var EXTRA_KEY = "jkrNotifications";

    function readJSON(key, fallback) {
        try {
            var value = JSON.parse(localStorage.getItem(key) || "null");
            return value == null ? fallback : value;
        } catch (error) {
            return fallback;
        }
    }

    function writeJSON(key, value) {
        localStorage.setItem(key, JSON.stringify(value));
    }

    function todayStamp() {
        var date = new Date();
        return date.getFullYear() + "-" +
            String(date.getMonth() + 1).padStart(2, "0") + "-" +
            String(date.getDate()).padStart(2, "0");
    }

    function timeLabel(iso) {
        if (!iso) {
            return "Today";
        }
        var then = new Date(iso);
        if (isNaN(then.getTime())) {
            return "Today";
        }
        var diff = Date.now() - then.getTime();
        var mins = Math.floor(diff / 60000);
        if (mins < 1) {
            return "Just now";
        }
        if (mins < 60) {
            return mins + " min ago";
        }
        var hours = Math.floor(mins / 60);
        if (hours < 24) {
            return hours + " hr ago";
        }
        return then.toLocaleDateString("en-IN");
    }

    function leaveTimestamp(row) {
        var raw = String(row.id || "").replace(/^LV/, "");
        if (/^\d{13}$/.test(raw)) {
            return new Date(Number(raw)).toISOString();
        }
        if (row.from) {
            return row.from + "T09:00:00";
        }
        return new Date().toISOString();
    }

    function href(path) {
        if (window.JKRAuth && JKRAuth.href) {
            return JKRAuth.href(path);
        }
        return path;
    }

    function sessionInfo() {
        return {
            isAdmin: !window.JKRAuth || JKRAuth.isAdmin(),
            name: window.JKRAuth && JKRAuth.personName ? JKRAuth.personName() : "",
            type: window.JKRAuth && JKRAuth.roleType ? JKRAuth.roleType() : "admin"
        };
    }

    function isForSession(item, session) {
        var audience = item.audience || "admin";
        if (audience === "admin") {
            return session.isAdmin;
        }
        if (audience === "user") {
            if (session.isAdmin) {
                return false;
            }
            if (item.person && item.person !== session.name) {
                return false;
            }
            if (item.group && item.group !== session.type) {
                return false;
            }
            return true;
        }
        return session.isAdmin;
    }

    function trackingHref(group) {
        return group === "student" ? "pages/student-time-tracking.html" : "pages/employee-time-tracking.html";
    }

    function collect() {
        var session = sessionInfo();
        var today = todayStamp();
        var leaves = readJSON("jkrLeaves", []);
        var attendance = readJSON("jkrAttendance", []);
        var timeLogs = readJSON("jkrTimeLogs", []);
        var items = [];

        readJSON(EXTRA_KEY, []).forEach(function (item) {
            if (isForSession(item, session)) {
                items.push(item);
            }
        });

        leaves.forEach(function (row) {
            var who = row.employee || "";
            var group = row.group || "employee";
            var when = row.from
                ? (row.to && row.to !== row.from ? row.from + " – " + row.to : row.from)
                : timeLabel(leaveTimestamp(row));

            if (row.status === "Pending") {
                items.push({
                    id: "leave-request-" + row.id,
                    title: "Leave request pending",
                    text: (who || "Someone") + " applied for " + (row.type || "leave") + ".",
                    href: "pages/leave.html",
                    icon: "bi-calendar-minus",
                    tone: "warning",
                    at: leaveTimestamp(row),
                    audience: "admin",
                    person: who,
                    group: group,
                    when: when
                });
                return;
            }

            if (row.status === "Approved" || row.status === "Rejected") {
                var decided = row.status === "Approved" ? "approved" : "rejected";
                items.push({
                    id: "leave-decision-" + row.id + "-" + row.status,
                    title: "Leave " + decided,
                    text: "Your " + (row.type || "leave") + " request was " + decided + ".",
                    href: "pages/leave.html",
                    icon: row.status === "Approved" ? "bi-check-circle" : "bi-x-circle",
                    tone: row.status === "Approved" ? "success" : "danger",
                    at: row.decidedAt || leaveTimestamp(row),
                    audience: "user",
                    person: who,
                    group: group,
                    when: when
                });
            }
        });

        attendance.forEach(function (row) {
            if (row.date !== today) {
                return;
            }
            if (row.status === "Absent") {
                items.push({
                    id: "absent-" + row.type + "-" + row.name,
                    title: (row.type === "student" ? "Student" : "Employee") + " absent",
                    text: (row.name || "Someone") + " is marked absent today.",
                    href: row.type === "student" ? "pages/student-attendance.html" : "pages/employee-attendance.html",
                    icon: "bi-person-x",
                    tone: "danger",
                    at: today + "T08:00:00",
                    audience: "admin",
                    person: row.name || "",
                    group: row.type || "employee",
                    when: "Today"
                });
            }
            if (row.status === "Late") {
                items.push({
                    id: "late-" + row.type + "-" + row.name,
                    title: "Late check-in",
                    text: (row.name || "Someone") + " checked in late" + (row.time ? " at " + row.time : "") + ".",
                    href: row.type === "student" ? "pages/student-attendance.html" : "pages/employee-attendance.html",
                    icon: "bi-clock-history",
                    tone: "warning",
                    at: today + "T09:30:00",
                    audience: "admin",
                    person: row.name || "",
                    group: row.type || "employee",
                    when: row.time ? "Today, " + row.time : "Today"
                });
            }
        });

        timeLogs.forEach(function (row) {
            if (row.date !== today) {
                return;
            }
            var group = row.group || "employee";
            var who = row.name || "Someone";
            if (row.checkIn) {
                items.push({
                    id: "checkin-" + today + "-" + group + "-" + who,
                    title: "Check in",
                    text: who + " checked in at " + row.checkIn + ".",
                    href: trackingHref(group),
                    icon: "bi-box-arrow-in-right",
                    tone: "info",
                    at: today + "T09:00:00",
                    audience: "admin",
                    person: who,
                    group: group,
                    when: "Today, " + row.checkIn
                });
            }
            if (row.checkOut) {
                items.push({
                    id: "checkout-" + today + "-" + group + "-" + who,
                    title: "Check out",
                    text: who + " checked out at " + row.checkOut + ".",
                    href: trackingHref(group),
                    icon: "bi-box-arrow-right",
                    tone: "success",
                    at: today + "T18:00:00",
                    audience: "admin",
                    person: who,
                    group: group,
                    when: "Today, " + row.checkOut
                });
            }
        });

        items = items.filter(function (item) {
            return isForSession(item, session);
        });
        items.sort(function (a, b) {
            return String(b.at || "").localeCompare(String(a.at || ""));
        });
        return items;
    }

    function reads() {
        return readJSON(READ_KEY, []);
    }

    function setReads(list) {
        writeJSON(READ_KEY, list);
    }

    function unreadCount(items) {
        var seen = reads();
        return items.filter(function (item) {
            return seen.indexOf(item.id) === -1;
        }).length;
    }

    function markRead(id) {
        var seen = reads();
        if (seen.indexOf(id) === -1) {
            seen.push(id);
            setReads(seen);
        }
    }

    function markAllRead() {
        var seen = reads();
        collect().forEach(function (item) {
            if (seen.indexOf(item.id) === -1) {
                seen.push(item.id);
            }
        });
        setReads(seen);
        render();
    }

    function toneClass(tone) {
        if (tone === "danger") {
            return "is-danger";
        }
        if (tone === "warning") {
            return "is-warning";
        }
        if (tone === "success") {
            return "is-success";
        }
        return "is-info";
    }

    function render() {
        var list = document.getElementById("notificationList");
        var countEl = document.getElementById("notificationCount");
        var empty = document.getElementById("notificationEmpty");
        if (!list || !countEl) {
            return;
        }

        var items = collect();
        var seen = reads();
        var unread = unreadCount(items);
        countEl.textContent = unread > 9 ? "9+" : String(unread);
        countEl.hidden = unread === 0;
        countEl.classList.toggle("is-on", unread > 0);

        if (!items.length) {
            list.innerHTML = "";
            if (empty) {
                empty.hidden = false;
            }
            return;
        }
        if (empty) {
            empty.hidden = true;
        }

        list.innerHTML = items.map(function (item) {
            var isUnread = seen.indexOf(item.id) === -1;
            return (
                '<a class="notification-item' + (isUnread ? " is-unread" : "") + '" href="' + href(item.href) + '" data-id="' + item.id + '">' +
                    '<span class="notification-icon ' + toneClass(item.tone) + '"><i class="bi ' + item.icon + '"></i></span>' +
                    "<span class='notification-copy'>" +
                        "<strong>" + item.title + "</strong>" +
                        "<span>" + item.text + "</span>" +
                        "<small>" + (item.when || timeLabel(item.at)) + "</small>" +
                    "</span>" +
                "</a>"
            );
        }).join("");
    }

    function closePanel() {
        var wrap = document.getElementById("notificationWrap");
        var panel = document.getElementById("notificationPanel");
        var bell = document.getElementById("notificationBell");
        if (wrap) {
            wrap.classList.remove("open");
        }
        if (panel) {
            panel.hidden = true;
        }
        if (bell) {
            bell.setAttribute("aria-expanded", "false");
        }
    }

    function togglePanel() {
        var wrap = document.getElementById("notificationWrap");
        var panel = document.getElementById("notificationPanel");
        var bell = document.getElementById("notificationBell");
        if (!wrap || !panel) {
            return;
        }
        var open = !wrap.classList.contains("open");
        wrap.classList.toggle("open", open);
        panel.hidden = !open;
        if (bell) {
            bell.setAttribute("aria-expanded", open ? "true" : "false");
        }
        if (open) {
            render();
        }
    }

    function toast(message, tone) {
        var stack = document.getElementById("jkrToastStack");
        if (!stack) {
            stack = document.createElement("div");
            stack.id = "jkrToastStack";
            stack.className = "jkr-toast-stack";
            document.body.appendChild(stack);
        }
        var el = document.createElement("div");
        el.className = "jkr-toast " + toneClass(tone || "info");
        el.textContent = message;
        stack.appendChild(el);
        setTimeout(function () {
            el.classList.add("hide");
            setTimeout(function () {
                el.remove();
            }, 280);
        }, 3200);
    }

    function push(item) {
        var list = readJSON(EXTRA_KEY, []);
        list.unshift({
            id: item.id || ("note-" + Date.now()),
            title: item.title || "Notification",
            text: item.text || item.message || "",
            href: item.href || "pages/dashboard.html",
            icon: item.icon || "bi-bell",
            tone: item.tone || "info",
            at: item.at || new Date().toISOString(),
            audience: item.audience || "admin",
            person: item.person || "",
            group: item.group || ""
        });
        writeJSON(EXTRA_KEY, list.slice(0, 40));
        render();
        toast(item.text || item.title || item.message, item.tone);
    }

    function info(message) {
        if (window.parent && window.parent !== window && window.parent.JKRNotify && window.parent.JKRNotify !== window.JKRNotify) {
            window.parent.JKRNotify.info(message);
            return;
        }
        toast(message, "info");
    }

    function init() {
        var bell = document.getElementById("notificationBell");
        var list = document.getElementById("notificationList");
        var markAll = document.getElementById("notificationMarkAll");
        if (!bell) {
            return;
        }

        bell.addEventListener("click", function (event) {
            event.stopPropagation();
            togglePanel();
        });

        if (markAll) {
            markAll.addEventListener("click", function (event) {
                event.preventDefault();
                event.stopPropagation();
                markAllRead();
            });
        }

        if (list) {
            list.addEventListener("click", function (event) {
                var item = event.target.closest(".notification-item");
                if (!item) {
                    return;
                }
                markRead(item.getAttribute("data-id"));
                closePanel();
                setTimeout(render, 0);
            });
        }

        document.addEventListener("click", function (event) {
            var wrap = document.getElementById("notificationWrap");
            if (wrap && !wrap.contains(event.target)) {
                closePanel();
            }
        });

        document.addEventListener("keydown", function (event) {
            if (event.key === "Escape") {
                closePanel();
            }
        });

        window.addEventListener("storage", function (event) {
            if (!event.key || (
                event.key === EXTRA_KEY ||
                event.key === READ_KEY ||
                event.key === "jkrLeaves" ||
                event.key === "jkrAttendance" ||
                event.key === "jkrTimeLogs"
            )) {
                render();
            }
        });

        render();
    }

    function refresh() {
        if (window.parent && window.parent !== window && window.parent.JKRNotify && window.parent.JKRNotify !== window.JKRNotify) {
            window.parent.JKRNotify.refresh();
            return;
        }
        render();
    }

    window.JKRNotify = {
        init: init,
        refresh: refresh,
        info: info,
        push: push
    };
})(window);
