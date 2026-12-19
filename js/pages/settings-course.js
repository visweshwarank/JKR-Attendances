/* ================= COURSE & FEES ================= */

let courses = getData("jkrCourseRows");

function renderCourses() {

    const table = document.getElementById("courseTable");

    if (!courses.length) {

        table.innerHTML =
            '<tr><td colspan="6" class="text-center">No Course Records Found</td></tr>';

        return;
    }

    table.innerHTML = courses.map((item, index) => `
        <tr>
            <td class="col-sno">${index + 1}</td>
            <td>${escapeHTML(item.name)}</td>
            <td>${escapeHTML(item.duration)}</td>
            <td>₹${escapeHTML(item.fees)}</td>
            <td>${escapeHTML(item.description || "-")}</td>
            <td class="col-action">
                <div class="table-actions">
                    <button class="btn btn-sm btn-primary" onclick="editCourse('${item.id}')">Edit</button>
                    <button class="btn btn-sm btn-danger" onclick="deleteCourse('${item.id}')">Delete</button>
                </div>
            </td>
        </tr>
    `).join("");
}

/* ADD / UPDATE COURSE */

document.getElementById("courseForm").addEventListener("submit", function(e) {

    e.preventDefault();

    const id = document.getElementById("courseEditId").value;

    const item = {
        id: id || String(Date.now()),
        name: document.getElementById("courseName").value.trim(),
        duration: document.getElementById("courseDuration").value.trim(),
        fees: document.getElementById("courseFees").value,
        description: document.getElementById("courseDescription").value.trim()
    };

    if (id) {
        courses = courses.map(x => x.id === id ? item : x);
    } else {
        courses.push(item);
    }

    saveData("jkrCourseRows", courses);

    renderCourses();

    hideFormModal("courseModal");

    resetCourse();

    notifyMessage("Course saved successfully!");
});

/* EDIT COURSE */

function editCourse(id) {

    const item = courses.find(x => x.id === id);

    if (!item) return;

    document.getElementById("courseEditId").value = item.id;

    document.getElementById("courseName").value = item.name;

    document.getElementById("courseDuration").value = item.duration;

    document.getElementById("courseFees").value = item.fees;

    document.getElementById("courseDescription").value = item.description;

    document.getElementById("courseSaveBtn").textContent =
        "Update Course";

    var title = document.getElementById("courseModalTitle");
    if (title) {
        title.textContent = "Update Course";
    }

    showFormModal("courseModal");
}

/* DELETE COURSE */

function deleteCourse(id) {

    if (!confirm("Are you sure you want to delete this course?")) return;

    courses = courses.filter(x => x.id !== id);

    saveData("jkrCourseRows", courses);

    renderCourses();
}

/* RESET COURSE */

function resetCourse() {

    document.getElementById("courseForm").reset();

    document.getElementById("courseEditId").value = "";

    document.getElementById("courseSaveBtn").textContent =
        "Add Course";

    var title = document.getElementById("courseModalTitle");
    if (title) {
        title.textContent = "Add Course";
    }
}

var courseModal = document.getElementById("courseModal");
if (courseModal) {
    courseModal.addEventListener("hidden.bs.modal", resetCourse);
}

renderCourses();
