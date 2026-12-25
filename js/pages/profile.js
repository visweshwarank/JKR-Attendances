
(function () {
    "use strict";

    const container = document.getElementById("myProfile");
    const hint = document.getElementById("profileHint");

    if (!container) return;

    function getList(key) {
        try {
            const data = JSON.parse(localStorage.getItem(key) || "[]");
            return Array.isArray(data) ? data : [];
        } catch (error) {
            return [];
        }
    }

    function escapeHTML(value) {
        return String(value ?? "-").replace(/[&<>"']/g, function (char) {
            return {
                "&": "&amp;",
                "<": "&lt;",
                ">": "&gt;",
                '"': "&quot;",
                "'": "&#39;"
            }[char];
        });
    }

    function getValue(object, keys, fallback = "-") {
        for (const key of keys) {
            const value = object?.[key];

            if (value !== undefined && value !== null && String(value).trim() !== "") {
                return value;
            }
        }

        return fallback;
    }

    function normalize(value) {
        return String(value ?? "").trim().toLowerCase();
    }

   
function findPerson(list, session) {

    const identifiers = [
        session.username,
        session.adminId,
        session.email,
        session.phone,
        session.name
    ].map(normalize).filter(Boolean);

    return list.find(function (person) {

        const personIdentifiers = [
            person.username,
            person.adminId,
            person.email,
            person.phone,
            person.name
        ].map(normalize).filter(Boolean);

        return identifiers.some(function (identifier) {
            return personIdentifiers.includes(identifier);
        });
    });
}

    function getInitials(name) {
        return String(name || "User")
            .trim()
            .split(/\s+/)
            .slice(0, 2)
            .map(word => word.charAt(0))
            .join("")
            .toUpperCase();
    }

    function formatDate(value) {
        if (!value || value === "-") return "-";

        const date = new Date(value);

        if (Number.isNaN(date.getTime())) {
            return value;
        }

        return date.toLocaleDateString("en-IN", {
            day: "2-digit",
            month: "short",
            year: "numeric"
        });
    }

    function getPhoto(person) {
        const possiblePhoto =
            person?.photo?.data ||
            person?.photo ||
            person?.profilePhoto ||
            person?.image;

        if (
            typeof possiblePhoto === "string" &&
            possiblePhoto.startsWith("data:image/")
        ) {
            return possiblePhoto;
        }

        return "";
    }

    function renderInfo(fields) {
        return fields.map(function (field) {
            let value = getValue(
                field.source,
                field.keys,
                field.fallback || "-"
            );

            if (field.date) {
                value = formatDate(value);
            }

            return `
                <div class="profile-info-item">
                    <label>${escapeHTML(field.label)}</label>
                    <p>${escapeHTML(value)}</p>
                </div>
            `;
        }).join("");
    }

    function renderQuickCards(fields) {
        const icons = [
            "bi-person-badge",
            "bi-mortarboard",
            "bi-building"
        ];

        return fields.slice(0, 3).map(function (field, index) {
            const value = getValue(
                field.source,
                field.keys,
                field.fallback || "-"
            );

            return `
                <div class="profile-quick-card">
                    <div class="profile-quick-icon">
                        <i class="bi ${icons[index]}"></i>
                    </div>

                    <div>
                        <small>${escapeHTML(field.label)}</small>
                        <strong>${escapeHTML(value)}</strong>
                    </div>
                </div>
            `;
        }).join("");
    }

    function renderProfile(person, role, fields, subtitle) {
        const name = getValue(person, ["name", "fullName"], "User");
        const photo = getPhoto(person);
        const status = getValue(person, ["status"], "Active");
        const inactive = normalize(status) === "inactive";

        const avatar = photo
            ? `<img src="${photo}" alt="Profile Photo">`
            : escapeHTML(getInitials(name));

        container.innerHTML = `
            <div class="profile-hero">

                <div class="profile-avatar">
                    ${avatar}
                </div>

                <div class="profile-hero-content">
                    <h3>${escapeHTML(name)}</h3>

                    <p>${escapeHTML(subtitle)}</p>

                    <span class="profile-role-badge">
                        ${escapeHTML(role)}
                    </span>

                    <span class="profile-status ${inactive ? "inactive" : ""} ms-2">
                        ${escapeHTML(status)}
                    </span>
                </div>

            </div>

            <div class="profile-quick-grid">
                ${renderQuickCards(fields)}
            </div>

            <div class="profile-section">

                <div class="profile-section-title">
                    <i class="bi bi-person-vcard"></i>
                    Personal Information
                </div>

                <div class="profile-info-grid">
                    ${renderInfo(fields)}
                </div>

            </div>
        `;
    }

    function loadProfile() {
        if (!window.JKRAuth || typeof JKRAuth.getSession !== "function") {
            container.innerHTML = `
                <div class="profile-error">
                    Authentication service not found. Please check auth.js.
                </div>
            `;
            return;
        }

        const session = JKRAuth.getSession();

        if (!session) {
            container.innerHTML = `
                <div class="profile-error">
                    Please login to view your profile.
                </div>
            `;
            return;
        }

        const role = JKRAuth.roleType(session) || "admin";

        let person;
        let fields = [];
        let subtitle = "";

        // STUDENT PROFILE
        if (role === "student") {

            person = findPerson(
                getList("jkrStudents"),
                session
            );

            if (!person) {
                container.innerHTML = `
                    <div class="profile-error">
                        Student details not found. Please check your student record.
                    </div>
                `;
                return;
            }

            subtitle = getValue(
                person,
                ["course", "courseName"],
                "Student"
            );

            fields = [
                {
                    label: "Student ID",
                    source: person,
                    keys: ["studentId", "id", "username"]
                },
                {
                    label: "Full Name",
                    source: person,
                    keys: ["name", "fullName"]
                },
                {
                    label: "Course",
                    source: person,
                    keys: ["course", "courseName"]
                },
                {
                    label: "Batch",
                    source: person,
                    keys: ["batch", "batchName"]
                },
                {
                    label: "Email Address",
                    source: person,
                    keys: ["email"]
                },
                {
                    label: "Phone Number",
                    source: person,
                    keys: ["phone", "mobile"]
                },
                {
                    label: "Joining Date",
                    source: person,
                    keys: ["joiningDate", "dateOfJoining"],
                    date: true
                },
                {
                    label: "Village / Town",
                    source: person,
                    keys: ["village", "town"]
                },
                {
                    label: "City",
                    source: person,
                    keys: ["city"]
                },
                {
                    label: "Pincode",
                    source: person,
                    keys: ["pincode", "pinCode"]
                },
                {
                    label: "Status",
                    source: person,
                    keys: ["status"],
                    fallback: "Active"
                }
            ];

            renderProfile(person, "Student", fields, subtitle);
        }

        // EMPLOYEE PROFILE
        else if (role === "employee") {

            person = findPerson(
                getList("jkrEmployees"),
                session
            );

            if (!person) {
                container.innerHTML = `
                    <div class="profile-error">
                        Employee details not found. Please check your employee record.
                    </div>
                `;
                return;
            }

            subtitle = getValue(
                person,
                ["designation", "position"],
                "Employee"
            );

            fields = [
                {
                    label: "Employee ID",
                    source: person,
                    keys: ["employeeId", "id", "username"]
                },
                {
                    label: "Full Name",
                    source: person,
                    keys: ["name", "fullName"]
                },
                {
                    label: "Designation",
                    source: person,
                    keys: ["designation", "position"]
                },
                {
                    label: "Department",
                    source: person,
                    keys: ["department"]
                },
                {
                    label: "Email Address",
                    source: person,
                    keys: ["email"]
                },
                {
                    label: "Phone Number",
                    source: person,
                    keys: ["phone", "mobile"]
                },
                {
                    label: "Employment Type",
                    source: person,
                    keys: ["employmentType", "type"]
                },
                {
                    label: "Joining Date",
                    source: person,
                    keys: ["joiningDate", "dateOfJoining"],
                    date: true
                },
                {
                    label: "Village / Town",
                    source: person,
                    keys: ["village", "town"]
                },
                {
                    label: "City",
                    source: person,
                    keys: ["city"]
                },
                {
                    label: "Status",
                    source: person,
                    keys: ["status"],
                    fallback: "Active"
                }
            ];

            renderProfile(person, "Employee", fields, subtitle);
        }

        // ADMIN PROFILE
        else {

            const admins = getList("jkrAdminRows");

            person = findPerson(admins, session);

            // Default admin account may not exist in jkrAdminRows.
            if (!person) {
                person = {
                    name: session.name || "Admin",
                    adminId: session.username || "admin",
                    email: session.email || "",
                    role: session.role || "Administrator",
                    status: "Active"
                };
            }

            subtitle = getValue(
                person,
                ["role", "designation"],
                "Administrator"
            );

            fields = [
                {
                    label: "Admin ID",
                    source: person,
                    keys: ["adminId", "username"],
                    fallback: session.username || "admin"
                },
                {
                    label: "Full Name",
                    source: person,
                    keys: ["name", "fullName"],
                    fallback: session.name || "Admin"
                },
                {
                    label: "Role",
                    source: person,
                    keys: ["role", "designation"],
                    fallback: "Administrator"
                },
                {
                    label: "Department",
                    source: person,
                    keys: ["department"]
                },
                {
                    label: "Email Address",
                    source: person,
                    keys: ["email"]
                },
                {
                    label: "Phone Number",
                    source: person,
                    keys: ["phone", "mobile"]
                },
                {
                    label: "Joining Date",
                    source: person,
                    keys: ["joiningDate", "createdAt"],
                    date: true
                },
                {
                    label: "City",
                    source: person,
                    keys: ["city"]
                },
                {
                    label: "Status",
                    source: person,
                    keys: ["status"],
                    fallback: "Active"
                }
            ];

            renderProfile(person, "Administrator", fields, subtitle);
        }

        if (hint) {
            hint.textContent = "Your " + role + " account information";
        }
    }

    loadProfile();

})();
