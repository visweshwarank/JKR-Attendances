if (document.getElementById("empPresent") && document.getElementById("studPresent")) {
var today = new Date().toISOString().slice(0, 10);
        var rows = JSON.parse(localStorage.getItem("jkrAttendance") || "[]");
        function count(type, status) {
            return rows.filter(function (row) {
                return row.date === today && row.type === type && row.status === status;
            }).length;
        }
        document.getElementById("empPresent").textContent = count("employee", "Present");
        document.getElementById("empAbsent").textContent = count("employee", "Absent");
        document.getElementById("empLate").textContent = count("employee", "Late");
        document.getElementById("studPresent").textContent = count("student", "Present");
        document.getElementById("studAbsent").textContent = count("student", "Absent");
        document.getElementById("studLate").textContent = count("student", "Late");
}

if (document.getElementById("attendanceBody") && document.querySelector('a[href*="employee-list"]')) {
var TYPE = "employee";
        var dateInput = document.getElementById("attendanceDate");
        dateInput.value = new Date().toISOString().slice(0, 10);

        function people() {
            return JSON.parse(localStorage.getItem("jkrEmployees") || "[]");
        }

        function records() {
            return JSON.parse(localStorage.getItem("jkrAttendance") || "[]");
        }

        function save(list) {
            localStorage.setItem("jkrAttendance", JSON.stringify(list));
        }

        function mark(name, status) {
            var date = dateInput.value;
            var list = records().filter(function (row) {
                return !(row.date === date && row.type === TYPE && row.name === name);
            });
            list.push({
                date: date,
                type: TYPE,
                name: name,
                status: status,
                time: new Date().toLocaleTimeString([], { hour: "2-digit", minute: "2-digit" })
            });
            save(list);
            render();
        }

        function render() {
            var date = dateInput.value;
            var body = document.getElementById("attendanceBody");
            var list = people();
            if (!list.length) {
                body.innerHTML = '<tr><td colspan="4" class="empty-state">No employees found. <a href="employee-list.html">Add employees</a></td></tr>';
                return;
            }
            body.innerHTML = list.map(function (person) {
                var current = records().find(function (row) {
                    return row.date === date && row.type === TYPE && row.name === person.name;
                });
                var status = (current && current.status) || "Not marked";
                var badge = status === "Present" ? "bg-success" : status === "Late" ? "bg-warning text-dark" : status === "Leave" ? "bg-primary" : status === "Absent" ? "bg-danger" : "bg-secondary";
                return "<tr><td>" + person.name + "</td><td>" + (person.department || "-") +
                    '</td><td><span class="badge ' + badge + '">' + status + "</span></td><td class='text-nowrap'>" +
                    "<button class='btn btn-sm btn-success me-1' onclick='mark(" + JSON.stringify(person.name) + ", \"Present\")'>Present</button>" +
                    "<button class='btn btn-sm btn-warning me-1' onclick='mark(" + JSON.stringify(person.name) + ", \"Late\")'>Late</button>" +
                    "<button class='btn btn-sm btn-danger me-1' onclick='mark(" + JSON.stringify(person.name) + ", \"Absent\")'>Absent</button>" +
                    "<button class='btn btn-sm btn-primary' onclick='mark(" + JSON.stringify(person.name) + ", \"Leave\")'>Leave</button>" +
                    "</td></tr>";
            }).join("");
        }

        dateInput.addEventListener("change", render);
        render();
        window.mark = mark;
}

if (document.getElementById("attendanceBody") && document.querySelector('a[href*="student-list"]')) {
var TYPE = "student";
        var dateInput = document.getElementById("attendanceDate");
        dateInput.value = new Date().toISOString().slice(0, 10);

        function people() {
            return JSON.parse(localStorage.getItem("jkrStudents") || "[]");
        }

        function records() {
            return JSON.parse(localStorage.getItem("jkrAttendance") || "[]");
        }

        function save(list) {
            localStorage.setItem("jkrAttendance", JSON.stringify(list));
        }

        function mark(name, status) {
            var date = dateInput.value;
            var list = records().filter(function (row) {
                return !(row.date === date && row.type === TYPE && row.name === name);
            });
            list.push({
                date: date,
                type: TYPE,
                name: name,
                status: status,
                time: new Date().toLocaleTimeString([], { hour: "2-digit", minute: "2-digit" })
            });
            save(list);
            render();
        }

        function render() {
            var date = dateInput.value;
            var body = document.getElementById("attendanceBody");
            var list = people();
            if (!list.length) {
                body.innerHTML = '<tr><td colspan="4" class="empty-state">No students found. <a href="student-list.html">Add students</a></td></tr>';
                return;
            }
            body.innerHTML = list.map(function (person) {
                var current = records().find(function (row) {
                    return row.date === date && row.type === TYPE && row.name === person.name;
                });
                var status = (current && current.status) || "Not marked";
                var badge = status === "Present" ? "bg-success" : status === "Late" ? "bg-warning text-dark" : status === "Leave" ? "bg-primary" : status === "Absent" ? "bg-danger" : "bg-secondary";
                var course = person.course || person.recordCourse || "-";
                return "<tr><td>" + person.name + "</td><td>" + course +
                    '</td><td><span class="badge ' + badge + '">' + status + "</span></td><td class='text-nowrap'>" +
                    "<button class='btn btn-sm btn-success me-1' onclick='mark(" + JSON.stringify(person.name) + ", \"Present\")'>Present</button>" +
                    "<button class='btn btn-sm btn-warning me-1' onclick='mark(" + JSON.stringify(person.name) + ", \"Late\")'>Late</button>" +
                    "<button class='btn btn-sm btn-danger me-1' onclick='mark(" + JSON.stringify(person.name) + ", \"Absent\")'>Absent</button>" +
                    "<button class='btn btn-sm btn-primary' onclick='mark(" + JSON.stringify(person.name) + ", \"Leave\")'>Leave</button>" +
                    "</td></tr>";
            }).join("");
        }

        dateInput.addEventListener("change", render);
        render();
        window.mark = mark;
}
