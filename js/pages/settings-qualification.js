/* ================= QUALIFICATION ================= */

let qualifications = getData("jkrQualificationRows");

const qualificationType = document.getElementById("qualificationType");
const qualificationLevel = document.getElementById("qualificationLevel");
const department = document.getElementById("department");
const subDepartment = document.getElementById("subDepartment");

const departmentBox = document.getElementById("departmentBox");
const subDepartmentBox = document.getElementById("subDepartmentBox");

const levelLabel = document.getElementById("levelLabel");
const departmentLabel = document.getElementById("departmentLabel");

const diplomaDepartments = {

    "Computer Engineering": ["Software", "Hardware", "Networking"],

    "Mechanical Engineering": ["Production", "Automobile", "Design"],

    "Civil Engineering": ["Construction", "Structural", "Surveying"],

    "Electrical Engineering": ["Power Systems", "Wiring"],

    "Electronics Engineering": ["Communication", "Embedded Systems"],

    "Automobile Engineering": ["Vehicle Design", "Maintenance"]
};

const engineeringDepartments = {

    "CSE": ["AI", "Machine Learning", "Data Science", "Cyber Security", "Full Stack"],

    "IT": ["Cloud Computing", "Networking", "Software Development"],

    "ECE": ["Embedded Systems", "VLSI", "Communication"],

    "EEE": ["Power Systems", "Electrical Machines", "Control Systems"],

    "Mechanical": ["Design", "Manufacturing", "Thermal Engineering"],

    "Civil": ["Structural", "Construction", "Environmental"],

    "AI & DS": ["Artificial Intelligence", "Data Analytics"],

    "AI & ML": ["Machine Learning", "Deep Learning"],

    "Automobile": ["Vehicle Design", "Automotive Technology"]
};

const artsDepartments = {

    "BCA": ["Computer Applications", "Software Development"],

    "B.Sc Computer Science": ["Programming", "Data Science", "Networking"],

    "B.Sc Mathematics": ["Applied Mathematics", "Statistics"],

    "B.Sc Physics": ["Applied Physics", "Electronics"],

    "B.Sc Chemistry": ["Organic Chemistry", "Analytical Chemistry"],

    "B.Com": ["Accounting", "Finance", "Banking"],

    "BBA": ["Marketing", "Human Resources", "Finance"],

    "BA English": ["Literature", "Communication"],

    "BA Economics": ["Economics", "Finance"]
};

/* SCHOOL / COLLEGE TYPE */

qualificationType.addEventListener("change", function() {

    qualificationLevel.innerHTML =
        '<option value="">Select</option>';

    department.innerHTML =
        '<option value="">Select</option>';

    subDepartment.innerHTML =
        '<option value="">Select</option>';

    departmentBox.style.display = "none";

    subDepartmentBox.style.display = "none";

    if (this.value === "School") {

        levelLabel.textContent = "Standard";

        for (let i = 1; i <= 10; i++) {

            const suffix =
                i === 1 ? "st" :
                i === 2 ? "nd" :
                i === 3 ? "rd" : "th";

            qualificationLevel.add(
                new Option(i + suffix + " Standard", i + suffix + " Standard")
            );
        }

        qualificationLevel.add(
            new Option("11th Standard", "11th Standard")
        );

        qualificationLevel.add(
            new Option("12th Standard", "12th Standard")
        );
    }

    else if (this.value === "College") {

        levelLabel.textContent = "College Course";

        ["Diploma", "Engineering", "Arts & Science"].forEach(item => {
            qualificationLevel.add(new Option(item, item));
        });
    }
});

/* STANDARD / COURSE CHANGE */

qualificationLevel.addEventListener("change", function() {

    department.innerHTML =
        '<option value="">Select</option>';

    subDepartment.innerHTML =
        '<option value="">Select</option>';

    departmentBox.style.display = "none";

    subDepartmentBox.style.display = "none";

    if (qualificationType.value === "School") {

        if (this.value === "11th Standard" || this.value === "12th Standard") {

            departmentLabel.textContent = "School Group";

            departmentBox.style.display = "block";

            [
                "Bio-Maths",
                "Computer Science",
                "Pure Science",
                "Commerce",
                "Arts"
            ].forEach(item => {
                department.add(new Option(item, item));
            });
        }
    }

    if (qualificationType.value === "College") {

        let departments = {};

        if (this.value === "Diploma") {
            departments = diplomaDepartments;
        }
        else if (this.value === "Engineering") {
            departments = engineeringDepartments;
        }
        else if (this.value === "Arts & Science") {
            departments = artsDepartments;
        }

        departmentLabel.textContent = "Department";

        departmentBox.style.display = "block";

        Object.keys(departments).forEach(item => {
            department.add(new Option(item, item));
        });
    }
});

/* DEPARTMENT CHANGE */

department.addEventListener("change", function() {

    subDepartment.innerHTML =
        '<option value="">Select Sub Department</option>';

    if (qualificationType.value === "College") {

        let departments = {};

        if (qualificationLevel.value === "Diploma") {
            departments = diplomaDepartments;
        }
        else if (qualificationLevel.value === "Engineering") {
            departments = engineeringDepartments;
        }
        else if (qualificationLevel.value === "Arts & Science") {
            departments = artsDepartments;
        }

        const subOptions = departments[this.value] || [];

        subDepartmentBox.style.display = "block";

        subOptions.forEach(item => {
            subDepartment.add(new Option(item, item));
        });
    }
});

/* QUALIFICATION TABLE */

function renderQualifications() {

    const table = document.getElementById("qualificationTable");

    if (!qualifications.length) {

        table.innerHTML =
            '<tr><td colspan="6" class="text-center">No Qualification Records Found</td></tr>';

        return;
    }

    table.innerHTML = qualifications.map((item, index) => `
        <tr>
            <td class="col-sno">${index + 1}</td>
            <td>${escapeHTML(item.type)}</td>
            <td>${escapeHTML(item.level)}</td>
            <td>${escapeHTML(item.department || "-")}</td>
            <td>${escapeHTML(item.subDepartment || "-")}</td>
            <td class="col-action">
                <div class="table-actions">
                    <button class="btn btn-sm btn-primary" onclick="editQualification('${item.id}')">Edit</button>
                    <button class="btn btn-sm btn-danger" onclick="deleteQualification('${item.id}')">Delete</button>
                </div>
            </td>
        </tr>
    `).join("");
}

/* ADD / UPDATE QUALIFICATION */

document.getElementById("qualificationForm").addEventListener("submit", function(e) {

    e.preventDefault();

    const id = document.getElementById("qualificationEditId").value;

    const item = {
        id: id || String(Date.now()),
        type: qualificationType.value,
        level: qualificationLevel.value,
        department: department.value,
        subDepartment: subDepartment.value
    };

    if (!item.type || !item.level) {

        alert("Please select Qualification Type and Level.");

        return;
    }

    if (
        item.type === "School" &&
        (item.level === "11th Standard" || item.level === "12th Standard") &&
        !item.department
    ) {

        alert("Please select School Group.");

        return;
    }

    if (
        item.type === "College" &&
        (!item.department || !item.subDepartment)
    ) {

        alert("Please select Department and Sub Department.");

        return;
    }

    if (id) {
        qualifications = qualifications.map(x => x.id === id ? item : x);
    } else {
        qualifications.push(item);
    }

    saveData("jkrQualificationRows", qualifications);

    renderQualifications();

    hideFormModal("qualificationModal");

    resetQualification();

    notifyMessage("Qualification saved successfully!");
});

/* EDIT QUALIFICATION */

function editQualification(id) {

    const item = qualifications.find(x => x.id === id);

    if (!item) return;

    document.getElementById("qualificationEditId").value = item.id;

    qualificationType.value = item.type;

    qualificationType.dispatchEvent(new Event("change"));

    qualificationLevel.value = item.level;

    qualificationLevel.dispatchEvent(new Event("change"));

    department.value = item.department;

    if (item.type === "College") {

        department.dispatchEvent(new Event("change"));

        subDepartment.value = item.subDepartment;
    }

    document.getElementById("qualificationSaveBtn").textContent =
        "Update Qualification";

    var title = document.getElementById("qualificationModalTitle");
    if (title) {
        title.textContent = "Update Qualification";
    }

    showFormModal("qualificationModal");
}

/* DELETE QUALIFICATION */

function deleteQualification(id) {

    if (!confirm("Are you sure you want to delete this qualification?")) return;

    qualifications = qualifications.filter(x => x.id !== id);

    saveData("jkrQualificationRows", qualifications);

    renderQualifications();
}

/* RESET QUALIFICATION */

function resetQualification() {

    document.getElementById("qualificationForm").reset();

    document.getElementById("qualificationEditId").value = "";

    qualificationLevel.innerHTML =
        '<option value="">Select</option>';

    department.innerHTML =
        '<option value="">Select</option>';

    subDepartment.innerHTML =
        '<option value="">Select</option>';

    departmentBox.style.display = "none";

    subDepartmentBox.style.display = "none";

    document.getElementById("qualificationSaveBtn").textContent =
        "Add Qualification";

    var title = document.getElementById("qualificationModalTitle");
    if (title) {
        title.textContent = "Add Qualification";
    }
}

var qualificationModal = document.getElementById("qualificationModal");
if (qualificationModal) {
    qualificationModal.addEventListener("hidden.bs.modal", resetQualification);
}

renderQualifications();
