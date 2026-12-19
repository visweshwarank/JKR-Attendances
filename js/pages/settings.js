function getData(key) {
    try {
        return JSON.parse(localStorage.getItem(key) || "[]");
    } catch (error) {
        return [];
    }
}

function saveData(key, data) {
    localStorage.setItem(key, JSON.stringify(data));
}

function escapeHTML(value) {
    return String(value ?? "").replace(/[&<>"']/g, function (char) {
        return ({
            "&": "&amp;",
            "<": "&lt;",
            ">": "&gt;",
            '"': "&quot;",
            "'": "&#39;"
        })[char];
    });
}

function showFormModal(id) {
    if (window.JKRModal) {
        JKRModal.show(id);
    }
}

function hideFormModal(id) {
    if (window.JKRModal) {
        JKRModal.hide(id);
    }
}

function notifyMessage(message) {
    if (window.JKRNotify && typeof JKRNotify.info === "function") {
        JKRNotify.info(message);
        return;
    }
    window.alert(message);
}

(function () {
    var file = (window.location.pathname.split("/").pop() || "").toLowerCase();
    if (file !== "settings.html") {
        return;
    }
    var section = new URLSearchParams(window.location.search).get("section") ||
        (window.location.hash || "").replace(/^#/, "");
    var map = {
        locationPage: "location.html",
        qualificationPage: "qualification.html",
        coursePage: "course.html",
        adminPage: "admin.html"
    };
    if (map[section]) {
        window.location.replace(map[section]);
    }
})();
