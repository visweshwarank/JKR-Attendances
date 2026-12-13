function readList(key) {
            try { return JSON.parse(localStorage.getItem(key) || "[]"); }
            catch (error) { return []; }
        }

        function todayStamp() {
            var date = new Date();
            var month = String(date.getMonth() + 1).padStart(2, "0");
            var day = String(date.getDate()).padStart(2, "0");
            return date.getFullYear() + "-" + month + "-" + day;
        }

        function inRange(from, to, date) {
            return date >= from && date <= to;
        }

        var session = JKRAuth.getSession() || { name: "Admin" };
        document.getElementById("welcomeTitle").textContent = "Welcome Back, " + session.name + "!";

        var employees = readList("jkrEmployees");
        var attendance = readList("jkrAttendance");
        var leaves = readList("jkrLeaves");
        var timeLogs = readList("jkrTimeLogs");
        var today = todayStamp();

        var todayEmp = attendance.filter(function (row) {
            return row.date === today && row.type === "employee";
        });
        var present = todayEmp.filter(function (row) { return row.status === "Present" || row.status === "Late"; }).length;
        var absent = todayEmp.filter(function (row) { return row.status === "Absent"; }).length;
        var onLeave = leaves.filter(function (row) {
            return row.status === "Approved" && inRange(row.from, row.to, today);
        }).length;
        var total = employees.length || 1;
        var rate = employees.length ? Math.round((present / employees.length) * 100) : 0;

        var students = readList("jkrStudents");
        document.getElementById("statEmployees").textContent = employees.length;
        document.getElementById("statPresent").textContent = present;
        document.getElementById("statAbsent").textContent = absent;
        document.getElementById("statLeave").textContent = onLeave;
        document.getElementById("statRate").textContent = rate + "% attendance rate";
        document.getElementById("statusPresent").textContent = present;
        document.getElementById("statusAbsent").textContent = absent;
        document.getElementById("statusLeave").textContent = onLeave;
        document.getElementById("barPresent").style.width = Math.min(100, (present / total) * 100) + "%";
        document.getElementById("barAbsent").style.width = Math.min(100, (absent / total) * 100) + "%";
        document.getElementById("barLeave").style.width = Math.min(100, (onLeave / total) * 100) + "%";

        var days = ["Sun", "Mon", "Tue", "Wed", "Thu", "Fri", "Sat"];
        var graph = document.getElementById("weekGraph");
        for (var i = 6; i >= 0; i--) {
            var date = new Date();
            date.setDate(date.getDate() - i);
            var stamp = date.getFullYear() + "-" +
                String(date.getMonth() + 1).padStart(2, "0") + "-" +
                String(date.getDate()).padStart(2, "0");
            var count = attendance.filter(function (row) {
                return row.date === stamp && (row.status === "Present" || row.status === "Late");
            }).length;
            var peopleCount = (employees.length + students.length) || 1;
            var height = Math.max(12, Math.min(100, Math.round((count / peopleCount) * 100)));
            graph.innerHTML +=
                '<div class="graph-item"><div class="bar" style="height:' + height + '%"></div><span>' +
                days[date.getDay()] + "</span></div>";
        }

        var recent = document.getElementById("recentTable");
        if (!todayEmp.length) {
            recent.innerHTML = '<tr><td colspan="5" class="empty-state">No attendance marked today. <a href="employee-attendance.html">Mark attendance</a></td></tr>';
        } else {
            recent.innerHTML = todayEmp.map(function (row, index) {
                var emp = employees.find(function (item) { return item.name === row.name; }) || {};
                var log = timeLogs.find(function (item) {
                    return item.date === today && item.name === row.name && item.group === "employee";
                });
                var badge = row.status === "Present" ? "bg-success" : row.status === "Late" ? "bg-warning text-dark" : row.status === "Leave" ? "bg-primary" : "bg-danger";
                var colors = ["blue", "green", "yellow"];
                var initials = String(row.name || "?").split(/\s+/).map(function (part) { return part.charAt(0); }).join("").slice(0, 2).toUpperCase();
                return "<tr><td><div class='employee'><div class='employee-avatar " + colors[index % colors.length] + "'>" + initials + "</div><div><strong>" +
                    (row.name || "-") + "</strong><small>" + (emp.designation || "") + "</small></div></div></td><td>" +
                    (emp.designation || "-") + "</td><td>" + (emp.department || "-") +
                    "</td><td>" + ((log && log.checkIn) || row.time || "-") +
                    '</td><td><span class="badge ' + badge + '">' + row.status + "</span></td></tr>";
            }).join("");
        }

        var todayStu = attendance.filter(function (row) {
            return row.date === today && row.type === "student";
        });
        var studentTable = document.getElementById("studentTable");
        if (!students.length) {
            studentTable.innerHTML = '<tr><td colspan="4" class="empty-state">No students added yet. <a href="students.html">Add student</a></td></tr>';
        } else {
            studentTable.innerHTML = students.map(function (item, index) {
                var row = todayStu.find(function (entry) { return entry.name === item.name; }) || {};
                var badge = row.status === "Present" ? "bg-success" : row.status === "Late" ? "bg-warning text-dark" : row.status === "Absent" ? "bg-danger" : "bg-secondary";
                var colors = ["green", "blue", "yellow"];
                var initials = String(item.name || "?").split(/\s+/).map(function (part) { return part.charAt(0); }).join("").slice(0, 2).toUpperCase();
                return "<tr><td><div class='employee'><div class='employee-avatar " + colors[index % colors.length] + "'>" + initials + "</div><div><strong>" +
                    item.name + "</strong><small>" + (item.email || "") + "</small></div></div></td><td>" +
                    (item.course || "-") + "</td><td>" + (item.batch || "-") +
                    '</td><td><span class="badge ' + badge + '">' + (row.status || "Not marked") + "</span></td></tr>";
            }).join("");
        }
