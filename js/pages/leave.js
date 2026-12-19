(function () {
    var session = window.JKRAuth && JKRAuth.getSession ? JKRAuth.getSession() : { name: "Admin", type: "admin" };
    var roleType = window.JKRAuth && JKRAuth.roleType ? JKRAuth.roleType(session) : "admin";
    var isAdmin = roleType === "admin";
    var person = String(session.name || "").trim();

    function getLeaves() {
        return JSON.parse(localStorage.getItem("jkrLeaves") || "[]");
    }
    function saveLeaves(list) {
        localStorage.setItem("jkrLeaves", JSON.stringify(list));
    }
    function peopleList() {
        var key = roleType === "student" ? "jkrStudents" : "jkrEmployees";
        return JSON.parse(localStorage.getItem(key) || "[]");
    }
    function visibleLeaves() {
        var list = getLeaves();
        if (isAdmin) {
            return list;
        }
        return list.filter(function (row) {
            return row.employee === person;
        });
    }

    function render() {
        var list = visibleLeaves();
        document.getElementById("pendingCount").textContent = list.filter(function (row) { return row.status === "Pending"; }).length;
        document.getElementById("approvedCount").textContent = list.filter(function (row) { return row.status === "Approved"; }).length;
        var body = document.getElementById("leaveTable");
        if (!list.length) {
            body.innerHTML = '<tr><td colspan="7" class="empty-state">No leave requests yet.</td></tr>';
            return;
        }
        body.innerHTML = list.map(function (row) {
            var badge = row.status === "Approved" ? "bg-success" : row.status === "Rejected" ? "bg-danger" : "bg-warning text-dark";
            var actions = "-";
            if (isAdmin && row.status === "Pending") {
                actions = '<button class="btn btn-sm btn-success me-1" onclick="setStatus(\'' + row.id + '\',\'Approved\')">Approve</button>' +
                    '<button class="btn btn-sm btn-danger" onclick="setStatus(\'' + row.id + '\',\'Rejected\')">Reject</button>';
            }
            return "<tr><td>" + row.id.slice(-4) + "</td><td>" + row.employee + "</td><td>" + row.type +
                "</td><td>" + row.from + "</td><td>" + row.to +
                '</td><td><span class="badge ' + badge + '">' + row.status + "</span></td><td>" + actions + "</td></tr>";
        }).join("");
    }

    window.setStatus = function (id, status) {
        if (!isAdmin) {
            return;
        }
        var list = getLeaves().map(function (row) {
            if (row.id === id) {
                row.status = status;
                row.decidedAt = new Date().toISOString();
            }
            return row;
        });
        saveLeaves(list);
        render();
        if (window.JKRNotify) {
            JKRNotify.info("Leave " + status.toLowerCase() + ".");
            JKRNotify.refresh();
        }
    };

    var select = document.getElementById("leaveEmployee");
    var people = isAdmin ? peopleList() : peopleList().filter(function (item) { return item.name === person; });
    if (!isAdmin && person && !people.length) {
        people = [{ name: person }];
    }
    select.innerHTML = people.length
        ? people.map(function (item) { return '<option value="' + item.name + '">' + item.name + "</option>"; }).join("")
        : '<option value="">Add records first</option>';
    if (!isAdmin) {
        select.disabled = true;
        var label = document.querySelector('label[for="leaveEmployee"]') || select.previousElementSibling;
        if (label && label.tagName === "LABEL") {
            label.textContent = roleType === "student" ? "Student" : "Employee";
        }
    }

    document.getElementById("leaveForm").addEventListener("submit", function (event) {
        event.preventDefault();
        if (!select.value) {
            alert("Please select a person first.");
            return;
        }
        var list = getLeaves();
        list.unshift({
            id: "LV" + Date.now(),
            employee: select.value,
            group: roleType === "student" ? "student" : "employee",
            type: document.getElementById("leaveType").value,
            from: document.getElementById("leaveFrom").value,
            to: document.getElementById("leaveTo").value,
            status: "Pending"
        });
        saveLeaves(list);
        bootstrap.Modal.getInstance(document.getElementById("leaveModal")).hide();
        event.target.reset();
        if (!isAdmin && person) {
            select.value = person;
        }
        render();
        if (window.JKRNotify) {
            JKRNotify.info("Leave request submitted.");
            JKRNotify.refresh();
        }
    });

    var intro = document.querySelector(".text-secondary.mb-0");
    if (intro && !isAdmin) {
        intro.textContent = "Apply and track your leave requests";
    }

    render();
})();
