(function (window) {
    function today() {
        return new Date().toISOString().slice(0, 10);
    }

    function now() {
        return new Date().toLocaleTimeString([], { hour: "2-digit", minute: "2-digit" });
    }

    function getLogs() {
        return JSON.parse(localStorage.getItem("jkrTimeLogs") || "[]");
    }

    function saveLogs(list) {
        localStorage.setItem("jkrTimeLogs", JSON.stringify(list));
    }

    function hoursBetween(checkIn, checkOut) {
        if (!checkIn || !checkOut) {
            return "";
        }
        var start = new Date("1970-01-01 " + checkIn);
        var end = new Date("1970-01-01 " + checkOut);
        if (isNaN(start) || isNaN(end) || end < start) {
            return "";
        }
        var mins = Math.round((end - start) / 60000);
        var h = String(Math.floor(mins / 60)).padStart(2, "0");
        var m = String(mins % 60).padStart(2, "0");
        return h + ":" + m + " Hrs";
    }

    function init(group, storageKey) {
        var select = document.getElementById("personSelect");
        var people = JSON.parse(localStorage.getItem(storageKey) || "[]");
        select.innerHTML = people.length
            ? people.map(function (item) {
                return '<option value="' + item.name + '">' + item.name + "</option>";
            }).join("")
            : '<option value="">No records found</option>';

        function currentLog(name) {
            return getLogs().find(function (row) {
                return row.date === today() && row.group === group && row.name === name;
            });
        }

        function render() {
            var name = select.value;
            var log = currentLog(name);
            document.getElementById("hoursLabel").textContent = (log && log.hours) || "00:00 Hrs";
            var rows = getLogs().filter(function (row) { return row.group === group; }).slice().reverse();
            var body = document.getElementById("logTable");
            if (!rows.length) {
                body.innerHTML = '<tr><td colspan="5" class="empty-state">No time logs yet.</td></tr>';
                return;
            }
            body.innerHTML = rows.map(function (row) {
                return "<tr><td>" + row.name + "</td><td>" + row.date + "</td><td>" +
                    (row.checkIn || "-") + "</td><td>" + (row.checkOut || "-") + "</td><td>" +
                    (row.hours || "-") + "</td></tr>";
            }).join("");
        }

        document.getElementById("checkInBtn").addEventListener("click", function () {
            if (!select.value) {
                alert("Please add a person first.");
                return;
            }
            var logs = getLogs();
            var existing = currentLog(select.value);
            if (existing && existing.checkIn && !existing.checkOut) {
                alert("Already checked in.");
                return;
            }
            logs = logs.filter(function (row) {
                return !(row.date === today() && row.group === group && row.name === select.value);
            });
            logs.push({
                date: today(),
                group: group,
                name: select.value,
                checkIn: now(),
                checkOut: "",
                hours: ""
            });
            saveLogs(logs);
            render();
        });

        document.getElementById("checkOutBtn").addEventListener("click", function () {
            if (!select.value) {
                alert("Please add a person first.");
                return;
            }
            var logs = getLogs();
            var found = false;
            logs = logs.map(function (row) {
                if (row.date === today() && row.group === group && row.name === select.value && row.checkIn && !row.checkOut) {
                    row.checkOut = now();
                    row.hours = hoursBetween(row.checkIn, row.checkOut);
                    found = true;
                }
                return row;
            });
            if (!found) {
                alert("Please check in first.");
                return;
            }
            saveLogs(logs);
            render();
        });

        select.addEventListener("change", render);
        render();
    }

    window.JKRTimeTracking = { init: init };
})(window);

(function () {
    var select = document.getElementById("personSelect");
    if (!select || !window.JKRTimeTracking) {
        return;
    }
    var path = window.location.pathname || "";
    if (path.indexOf("student-time-tracking") !== -1) {
        JKRTimeTracking.init("student", "jkrStudents");
        return;
    }
    if (path.indexOf("employee-time-tracking") !== -1) {
        JKRTimeTracking.init("employee", "jkrEmployees");
    }
})();
