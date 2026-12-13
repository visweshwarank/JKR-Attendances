function getLeaves() {
            return JSON.parse(localStorage.getItem("jkrLeaves") || "[]");
        }
        function saveLeaves(list) {
            localStorage.setItem("jkrLeaves", JSON.stringify(list));
        }
        function employees() {
            return JSON.parse(localStorage.getItem("jkrEmployees") || "[]");
        }

        function render() {
            var list = getLeaves();
            document.getElementById("pendingCount").textContent = list.filter(function (row) { return row.status === "Pending"; }).length;
            document.getElementById("approvedCount").textContent = list.filter(function (row) { return row.status === "Approved"; }).length;
            var body = document.getElementById("leaveTable");
            if (!list.length) {
                body.innerHTML = '<tr><td colspan="7" class="empty-state">No leave requests yet.</td></tr>';
                return;
            }
            body.innerHTML = list.map(function (row) {
                var badge = row.status === "Approved" ? "bg-success" : row.status === "Rejected" ? "bg-danger" : "bg-warning text-dark";
                var actions = row.status === "Pending"
                    ? '<button class="btn btn-sm btn-success me-1" onclick="setStatus(\'' + row.id + '\',\'Approved\')">Approve</button>' +
                      '<button class="btn btn-sm btn-danger" onclick="setStatus(\'' + row.id + '\',\'Rejected\')">Reject</button>'
                    : "-";
                return "<tr><td>" + row.id.slice(-4) + "</td><td>" + row.employee + "</td><td>" + row.type +
                    "</td><td>" + row.from + "</td><td>" + row.to +
                    '</td><td><span class="badge ' + badge + '">' + row.status + "</span></td><td>" + actions + "</td></tr>";
            }).join("");
        }

        function setStatus(id, status) {
            var list = getLeaves().map(function (row) {
                if (row.id === id) row.status = status;
                return row;
            });
            saveLeaves(list);
            render();
            if (window.JKRNotify) {
                JKRNotify.info("Leave " + status.toLowerCase() + ".");
                JKRNotify.refresh();
            }
        }

        var select = document.getElementById("leaveEmployee");
        var people = employees();
        select.innerHTML = people.length
            ? people.map(function (item) { return '<option value="' + item.name + '">' + item.name + "</option>"; }).join("")
            : '<option value="">Add employees first</option>';

        document.getElementById("leaveForm").addEventListener("submit", function (event) {
            event.preventDefault();
            if (!select.value) {
                alert("Please add an employee first.");
                return;
            }
            var list = getLeaves();
            list.unshift({
                id: "LV" + Date.now(),
                employee: select.value,
                type: document.getElementById("leaveType").value,
                from: document.getElementById("leaveFrom").value,
                to: document.getElementById("leaveTo").value,
                status: "Pending"
            });
            saveLeaves(list);
            bootstrap.Modal.getInstance(document.getElementById("leaveModal")).hide();
            event.target.reset();
            render();
            if (window.JKRNotify) {
                JKRNotify.info("Leave request submitted.");
                JKRNotify.refresh();
            }
        });

        render();
