(function () {
    function readList(key) {
        try {
            return JSON.parse(localStorage.getItem(key) || "[]");
        } catch (error) {
            return [];
        }
    }

    function pad(value) {
        return String(value).padStart(2, "0");
    }

    function stampFrom(date) {
        return date.getFullYear() + "-" + pad(date.getMonth() + 1) + "-" + pad(date.getDate());
    }

    function todayStamp() {
        return stampFrom(new Date());
    }

    function inRange(from, to, date) {
        return date >= from && date <= to;
    }

    function initials(name) {
        return String(name || "?")
            .split(/\s+/)
            .map(function (part) { return part.charAt(0); })
            .join("")
            .slice(0, 2)
            .toUpperCase();
    }

    function setText(id, value) {
        var el = document.getElementById(id);
        if (el) {
            el.textContent = value;
        }
    }

    var MONTH_INDEX = {
        jan: 0, january: 0, feb: 1, february: 1, mar: 2, march: 2,
        apr: 3, april: 3, may: 4, jun: 5, june: 5, jul: 6, july: 6,
        aug: 7, august: 7, sep: 8, sept: 8, september: 8, oct: 9,
        october: 9, nov: 10, november: 10, dec: 11, december: 11
    };
    var MONTH_LABELS = ["Jan", "Feb", "Mar", "Apr", "May", "Jun", "Jul", "Aug", "Sep", "Oct", "Nov", "Dec"];

    function monthIndex(token) {
        var key = String(token || "").toLowerCase().replace(/[^a-z]/g, "");
        if (!key) {
            return -1;
        }
        if (MONTH_INDEX[key] != null) {
            return MONTH_INDEX[key];
        }
        var name;
        for (name in MONTH_INDEX) {
            if (name.indexOf(key) === 0 || key.indexOf(name) === 0) {
                return MONTH_INDEX[name];
            }
        }
        return -1;
    }

    function monthStart(year, month) {
        return new Date(year, month, 1);
    }

    function monthEnd(year, month) {
        return new Date(year, month + 1, 0);
    }

    function formatRange(start, end) {
        return MONTH_LABELS[start.getMonth()] + " " + start.getFullYear() + " – " +
            MONTH_LABELS[end.getMonth()] + " " + end.getFullYear();
    }

    function batchRange(personRecord, type) {
        var now = new Date();
        now.setHours(0, 0, 0, 0);
        var start;
        var end;
        var label = "Overall";

        if (type === "employee" && personRecord.joiningDate) {
            start = new Date(personRecord.joiningDate);
            if (isNaN(start.getTime())) {
                start = new Date(now.getFullYear(), now.getMonth() - 5, 1);
            }
            end = now;
            var twelveAgo = monthStart(now.getFullYear(), now.getMonth() - 11);
            if (start < twelveAgo) {
                start = twelveAgo;
            }
            label = "Overall tenure";
            return { start: start, end: end, label: label, title: formatRange(start, end) };
        }

        var parts = String(personRecord.batch || "").split(/[-–to]+/i).map(function (part) {
            return part.trim();
        }).filter(Boolean);
        if (parts.length >= 2) {
            var startM = monthIndex(parts[0]);
            var endM = monthIndex(parts[1]);
            if (startM >= 0 && endM >= 0) {
                var year = now.getFullYear();
                if (startM <= endM) {
                    start = monthStart(year, startM);
                    end = monthEnd(year, endM);
                    if (now < start) {
                        start = monthStart(year - 1, startM);
                        end = monthEnd(year - 1, endM);
                    }
                } else if (now.getMonth() >= startM) {
                    start = monthStart(year, startM);
                    end = monthEnd(year + 1, endM);
                } else {
                    start = monthStart(year - 1, startM);
                    end = monthEnd(year, endM);
                }
                label = "Batch " + personRecord.batch;
                return { start: start, end: end, label: label, title: formatRange(start, end) };
            }
        }

        start = monthStart(now.getFullYear(), now.getMonth() - 5);
        end = now;
        return { start: start, end: end, label: label, title: formatRange(start, end) };
    }

    function monthsInRange(start, end) {
        var list = [];
        var cursor = monthStart(start.getFullYear(), start.getMonth());
        var last = monthStart(end.getFullYear(), end.getMonth());
        while (cursor <= last) {
            list.push(new Date(cursor.getTime()));
            cursor.setMonth(cursor.getMonth() + 1);
        }
        return list;
    }

    function renderBars(target, days, attendance, person, ownType, isAdmin, maxPeople) {
        var labels = ["Sun", "Mon", "Tue", "Wed", "Thu", "Fri", "Sat"];
        if (!target) {
            return;
        }
        target.innerHTML = days.map(function (date) {
            var stamp = stampFrom(date);
            var count = attendance.filter(function (row) {
                if (row.date !== stamp || !(row.status === "Present" || row.status === "Late")) {
                    return false;
                }
                if (isAdmin) {
                    return true;
                }
                return row.name === person && row.type === ownType;
            }).length;
            var height = Math.max(8, Math.min(100, Math.round((count / maxPeople) * 100)));
            var label = target.classList.contains("is-month")
                ? String(date.getDate())
                : labels[date.getDay()];
            return '<div class="graph-item"><div class="bar" style="height:' + height + '%"></div><span>' +
                label + "</span></div>";
        }).join("");
    }

    var session = (window.JKRAuth && JKRAuth.getSession ? JKRAuth.getSession() : null) || { name: "Admin" };
    var roleType = window.JKRAuth && JKRAuth.roleType ? JKRAuth.roleType(session) : "admin";
    var isAdmin = roleType === "admin";
    var person = String(session.name || "").trim();
    var ownType = roleType === "student" ? "student" : "employee";
    var root = document.getElementById("dashboardRoot");
    if (root) {
        root.classList.toggle("is-personal", !isAdmin);
    }

    setText("welcomeTitle", "Welcome Back, " + (session.name || "User") + "!");
    setText("dashboardSubtitle", isAdmin
        ? "Here's your company attendance overview."
        : "Here's your attendance overview.");

    if (!isAdmin) {
        Array.prototype.forEach.call(document.querySelectorAll(".admin-only"), function (node) {
            node.style.display = "none";
        });
        var weekCol = document.getElementById("overviewWeekCol");
        if (weekCol) {
            weekCol.classList.remove("col-lg-8");
            weekCol.classList.add("col-lg-6");
        }
        setText("weekOverviewHint", "Your attendance this week");
        setText("recentAttendanceHint", "Your recent attendance");
        setText("recentColName", roleType === "student" ? "STUDENT" : "EMPLOYEE");
        setText("recentColOne", roleType === "student" ? "COURSE" : "DESIGNATION");
        setText("recentColTwo", roleType === "student" ? "BATCH" : "DEPARTMENT");
        setText("statPresentLabel", "Total Present");
        setText("statAbsentLabel", "Total Absent");
        setText("statLeaveLabel", "Leave");
        setText("statAbsentHint", "Days marked absent");
        setText("statLeaveHint", "Approved leave requests");
    }

    var employees = readList("jkrEmployees");
    var students = readList("jkrStudents");
    var attendance = readList("jkrAttendance");
    var leaves = readList("jkrLeaves");
    var timeLogs = readList("jkrTimeLogs");
    var today = todayStamp();
    var roster = ownType === "student" ? students : employees;
    var me = roster.find(function (item) { return item.name === person; }) || {};

    var todayEmp = attendance.filter(function (row) {
        if (row.date !== today) {
            return false;
        }
        if (isAdmin) {
            return row.type === "employee";
        }
        return row.type === ownType && row.name === person;
    });

    var allMine = attendance.filter(function (row) {
        return row.name === person && row.type === ownType;
    });
    var period = !isAdmin ? batchRange(me, ownType) : null;
    var mine = !period
        ? allMine
        : allMine.filter(function (row) {
            return row.date >= stampFrom(period.start) && row.date <= stampFrom(period.end);
        });
    var presentToday = todayEmp.filter(function (row) {
        return row.status === "Present" || row.status === "Late";
    }).length;
    var absentToday = todayEmp.filter(function (row) {
        return row.status === "Absent";
    }).length;
    var onLeaveToday = leaves.filter(function (row) {
        var mineLeave = isAdmin || row.employee === person;
        return mineLeave && row.status === "Approved" && inRange(row.from, row.to, today);
    }).length;
    var totalPresent = isAdmin
        ? presentToday
        : mine.filter(function (row) { return row.status === "Present" || row.status === "Late"; }).length;
    var totalAbsent = isAdmin
        ? absentToday
        : mine.filter(function (row) { return row.status === "Absent"; }).length;
    var totalLeave = isAdmin
        ? onLeaveToday
        : leaves.filter(function (row) {
            return row.employee === person && row.status === "Approved";
        }).length;
    var markedDays = mine.length || 1;
    var rate = isAdmin
        ? (employees.length ? Math.round((presentToday / employees.length) * 100) : 0)
        : Math.round((totalPresent / markedDays) * 100);
    var total = isAdmin ? (employees.length || 1) : Math.max(totalPresent + totalAbsent + totalLeave, 1);

    var employeesLabel = document.getElementById("statEmployeesLabel");
    if (employeesLabel) {
        employeesLabel.textContent = isAdmin
            ? "Total Employees"
            : (roleType === "student" ? "Your Course" : "Your Role");
    }

    var statEmployees = document.getElementById("statEmployees");
    if (isAdmin) {
        statEmployees.textContent = employees.length;
    } else if (roleType === "student") {
        statEmployees.textContent = me.course || "-";
        statEmployees.style.fontSize = "18px";
        setText("statRoleHint", me.batch ? "Batch " + me.batch : "");
    } else {
        statEmployees.textContent = me.designation || "Employee";
        statEmployees.style.fontSize = "18px";
        setText("statRoleHint", me.department || "");
    }

    setText("statPresent", isAdmin ? presentToday : totalPresent);
    setText("statAbsent", isAdmin ? absentToday : totalAbsent);
    setText("statLeave", isAdmin ? onLeaveToday : totalLeave);
    setText("statRate", isAdmin ? rate + "% attendance rate" : totalPresent + " days present");
    setText("statusPresent", presentToday);
    setText("statusAbsent", absentToday);
    setText("statusLeave", onLeaveToday);

    var barPresent = document.getElementById("barPresent");
    var barAbsent = document.getElementById("barAbsent");
    var barLeave = document.getElementById("barLeave");
    if (barPresent) {
        barPresent.style.width = Math.min(100, (presentToday / total) * 100) + "%";
    }
    if (barAbsent) {
        barAbsent.style.width = Math.min(100, (absentToday / total) * 100) + "%";
    }
    if (barLeave) {
        barLeave.style.width = Math.min(100, (onLeaveToday / total) * 100) + "%";
    }

    var weekDays = [];
    var i;
    for (i = 6; i >= 0; i--) {
        var weekDate = new Date();
        weekDate.setDate(weekDate.getDate() - i);
        weekDays.push(weekDate);
    }
    var peopleCount = isAdmin ? ((employees.length + students.length) || 1) : 1;
    renderBars(document.getElementById("weekGraph"), weekDays, attendance, person, ownType, isAdmin, peopleCount);

    if (!isAdmin) {
        var monthDays = [];
        var monthCursor = new Date();
        monthCursor.setDate(1);
        var month = monthCursor.getMonth();
        while (monthCursor.getMonth() === month) {
            monthDays.push(new Date(monthCursor.getTime()));
            monthCursor.setDate(monthCursor.getDate() + 1);
        }
        renderBars(document.getElementById("monthGraph"), monthDays, attendance, person, ownType, false, 1);

        var overallGraph = document.getElementById("overallGraph");
        var monthBuckets = monthsInRange(period.start, period.end);
        var maxMonthPresent = 1;
        var overallItems = monthBuckets.map(function (monthDate) {
            var from = stampFrom(monthStart(monthDate.getFullYear(), monthDate.getMonth()));
            var to = stampFrom(monthEnd(monthDate.getFullYear(), monthDate.getMonth()));
            var count = mine.filter(function (row) {
                return row.date >= from && row.date <= to && (row.status === "Present" || row.status === "Late");
            }).length;
            if (count > maxMonthPresent) {
                maxMonthPresent = count;
            }
            return { label: MONTH_LABELS[monthDate.getMonth()], count: count };
        });
        if (overallGraph) {
            overallGraph.innerHTML = overallItems.map(function (item) {
                var height = Math.max(8, Math.min(100, Math.round((item.count / maxMonthPresent) * 100)));
                return '<div class="graph-item"><div class="bar" style="height:' + height + '%"></div><span>' +
                    item.label + "</span></div>";
            }).join("");
        }
        setText("overallOverviewHint", "Overall attendance for " + (period.label || "batch duration"));
        setText("overallRangeLabel", period.title || "Overall");
        setText("statRate", totalPresent + " days present in batch");
    }

    var recent = document.getElementById("recentTable");
    var pager = document.getElementById("recentPager");
    var PAGE_SIZE = 5;
    var recentAll = isAdmin
        ? todayEmp
        : allMine.slice().sort(function (a, b) {
            return String(b.date || "").localeCompare(String(a.date || ""));
        });
    var recentPage = 1;

    function recentRowHtml(row, index) {
        var emp = roster.find(function (item) { return item.name === row.name; }) || me;
        var log = timeLogs.find(function (item) {
            return item.date === row.date && item.name === row.name && item.group === (row.type || ownType);
        });
        var badge = row.status === "Present"
            ? "bg-success"
            : row.status === "Late"
                ? "bg-warning text-dark"
                : row.status === "Leave"
                    ? "bg-primary"
                    : "bg-danger";
        var colors = ["blue", "green", "yellow"];
        var detailOne = emp.designation || emp.course || "";
        var detailTwo = emp.department || emp.batch || "-";
        return "<tr><td><div class='employee'><div class='employee-avatar " + colors[index % colors.length] + "'>" +
            initials(row.name) + "</div><div><strong>" +
            (row.name || "-") + "</strong><small>" + (row.date || detailOne) + "</small></div></div></td><td>" +
            (detailOne || "-") + "</td><td>" + detailTwo +
            "</td><td>" + ((log && log.checkIn) || row.time || "-") +
            '</td><td><span class="badge ' + badge + '">' + row.status + "</span></td></tr>";
    }

    function renderRecentPage(page) {
        var pages = Math.max(1, Math.ceil(recentAll.length / PAGE_SIZE));
        recentPage = Math.min(Math.max(1, page), pages);
        if (!recentAll.length) {
            recent.innerHTML = isAdmin
                ? '<tr><td colspan="5" class="empty-state">No attendance marked today. <a href="employee-attendance.html">Mark attendance</a></td></tr>'
                : '<tr><td colspan="5" class="empty-state">No attendance marked yet.</td></tr>';
            if (pager) {
                pager.hidden = true;
                pager.innerHTML = "";
            }
            return;
        }
        var start = (recentPage - 1) * PAGE_SIZE;
        var slice = recentAll.slice(start, start + PAGE_SIZE);
        recent.innerHTML = slice.map(recentRowHtml).join("");
        if (!pager) {
            return;
        }
        if (recentAll.length <= PAGE_SIZE) {
            pager.hidden = true;
            pager.innerHTML = "";
            return;
        }
        pager.hidden = false;
        var buttons = '<button type="button" data-page="' + (recentPage - 1) + '"' +
            (recentPage === 1 ? " disabled" : "") + ">Prev</button>";
        var p;
        for (p = 1; p <= pages; p++) {
            buttons += '<button type="button" data-page="' + p + '"' +
                (p === recentPage ? ' class="is-active" disabled' : "") + ">" + p + "</button>";
        }
        buttons += '<button type="button" data-page="' + (recentPage + 1) + '"' +
            (recentPage === pages ? " disabled" : "") + ">Next</button>";
        pager.innerHTML = buttons;
    }

    if (pager) {
        pager.addEventListener("click", function (event) {
            var btn = event.target.closest("button[data-page]");
            if (!btn || btn.disabled) {
                return;
            }
            renderRecentPage(Number(btn.getAttribute("data-page")));
        });
    }
    renderRecentPage(1);

    var todayStu = attendance.filter(function (row) {
        return row.date === today && row.type === "student";
    });
    var studentTable = document.getElementById("studentTable");
    if (studentTable) {
        if (!students.length) {
            studentTable.innerHTML = '<tr><td colspan="4" class="empty-state">No students added yet. <a href="students.html">Add student</a></td></tr>';
        } else {
            studentTable.innerHTML = students.map(function (item, index) {
                var row = todayStu.find(function (entry) { return entry.name === item.name; }) || {};
                var badge = row.status === "Present"
                    ? "bg-success"
                    : row.status === "Late"
                        ? "bg-warning text-dark"
                        : row.status === "Absent"
                            ? "bg-danger"
                            : "bg-secondary";
                var colors = ["green", "blue", "yellow"];
                return "<tr><td><div class='employee'><div class='employee-avatar " + colors[index % colors.length] + "'>" +
                    initials(item.name) + "</div><div><strong>" +
                    item.name + "</strong><small>" + (item.email || "") + "</small></div></div></td><td>" +
                    (item.course || "-") + "</td><td>" + (item.batch || "-") +
                    '</td><td><span class="badge ' + badge + '">' + (row.status || "Not marked") + "</span></td></tr>";
            }).join("");
        }
    }

})();
