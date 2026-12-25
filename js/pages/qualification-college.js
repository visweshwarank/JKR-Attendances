
/* ================= COLLEGE QUALIFICATION ================= */

let allQualifications = getData("jkrQualificationRows") || [];

let qualifications = allQualifications.filter(
    item => item.type === "College"
);

const qualificationLevel = document.getElementById("qualificationLevel");
const department = document.getElementById("department");
const subDepartment = document.getElementById("subDepartment");

const departmentBox = document.getElementById("departmentBox");
const subDepartmentBox = document.getElementById("subDepartmentBox");

/* DIPLOMA DEPARTMENTS */

const diplomaDepartments = {

    "Computer Engineering": [
        "Software", "Hardware", "Networking"
    ],

    "Mechanical Engineering": [
        "Production", "Automobile", "Design"
    ],

    "Civil Engineering": [
        "Construction", "Structural", "Surveying"
    ],

    "Electrical Engineering": [
        "Power Systems", "Wiring"
    ],

    "Electronics Engineering": [
        "Communication", "Embedded Systems"
    ],

    "Automobile Engineering": [
        "Vehicle Design", "Maintenance"
    ]
};

/* ENGINEERING DEPARTMENTS */

const engineeringDepartments = {

    "CSE": [
        "AI", "Machine Learning", "Data Science",
        "Cyber Security", "Full Stack"
    ],

    "IT": [
        "Cloud Computing", "Networking", "Software Development"
    ],

    "ECE": [
        "Embedded Systems", "VLSI", "Communication"
    ],

    "EEE": [
        "Power Systems", "Electrical Machines", "Control Systems"
    ],

    "Mechanical": [
        "Design", "Manufacturing", "Thermal Engineering"
    ],

    "Civil": [
        "Structural", "Construction", "Environmental"
    ],

    "AI & DS": [
        "Artificial Intelligence", "Data Analytics"
    ],

    "AI & ML": [
        "Machine Learning", "Deep Learning"
    ],

    "Automobile": [
        "Vehicle Design", "Automotive Technology"
    ]
};

/* ARTS & SCIENCE DEPARTMENTS */

const artsDepartments = {

    "BCA": [
        "Computer Applications", "Software Development"
    ],

    "B.Sc Computer Science": [
        "Programming", "Data Science", "Networking"
    ],

    "B.Sc Mathematics": [
        "Applied Mathematics", "Statistics"
    ],

    "B.Sc Physics": [
        "Applied Physics", "Electronics"
    ],

    "B.Sc Chemistry": [
        "Organic Chemistry", "Analytical Chemistry"
    ],

    "B.Com": [
        "Accounting", "Finance", "Banking"
    ],

    "BBA": [
        "Marketing", "Human Resources", "Finance"
    ],

    "BA English": [
        "Literature", "Communication"
    ],

    "BA Economics": [
        "Economics", "Finance"
    ]
};

/* LOAD LEVELS */

function loadCollegeLevels() {

    qualificationLevel.innerHTML =
        '<option value="">Select College Level</option>';

    ["Diploma", "UG", "PG", "PhD"].forEach(item => {
        qualificationLevel.add(new Option(item, item));
    });
}

/* GET DEPARTMENTS */

function getCollegeDepartments(level) {

    if (level === "Diploma") {
        return diplomaDepartments;
    }

    if (level === "UG") {
        return {
            ...engineeringDepartments,
            ...artsDepartments
        };
    }

    if (level === "PG" || level === "PhD") {
        return {
            "M.E / M.Tech": [
                "Computer Science", "Structural Engineering",
                "Power Systems", "VLSI"
            ],
            "MCA": [
                "Computer Applications", "Software Development"
            ],
            "M.Sc Computer Science": [
                "Data Science", "Networking", "Programming"
            ],
            "M.Com": [
                "Accounting", "Finance"
            ],
            "MBA": [
                "Marketing", "Human Resources", "Finance"
            ],
            "Research": [
                "Computer Science", "Mathematics", "Physics",
                "Commerce", "Management"
            ]
        };
    }

    return {};
}

/* LEVEL CHANGE */

qualificationLevel.addEventListener("change", function () {

    department.innerHTML =
        '<option value="">Select Department</option>';

    subDepartment.innerHTML =
        '<option value="">Select Sub Department</option>';

    subDepartmentBox.style.display = "none";

    if (!this.value) {
        departmentBox.style.display = "none";
        return;
    }

    const departments = getCollegeDepartments(this.value);

    departmentBox.style.display = "block";

    Object.keys(departments).forEach(item => {
        department.add(new Option(item, item));
    });
});

/* DEPARTMENT CHANGE */

department.addEventListener("change", function () {

    subDepartment.innerHTML =
        '<option value="">Select Sub Department</option>';

    const departments = getCollegeDepartments(
        qualificationLevel.value
    );

    const subOptions = departments[this.value] || [];

    if (!this.value || !subOptions.length) {
        subDepartmentBox.style.display = "none";
        return;
    }

    subDepartmentBox.style.display = "block";

    subOptions.forEach(item => {
        subDepartment.add(new Option(item, item));
    });
});

/* RENDER TABLE */

function renderQualifications() {

    const table = document.getElementById("qualificationTable");

    if (!qualifications.length) {

        table.innerHTML = `
            <tr>
                <td colspan="5" class="text-center">
                    No College Qualification Records Found
                </td>
            </tr>`;

        return;
    }

    table.innerHTML = qualifications.map((item, index) => `
        <tr>
            <td>${index + 1}</td>
            <td>${escapeHTML(item.level)}</td>
            <td>${escapeHTML(item.department || "-")}</td>
            <td>${escapeHTML(item.subDepartment || "-")}</td>
            <td>
                <div class="table-actions">
                    <button class="btn btn-sm btn-primary"
                        onclick="editCollegeQualification('${item.id}')">
                        Edit
                    </button>

                    <button class="btn btn-sm btn-danger"
                        onclick="deleteCollegeQualification('${item.id}')">
                        Delete
                    </button>
                </div>
            </td>
        </tr>
    `).join("");
}

/* SAVE */

document.getElementById("qualificationForm").addEventListener("submit", function (e) {

    e.preventDefault();

    const id = document.getElementById("qualificationEditId").value;

    const item = {
        id: id || String(Date.now()),
        type: "College",
        level: qualificationLevel.value,
        department: department.value,
        subDepartment: subDepartment.value
    };

    if (!item.level) {
        alert("Please select College Level.");
        return;
    }

    if (!item.department || !item.subDepartment) {
        alert("Please select Department and Sub Department.");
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
        x => x.type === "College"
    );

    renderQualifications();

    hideFormModal("qualificationModal");

    resetCollegeQualification();

    notifyMessage("College Qualification saved successfully!");
});

/* EDIT */

function editCollegeQualification(id) {

    const item = qualifications.find(x => x.id === id);

    if (!item) return;

    document.getElementById("qualificationEditId").value = item.id;

    qualificationLevel.value = item.level;

    qualificationLevel.dispatchEvent(new Event("change"));

    department.value = item.department;

    department.dispatchEvent(new Event("change"));

    subDepartment.value = item.subDepartment;

    document.getElementById("qualificationSaveBtn").textContent =
        "Update Qualification";

    document.getElementById("qualificationModalTitle").textContent =
        "Update College Qualification";

    showFormModal("qualificationModal");
}

/* DELETE */

function deleteCollegeQualification(id) {

    if (!confirm("Are you sure you want to delete this qualification?")) {
        return;
    }

    allQualifications = allQualifications.filter(
        item => item.id !== id
    );

    saveData("jkrQualificationRows", allQualifications);

    qualifications = allQualifications.filter(
        x => x.type === "College"
    );

    renderQualifications();

    notifyMessage("College Qualification deleted successfully!");
}

/* RESET */

function resetCollegeQualification() {

    document.getElementById("qualificationForm").reset();

    document.getElementById("qualificationEditId").value = "";

    loadCollegeLevels();

    department.innerHTML =
        '<option value="">Select Department</option>';

    subDepartment.innerHTML =
        '<option value="">Select Sub Department</option>';

    departmentBox.style.display = "none";

    subDepartmentBox.style.display = "none";

    document.getElementById("qualificationSaveBtn").textContent =
        "Add Qualification";

    document.getElementById("qualificationModalTitle").textContent =
        "Add College Qualification";
}

/* MODAL RESET */

const qualificationModal = document.getElementById("qualificationModal");

if (qualificationModal) {

    qualificationModal.addEventListener(
        "hidden.bs.modal",
        resetCollegeQualification
    );
}

/* INITIALIZE */

loadCollegeLevels();

renderQualifications();
