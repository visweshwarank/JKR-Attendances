(function () {
    function readList(key) {
        try {
            return JSON.parse(localStorage.getItem(key) || "[]");
        } catch (error) {
            return [];
        }
    }

    function initials(name) {
        return String(name || "?")
            .split(/\s+/)
            .map(function (part) { return part.charAt(0); })
            .join("")
            .slice(0, 2)
            .toUpperCase();
    }

    var session = (window.JKRAuth && JKRAuth.getSession ? JKRAuth.getSession() : null) || {};
    var roleType = window.JKRAuth && JKRAuth.roleType ? JKRAuth.roleType(session) : "employee";
    var person = String(session.name || "").trim();
    var ownType = roleType === "student" ? "student" : "employee";
    var roster = readList(ownType === "student" ? "jkrStudents" : "jkrEmployees");
    var me = roster.find(function (item) { return item.name === person; }) || {};
    var hint = document.getElementById("profileHint");
    if (hint) {
        hint.textContent = roleType === "student" ? "Your student profile" : "Your employee profile";
    }

    var profile = document.getElementById("myProfile");
    if (!profile) {
        return;
    }

    var src = me.photo && me.photo.data ? me.photo.data : "";
    var avatar = src
        ? '<img src="' + src + '" alt="' + (me.name || person) + '">'
        : initials(me.name || person);
    var rows = roleType === "student"
        ? [
            ["Name", me.name || person],
            ["Course", me.course || "-"],
            ["Batch", me.batch || "-"],
            ["Email", me.email || "-"],
            ["Phone", me.phone || "-"],
            ["Status", me.status || "Active"],
            ["Joining Date", me.joiningDate || "-"],
            ["Village / Town", me.village || me.town || "-"],
            ["City", me.city || "-"],
            ["Pincode", me.pincode || "-"]
        ]
        : [
            ["Name", me.name || person],
            ["Designation", me.designation || "Employee"],
            ["Department", me.department || "-"],
            ["Email", me.email || "-"],
            ["Phone", me.phone || "-"],
            ["Employment Type", me.employmentType || "-"],
            ["Joining Date", me.joiningDate || "-"],
            ["Status", me.status || "Active"],
            ["Village / Town", me.village || me.town || "-"],
            ["City", me.city || "-"]
        ];

    profile.innerHTML =
        '<div class="profile-hero">' +
            '<div class="profile-avatar">' + avatar + "</div>" +
            "<div>" +
                "<h4>" + (me.name || person || "User") + "</h4>" +
                "<p>" + (roleType === "student"
                    ? (me.course || "Student")
                    : (me.designation || "Employee")) + "</p>" +
            "</div>" +
        "</div>" +
        '<div class="profile-grid">' +
            rows.map(function (row) {
                return '<div class="profile-field"><span>' + row[0] + "</span><strong>" +
                    (row[1] || "-") + "</strong></div>";
            }).join("") +
        "</div>";
})();
