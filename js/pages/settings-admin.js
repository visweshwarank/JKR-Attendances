/* ================= ADMIN MANAGEMENT ================= */

/* ADMIN DATA */

let admins = getData("jkrAdminRows");

let adminPhotoData = "";

/* MIGRATE OLD ADMIN DETAILS */

if (admins.length === 0) {

    const oldAdmin = localStorage.getItem("jkrAdminDetails");

    if (oldAdmin) {

        try {

            const oldData = JSON.parse(oldAdmin);

            if (oldData && oldData.name) {

                admins.push({

                    id: String(Date.now()),

                    name: oldData.name || "",

                    adminId: oldData.id || "",

                    email: oldData.email || "",

                    phone: oldData.phone || "",

                    role: oldData.role || "Admin",

                    password: "",

                    photo: ""

                });

                saveData("jkrAdminRows", admins);
            }

        } catch (error) {

            console.error("Old admin data could not be loaded.", error);
        }
    }
}

/* PROFILE PHOTO PREVIEW */

document.getElementById("adminPhoto").addEventListener("change", function() {

    const file = this.files[0];

    if (!file) return;

    if (!file.type.startsWith("image/")) {

        alert("Please select a valid image file.");

        this.value = "";

        return;
    }

    if (file.size > 2 * 1024 * 1024) {

        alert("Image size must be less than 2 MB.");

        this.value = "";

        return;
    }

    const reader = new FileReader();

    reader.onload = function(e) {

        adminPhotoData = e.target.result;

        document.getElementById("adminPreview").src =
            adminPhotoData;
    };

    reader.readAsDataURL(file);
});

/* ADMIN TABLE */

function renderAdmins() {

    const table = document.getElementById("adminTable");

    if (!admins.length) {

        table.innerHTML = `
            <tr>
                <td colspan="8" class="text-center">
                    No Admin Records Found
                </td>
            </tr>
        `;

        return;
    }

    table.innerHTML = admins.map((item, index) => `

        <tr>

            <td>${index + 1}</td>

            <td>
                <img
                    src="${item.photo || "https://placehold.co/45x45?text=Admin"}"
                    class="admin-list-photo"
                    alt="Admin Photo">
            </td>

            <td>${escapeHTML(item.name)}</td>

            <td>${escapeHTML(item.adminId)}</td>

            <td>${escapeHTML(item.email)}</td>

            <td>${escapeHTML(item.phone)}</td>

            <td>${escapeHTML(item.role)}</td>

            <td style="min-width:190px;">

                <button
                    class="btn btn-sm btn-info mb-1"
                    onclick="viewAdmin('${item.id}')">
                    View
                </button>

                <button
                    class="btn btn-sm btn-primary mb-1"
                    onclick="editAdmin('${item.id}')">
                    Edit
                </button>

                <button
                    class="btn btn-sm btn-danger mb-1"
                    onclick="deleteAdmin('${item.id}')">
                    Delete
                </button>

            </td>

        </tr>

    `).join("");
}

/* ADD / UPDATE ADMIN */

document.getElementById("adminForm").addEventListener("submit", function(e) {

    e.preventDefault();

    const editId = document.getElementById("adminEditId").value;

    const password =
        document.getElementById("adminPassword").value;

    const confirmPassword =
        document.getElementById("adminConfirmPassword").value;

    const enteredAdminId =
        document.getElementById("adminId").value.trim();

    /* PASSWORD VALIDATION */

    if (!editId && password.length < 6) {

        alert("Password must contain at least 6 characters.");

        return;
    }

    if (editId && password && password.length < 6) {

        alert("Password must contain at least 6 characters.");

        return;
    }

    if (password !== confirmPassword) {

        alert("Password and Confirm Password do not match.");

        return;
    }

    /* DUPLICATE ADMIN ID CHECK */

    const duplicate = admins.find(item =>
        item.adminId.toLowerCase() === enteredAdminId.toLowerCase()
        && item.id !== editId
    );

    if (duplicate) {

        alert("This Admin ID already exists.");

        return;
    }

    /* GET EXISTING ADMIN WHILE EDITING */

    const oldAdmin = editId
        ? admins.find(item => item.id === editId)
        : null;

    const item = {

        id: editId || String(Date.now()),

        name: document.getElementById("adminName").value.trim(),

        adminId: enteredAdminId,

        email: document.getElementById("adminEmail").value.trim(),

        phone: document.getElementById("adminPhone").value.trim(),

        role: document.getElementById("adminRole").value,

        password: password || (oldAdmin ? oldAdmin.password : ""),

        photo: adminPhotoData || (oldAdmin ? oldAdmin.photo : "")

    };

    if (editId) {

        admins = admins.map(x =>
            x.id === editId ? item : x
        );

    } else {

        admins.push(item);
    }

    saveData("jkrAdminRows", admins);

    renderAdmins();

    resetAdmin();

    alert(editId
        ? "Admin Updated Successfully!"
        : "New Admin Added Successfully!"
    );

});

/* VIEW ADMIN */

function viewAdmin(id) {

    const item = admins.find(x => x.id === id);

    if (!item) return;

    const photo = item.photo || "https://placehold.co/120x120?text=Admin";

    document.getElementById("adminViewPhoto").src = photo;

    document.getElementById("adminViewName").textContent = item.name;

    document.getElementById("adminViewId").textContent = item.adminId;

    document.getElementById("adminViewEmail").textContent = item.email;

    document.getElementById("adminViewPhone").textContent = item.phone;

    document.getElementById("adminViewRole").textContent = item.role;

    const modal = new bootstrap.Modal(
        document.getElementById("adminViewModal")
    );

    modal.show();
}

/* EDIT ADMIN */

function editAdmin(id) {

    const item = admins.find(x => x.id === id);

    if (!item) return;

    document.getElementById("adminEditId").value = item.id;

    document.getElementById("adminName").value = item.name;

    document.getElementById("adminId").value = item.adminId;

    document.getElementById("adminEmail").value = item.email;

    document.getElementById("adminPhone").value = item.phone;

    document.getElementById("adminRole").value = item.role;

    document.getElementById("adminPassword").value =
        item.password || "";

    document.getElementById("adminConfirmPassword").value =
        item.password || "";

    adminPhotoData = item.photo || "";

    document.getElementById("adminPreview").src =
        adminPhotoData || "https://placehold.co/120x120?text=Photo";

    document.getElementById("adminSaveBtn").textContent =
        "Update Admin";

    document.getElementById("adminForm").scrollIntoView({
        behavior: "smooth"
    });
}

/* DELETE ADMIN */

function deleteAdmin(id) {

    if (!confirm("Are you sure you want to delete this Admin?")) return;

    admins = admins.filter(item => item.id !== id);

    saveData("jkrAdminRows", admins);

    renderAdmins();

    alert("Admin Deleted Successfully!");
}

/* RESET ADMIN FORM */

function resetAdmin() {

    document.getElementById("adminForm").reset();

    document.getElementById("adminEditId").value = "";

    adminPhotoData = "";

    document.getElementById("adminPreview").src =
        "https://placehold.co/120x120?text=Photo";

    document.getElementById("adminSaveBtn").textContent =
        "Add Admin";
}

/* CHANGE PASSWORD */

document.getElementById("passwordForm").addEventListener("submit", function(e) {

    e.preventDefault();

    const newPassword =
        document.getElementById("newPassword").value;

    const confirmPassword =
        document.getElementById("confirmPassword").value;

    if (newPassword.length < 6) {

        alert("Password must contain at least 6 characters.");

        return;
    }

    if (newPassword !== confirmPassword) {

        alert("New Password and Confirm Password do not match.");

        return;
    }

    localStorage.setItem("jkrAdminPassword", newPassword);

    alert("Password Updated Successfully!");

    document.getElementById("passwordForm").reset();

});

renderAdmins();
