if (document.getElementById("batchCards")) {
var students = JSON.parse(localStorage.getItem("jkrStudents") || "[]");
        var today = new Date().toISOString().slice(0, 10);
        var attendance = JSON.parse(localStorage.getItem("jkrAttendance") || "[]");
        document.getElementById("totalCount").textContent = students.length;
        document.getElementById("activeCount").textContent = students.filter(function (item) { return item.status !== "Inactive"; }).length;
        document.getElementById("inactiveCount").textContent = students.filter(function (item) { return item.status === "Inactive"; }).length;
        document.getElementById("presentCount").textContent = attendance.filter(function (row) {
            return row.date === today && row.type === "student" && (row.status === "Present" || row.status === "Late");
        }).length;

        var batches = {};
        students.forEach(function (item) {
            var key = item.batch || item.recordBatch || "Unassigned";
            batches[key] = (batches[key] || 0) + 1;
        });
        var names = Object.keys(batches);
        var total = students.length || 1;
        document.getElementById("batchCards").innerHTML = names.length ? names.map(function (name) {
            var count = batches[name];
            var pct = Math.round((count / total) * 100);
            return '<div class="col-md-3"><div class="card shadow-sm border-0"><div class="card-body"><h6>' +
                name + '</h6><h3 class="text-primary">' + count +
                '</h3><div class="progress"><div class="progress-bar bg-primary" style="width:' + pct + '%">' +
                pct + "%</div></div></div></div></div>";
        }).join("") : '<div class="col-12"><p class="text-muted">No students added yet.</p></div>';
}

if (document.getElementById("studentTable") && document.getElementById("formModal")) {
// =====================================
        // STUDENT DATA
        // =====================================

        let students = JSON.parse(localStorage.getItem("jkrStudents")) || [];

        const form = document.getElementById("detailsForm");

        const formModal = new bootstrap.Modal(
            document.getElementById("formModal")
        );

        const viewModal = new bootstrap.Modal(
            document.getElementById("viewModal")
        );


        // =====================================
        // SAFE TEXT
        // =====================================

        function safe(value) {

            return String(value ?? "").replace(/[&<>"']/g, char => ({
                "&": "&amp;",
                "<": "&lt;",
                ">": "&gt;",
                '"': "&quot;",
                "'": "&#039;"
            })[char]);

        }


        // =====================================
        // LOCATION DROPDOWNS
        // =====================================

        const countrySelect = document.getElementById("recordCountry");
        const stateSelect = document.getElementById("recordState");
        const citySelect = document.getElementById("recordCity");
        const townSelect = document.getElementById("recordTown");

        const API = "https://countriesnow.space/api/v0.1";


        // Reset dropdown

        function resetDropdown(select, label) {

            select.innerHTML = `<option value="">Select ${label}</option>`;
            select.disabled = true;

        }


        // Load Countries

        async function loadCountries() {

            countrySelect.innerHTML =
                '<option value="">Loading Countries...</option>';

            try {

                const response = await fetch(API + "/countries");
                const result = await response.json();

                if (result.error) throw new Error("Country API error");

                countrySelect.innerHTML =
                    '<option value="">Select Country</option>';

                result.data.forEach(country => {

                    countrySelect.add(
                        new Option(country.country, country.country)
                    );

                });

            } catch (error) {

                countrySelect.innerHTML =
                    '<option value="">Unable to load countries</option>';

                alert("Unable to load countries. Check internet connection.");

            }

        }


        // Load States

        async function loadStates(country) {

            resetDropdown(stateSelect, "State");
            resetDropdown(citySelect, "City");
            resetDropdown(townSelect, "Town / Area");

            if (!country) return;

            stateSelect.innerHTML =
                '<option value="">Loading States...</option>';

            stateSelect.disabled = true;

            try {

                const response = await fetch(API + "/countries/states", {

                    method: "POST",

                    headers: {
                        "Content-Type": "application/json"
                    },

                    body: JSON.stringify({
                        country: country
                    })

                });

                const result = await response.json();

                if (result.error) throw new Error("State API error");

                resetDropdown(stateSelect, "State");

                result.data.states.forEach(state => {

                    stateSelect.add(
                        new Option(state.name, state.name)
                    );

                });

                stateSelect.disabled = false;

            } catch (error) {

                resetDropdown(stateSelect, "Unable to load states");

                alert("Unable to load states.");

            }

        }


        // Load Cities

        async function loadCities(country, state) {

            resetDropdown(citySelect, "City");
            resetDropdown(townSelect, "Town / Area");

            if (!country || !state) return;

            citySelect.innerHTML =
                '<option value="">Loading Cities...</option>';

            citySelect.disabled = true;

            try {

                const response = await fetch(API + "/countries/state/cities", {

                    method: "POST",

                    headers: {
                        "Content-Type": "application/json"
                    },

                    body: JSON.stringify({
                        country: country,
                        state: state
                    })

                });

                const result = await response.json();

                if (result.error) throw new Error("City API error");

                resetDropdown(citySelect, "City");

                result.data.forEach(city => {

                    citySelect.add(
                        new Option(city, city)
                    );

                });

                citySelect.disabled = false;

            } catch (error) {

                resetDropdown(citySelect, "Unable to load cities");

                alert("Unable to load cities.");

            }

        }


        // Country Change

        countrySelect.addEventListener("change", async function () {

            await loadStates(this.value);

        });


        // State Change

        stateSelect.addEventListener("change", async function () {

            await loadCities(countrySelect.value, this.value);

        });


        // =====================================
        // TOWN / AREA DATA
        // =====================================

        // These are sample town/area lists.
        // Add more towns for other cities here.

        const townData = {

            "Theni": [
                "Theni Town",
                "Periyakulam",
                "Bodinayakanur",
                "Uthamapalayam",
                "Cumbum",
                "Andipatti",
                "Chinnamanur"
            ],

            "Chennai": [
                "T Nagar",
                "Velachery",
                "Anna Nagar",
                "Tambaram",
                "Adyar",
                "Porur",
                "Guindy"
            ],

            "Coimbatore": [
                "Gandhipuram",
                "Peelamedu",
                "RS Puram",
                "Saibaba Colony",
                "Singanallur",
                "Vadavalli"
            ],

            "Madurai": [
                "Anna Nagar",
                "KK Nagar",
                "Tallakulam",
                "Goripalayam",
                "Thirunagar"
            ],

            "Salem": [
                "Hasthampatti",
                "Fairlands",
                "Ammapet",
                "Suramangalam"
            ],

            "Trichy": [
                "Srirangam",
                "Thillai Nagar",
                "Woraiyur",
                "Cantonment"
            ]

        };


        // Load Towns

        function loadTowns(city) {

            resetDropdown(townSelect, "Town / Area");

            if (!city) return;

            const towns = townData[city] || [];

            if (towns.length === 0) {

                townSelect.add(
                    new Option("Other / Not Listed", "Other / Not Listed")
                );

                townSelect.disabled = false;

                return;

            }

            towns.forEach(town => {

                townSelect.add(
                    new Option(town, town)
                );

            });

            townSelect.add(
                new Option("Other / Not Listed", "Other / Not Listed")
            );

            townSelect.disabled = false;

        }


        // City Change

        citySelect.addEventListener("change", function () {

            loadTowns(this.value);

        });


        // =====================================
        // FILE READER
        // =====================================

        function readFile(file) {

            return new Promise((resolve, reject) => {

                if (!file) {
                    resolve("");
                    return;
                }

                const reader = new FileReader();

                reader.onload = () => resolve(reader.result);

                reader.onerror = () => reject(
                    new Error("File reading failed")
                );

                reader.readAsDataURL(file);

            });

        }


        // =====================================
        // PROFILE IMAGE PREVIEW
        // =====================================

        document.getElementById("recordPhoto").addEventListener("change", function () {

            const file = this.files[0];

            const preview = document.getElementById("photoPreview");

            if (!file) return;

            if (!file.type.startsWith("image/")) {

                alert("Please select an image file!");

                this.value = "";

                return;

            }

            if (file.size > 2 * 1024 * 1024) {

                alert("Profile picture must be below 2 MB!");

                this.value = "";

                return;

            }

            preview.src = URL.createObjectURL(file);

            preview.style.display = "block";

        });


        // =====================================
        // RESUME VALIDATION
        // =====================================

        document.getElementById("recordResume").addEventListener("change", function () {

            const file = this.files[0];

            if (!file) return;

            const allowed = /\.(pdf|doc|docx)$/i;

            if (!allowed.test(file.name)) {

                alert("Upload PDF, DOC or DOCX only!");

                this.value = "";

                return;

            }

            if (file.size > 2 * 1024 * 1024) {

                alert("Resume must be below 2 MB!");

                this.value = "";

                return;

            }

            document.getElementById("resumePreview").textContent =
                "Selected Resume: " + file.name;

        });


        // =====================================
        // CLEAR FORM
        // =====================================

        function clearForm() {

            form.reset();

            document.getElementById("editIndex").value = -1;

            document.getElementById("photoPreview").style.display = "none";

            document.getElementById("resumePreview").innerHTML = "";

            resetDropdown(stateSelect, "State");
            resetDropdown(citySelect, "City");
            resetDropdown(townSelect, "Town / Area");

        }


        // Reset button

        form.addEventListener("reset", function () {

            setTimeout(() => {

                document.getElementById("photoPreview").style.display = "none";

                document.getElementById("resumePreview").innerHTML = "";

                resetDropdown(stateSelect, "State");
                resetDropdown(citySelect, "City");
                resetDropdown(townSelect, "Town / Area");

            }, 0);

        });


        // =====================================
        // OPEN ADD STUDENT FORM
        // =====================================

        function openForm() {

            clearForm();

            document.getElementById("formTitle").textContent =
                "Add New Student";

            document.getElementById("saveButton").textContent =
                "Register Student";

            formModal.show();

        }


        // =====================================
        // SAVE / UPDATE STUDENT
        // =====================================

        form.addEventListener("submit", async function (event) {

            event.preventDefault();

            const index = Number(
                document.getElementById("editIndex").value
            );

            const old = index >= 0 ? students[index] : {};

            const photoFile =
                document.getElementById("recordPhoto").files[0];

            const resumeFile =
                document.getElementById("recordResume").files[0];

            try {

                const photo = photoFile
                    ? await readFile(photoFile)
                    : (old.photo || "");

                const resume = resumeFile
                    ? await readFile(resumeFile)
                    : (old.resume || "");

                const resumeName = resumeFile
                    ? resumeFile.name
                    : (old.resumeName || "");

                const data = {

                    name: document.getElementById("recordName").value.trim(),

                    dob: document.getElementById("recordDob").value,

                    gender: document.getElementById("recordGender").value,

                    phone: document.getElementById("recordPhone").value.trim(),

                    email: document.getElementById("recordEmail").value.trim(),

                    father: document.getElementById("fathername").value.trim(),

                    fatherPhone: document.getElementById("fatherPhone").value.trim(),

                    mother: document.getElementById("mothername").value.trim(),

                    motherPhone: document.getElementById("motherPhone").value.trim(),

                    photo: photo,

                    country: document.getElementById("recordCountry").value,

                    state: document.getElementById("recordState").value,

                    city: document.getElementById("recordCity").value,

                    town: document.getElementById("recordTown").value,

                    address: document.getElementById("recordAddress").value.trim(),

                    pincode: document.getElementById("recordPincode").value.trim(),

                    course: document.getElementById("recordCourse").value,

                    batch: document.getElementById("recordBatch").value,

                    joiningDate: document.getElementById("recordJoiningDate").value,

                    status: document.getElementById("recordStatus").value,

                    resume: resume,

                    resumeName: resumeName

                };


                const updatedStudents = [...students];

                if (index === -1) {

                    updatedStudents.push(data);

                } else {

                    updatedStudents[index] = data;

                }


                // SAVE DATA

                localStorage.setItem(
                    "jkrStudents",
                    JSON.stringify(updatedStudents)
                );

                students = updatedStudents;

                renderStudents();

                formModal.hide();

                alert(index === -1
                    ? "Student Registered Successfully!"
                    : "Student Updated Successfully!"
                );

            } catch (error) {

                alert(
                    "Unable to save data. Browser storage may be full. Try smaller files."
                );

            }

        });


        // =====================================
        // SAVE DATA
        // =====================================

        function saveData() {

            localStorage.setItem(
                "jkrStudents",
                JSON.stringify(students)
            );

        }


        // =====================================
        // RENDER STUDENT TABLE
        // =====================================

        function renderStudents() {

            const table = document.getElementById("studentTable");

            if (students.length === 0) {

                table.innerHTML = `
            <tr>
                <td colspan="9" class="text-center text-muted p-4">
                    No Student Records Found
                </td>
            </tr>
        `;

                return;

            }

            table.innerHTML = students.map((item, index) => {

                const photo = item.photo ||
                    "https://placehold.co/100x100?text=Profile";

                const resume = item.resume
                    ? `<a href="${safe(item.resume)}"
                  download="${safe(item.resumeName || "Resume")}"
                  class="btn btn-sm btn-outline-primary">
                  Download
               </a>`
                    : "Not Added";

                return `

            <tr>

                <td>
                    <img src="${safe(photo)}"
                         class="profile-img"
                         alt="Profile"
                         onerror="this.src='https://placehold.co/100x100?text=Profile'">
                </td>

                <td>${safe(item.name)}</td>

                <td>${safe(item.phone)}</td>

                <td>${safe(item.email || "-")}</td>

                <td>${safe(item.course || "-")}</td>

                <td>${safe(item.batch || "-")}</td>

                <td>
                    <span class="badge ${item.status === "Active"
                        ? "bg-success"
                        : "bg-secondary"
                    }">
                        ${safe(item.status || "Active")}
                    </span>
                </td>

                <td>${resume}</td>

                <td class="text-nowrap">

                    <button class="btn btn-sm btn-info text-white mb-1"
                            onclick="viewStudent(${index})">
                        View
                    </button>

                    <button class="btn btn-sm btn-warning mb-1"
                            onclick="editStudent(${index})">
                        Edit
                    </button>

                    <button class="btn btn-sm btn-danger mb-1"
                            onclick="deleteStudent(${index})">
                        Delete
                    </button>

                </td>

            </tr>

        `;

            }).join("");

        }


        // =====================================
        // EDIT STUDENT
        // =====================================

        async function editStudent(index) {

            const item = students[index];

            if (!item) return;

            clearForm();

            document.getElementById("editIndex").value = index;

            document.getElementById("formTitle").textContent =
                "Edit Student Details";

            document.getElementById("saveButton").textContent =
                "Update Student";


            // PERSONAL DETAILS

            const fields = {

                recordName: item.name,
                recordDob: item.dob,
                recordGender: item.gender,
                recordPhone: item.phone,
                recordEmail: item.email,

                fathername: item.father,
                fatherPhone: item.fatherPhone,

                mothername: item.mother,
                motherPhone: item.motherPhone,

                recordAddress: item.address,
                recordPincode: item.pincode,

                recordCourse: item.course,
                recordBatch: item.batch,

                recordJoiningDate: item.joiningDate,
                recordStatus: item.status

            };

            Object.entries(fields).forEach(([id, value]) => {

                document.getElementById(id).value = value || "";

            });


            // LOAD COUNTRY, STATE, CITY AND TOWN

            countrySelect.value = item.country || "";

            if (item.country) {

                await loadStates(item.country);

                stateSelect.value = item.state || "";

            }

            if (item.country && item.state) {

                await loadCities(item.country, item.state);

                citySelect.value = item.city || "";

            }

            if (item.city) {

                loadTowns(item.city);

                townSelect.value = item.town || "";

            }


            // EXISTING PROFILE

            const preview = document.getElementById("photoPreview");

            if (item.photo) {

                preview.src = item.photo;

                preview.style.display = "block";

            }


            // EXISTING RESUME

            document.getElementById("resumePreview").textContent =
                item.resumeName
                    ? "Current Resume: " + item.resumeName
                    : "No Resume Uploaded";


            formModal.show();

        }


        // =====================================
        // VIEW STUDENT
        // =====================================

        function viewStudent(index) {

            const item = students[index];

            if (!item) return;

            const photo = item.photo ||
                "https://placehold.co/100x100?text=Profile";

            const resume = item.resume
                ? `<a href="${safe(item.resume)}"
              download="${safe(item.resumeName || "Resume")}"
              class="btn btn-sm btn-primary">
              Download Resume
           </a>`
                : "Not Added";


            document.getElementById("viewDetails").innerHTML = `

        <div class="text-center mb-3">

            <img src="${safe(photo)}"
                 class="rounded-circle mb-2"
                 style="width:110px;height:110px;object-fit:cover"
                 alt="Profile">

            <h5>${safe(item.name)}</h5>

        </div>

        <hr>

        <h6 class="form-heading">Personal Information</h6>

        <p><b>Date of Birth:</b> ${safe(item.dob || "-")}</p>

        <p><b>Gender:</b> ${safe(item.gender || "-")}</p>

        <p><b>Phone:</b> ${safe(item.phone || "-")}</p>

        <p><b>Email:</b> ${safe(item.email || "-")}</p>

        <p><b>Father Name:</b> ${safe(item.father || "-")}</p>

        <p><b>Father Phone:</b> ${safe(item.fatherPhone || "-")}</p>

        <p><b>Mother Name:</b> ${safe(item.mother || "-")}</p>

        <p><b>Mother Phone:</b> ${safe(item.motherPhone || "-")}</p>

        <hr>

        <h6 class="form-heading">Address Information</h6>

        <p><b>Country:</b> ${safe(item.country || "-")}</p>

        <p><b>State:</b> ${safe(item.state || "-")}</p>

        <p><b>City:</b> ${safe(item.city || "-")}</p>

        <p><b>Town:</b> ${safe(item.town || "-")}</p>

        <p><b>Street Address:</b> ${safe(item.address || "-")}</p>

        <p><b>Pincode:</b> ${safe(item.pincode || "-")}</p>

        <hr>

        <h6 class="form-heading">Course Information</h6>

        <p><b>Course:</b> ${safe(item.course || "-")}</p>

        <p><b>Batch:</b> ${safe(item.batch || "-")}</p>

        <p><b>Joining Date:</b> ${safe(item.joiningDate || "-")}</p>

        <p><b>Status:</b> ${safe(item.status || "-")}</p>

        <hr>

        <h6 class="form-heading">Resume Information</h6>

        <p><b>Resume File:</b> ${safe(item.resumeName || "Not Added")}</p>

        ${resume}

    `;

            viewModal.show();

        }


        // =====================================
        // DELETE STUDENT
        // =====================================

        function deleteStudent(index) {

            if (!confirm("Are you sure you want to delete this student?")) {
                return;
            }

            students.splice(index, 1);

            saveData();

            renderStudents();

            alert("Student Deleted Successfully!");

        }


        // =====================================
        // INITIAL LOAD
        // =====================================

        renderStudents();

        loadCountries();
        window.openForm = openForm;
        window.viewStudent = viewStudent;
        window.editStudent = editStudent;
        window.deleteStudent = deleteStudent;
}
