
/* ================= SCHOOL QUALIFICATION ================= */

let allQualifications = getData("jkrQualificationRows") || [];

let qualifications = allQualifications.filter(
    item => item.type === "School"
);

const qualificationLevel = document.getElementById("qualificationLevel");
const department = document.getElementById("department");
const departmentBox = document.getElementById("departmentBox");

const schoolGroups = [
    "Bio-Maths",
    "Computer Science",
    "Pure Science",
    "Commerce",
    "Arts"
];

/* LOAD STANDARDS */

function loadSchoolStandards() {

    qualificationLevel.innerHTML =
        '<option value="">Select Standard</option>';

    ["10th Standard", "11th Standard", "12th Standard"].forEach(item => {
        qualificationLevel.add(new Option(item, item));
    });
}

/* LOAD GROUPS */

function loadSchoolGroups() {

    department.innerHTML =
        '<option value="">Select Group</option>';

    schoolGroups.forEach(item => {
        department.add(new Option(item, item));
    });
}

/* STANDARD CHANGE */

qualificationLevel.addEventListener("change", function () {

    department.innerHTML =
        '<option value="">Select Group</option>';

    if (
        this.value === "11th Standard" ||
        this.value === "12th Standard"
    ) {
        departmentBox.style.display = "block";
        loadSchoolGroups();
    } else {
        departmentBox.style.display = "none";
    }
});

/* RENDER TABLE */

function renderQualifications() {

    const table = document.getElementById("qualificationTable");

    if (!qualifications.length) {

        table.innerHTML = `
            <tr>
                <td colspan="4" class="text-center">
                    No School Qualification Records Found
                </td>
            </tr>`;

        return;
    }

    table.innerHTML = qualifications.map((item, index) => `
        <tr>
            <td>${index + 1}</td>
            <td>${escapeHTML(item.level)}</td>
            <td>${escapeHTML(item.department || "-")}</td>
            <td>
                <div class="table-actions">
                    <button class="btn btn-sm btn-primary"
                        onclick="editSchoolQualification('${item.id}')">
                        Edit
                    </button>

                    <button class="btn btn-sm btn-danger"
                        onclick="deleteSchoolQualification('${item.id}')">
                        Delete
                    </button>
                </div>
            </td>
        </tr>
    `).join("");
}

/* SAVE QUALIFICATION */

document.getElementById("qualificationForm").addEventListener("submit", function (e) {

    e.preventDefault();

    const id = document.getElementById("qualificationEditId").value;

    const item = {
        id: id || String(Date.now()),
        type: "School",
        level: qualificationLevel.value,
        department: department.value,
        subDepartment: ""
    };

    if (!item.level) {
        alert("Please select Standard.");
        return;
    }

    if (
        ["11th Standard", "12th Standard"].includes(item.level) &&
        !item.department
    ) {
        alert("Please select School Group.");
        return;
    }

    if (id) {
        allQualifications = allQualifications.map(x =>
            x.id === id ? item : x
        );
    } else {
        allQualifications.push(item);
    }

    saveData("jkrQualificationRows", allQualifications);

    qualifications = allQualifications.filter(
        x => x.type === "School"
    );

    renderQualifications();

    hideFormModal("qualificationModal");

    resetSchoolQualification();

    notifyMessage("School Qualification saved successfully!");
});

/* EDIT */

function editSchoolQualification(id) {

    const item = qualifications.find(x => x.id === id);

    if (!item) return;

    document.getElementById("qualificationEditId").value = item.id;

    qualificationLevel.value = item.level;

    qualificationLevel.dispatchEvent(new Event("change"));

    department.value = item.department || "";

    document.getElementById("qualificationSaveBtn").textContent =
        "Update Qualification";

    document.getElementById("qualificationModalTitle").textContent =
        "Update School Qualification";

    showFormModal("qualificationModal");
}

/* DELETE */

function deleteSchoolQualification(id) {

    if (!confirm("Are you sure you want to delete this qualification?")) {
        return;
    }

    allQualifications = allQualifications.filter(
        item => item.id !== id
    );

    saveData("jkrQualificationRows", allQualifications);

    qualifications = allQualifications.filter(
        item => item.type === "School"
    );

    renderQualifications();

    notifyMessage("School Qualification deleted successfully!");
}

/* RESET */

function resetSchoolQualification() {

    document.getElementById("qualificationForm").reset();

    document.getElementById("qualificationEditId").value = "";

    loadSchoolStandards();

    department.innerHTML =
        '<option value="">Select Group</option>';

    departmentBox.style.display = "none";

    document.getElementById("qualificationSaveBtn").textContent =
        "Add Qualification";

    document.getElementById("qualificationModalTitle").textContent =
        "Add School Qualification";
}

/* MODAL RESET */

const qualificationModal = document.getElementById("qualificationModal");

if (qualificationModal) {

    qualificationModal.addEventListener(
        "hidden.bs.modal",
        resetSchoolQualification
    );
}

/* INITIALIZE */

loadSchoolStandards();

renderQualifications();
