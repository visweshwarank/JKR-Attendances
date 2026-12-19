if (document.getElementById("departmentCards")) {
var employees = JSON.parse(localStorage.getItem("jkrEmployees") || "[]");
        var today = new Date().toISOString().slice(0, 10);
        var attendance = JSON.parse(localStorage.getItem("jkrAttendance") || "[]");
        var present = attendance.filter(function (row) {
            return row.date === today && row.type === "employee" && (row.status === "Present" || row.status === "Late");
        }).length;
        document.getElementById("totalCount").textContent = employees.length;
        document.getElementById("activeCount").textContent = employees.filter(function (item) { return item.status !== "Inactive"; }).length;
        document.getElementById("inactiveCount").textContent = employees.filter(function (item) { return item.status === "Inactive"; }).length;
        document.getElementById("presentCount").textContent = present;

        var departments = ["IT", "HR", "Finance", "Marketing", "Administration", "Training", "Sales", "Operations"];
        var colors = ["primary", "success", "warning", "info", "secondary", "danger", "dark", "primary"];
        var total = employees.length || 1;
        document.getElementById("departmentCards").innerHTML = departments.map(function (dept, index) {
            var count = employees.filter(function (item) { return item.department === dept; }).length;
            var pct = Math.round((count / total) * 100);
            return '<div class="col-md-3 col-sm-6"><div class="card shadow-sm border-0"><div class="card-body"><h6>' +
                dept + '</h6><h3 class="text-' + colors[index] + '">' + count +
                '</h3><div class="progress"><div class="progress-bar bg-' + colors[index] + '" style="width:' + pct +
                '%">' + pct + "%</div></div></div></div></div>";
        }).join("");
}

if (document.getElementById("employeeTable")) {
let employees = JSON.parse(localStorage.getItem("jkrEmployees")) || [];

const formModal = new bootstrap.Modal(document.getElementById("formModal"));
const viewModal = new bootstrap.Modal(document.getElementById("viewModal"));

const $ = id => document.getElementById(id);

function safe(value){
return String(value ?? "").replace(/[&<>"']/g, char => ({
"&":"&amp;","<":"&lt;",">":"&gt;",'"':"&quot;","'":"&#039;"
})[char]);
}

function saveData(){
localStorage.setItem("jkrEmployees",JSON.stringify(employees));
}

// FILE TO BASE64
function readFile(file){
return new Promise((resolve,reject)=>{
if(!file){resolve(null);return;}
if(file.size > 1024*1024){
reject(new Error("File size must be below 1 MB."));
return;
}
const reader = new FileReader();
reader.onload = () => resolve({
name:file.name,
data:reader.result
});
reader.onerror = () => reject(new Error("Unable to read file."));
reader.readAsDataURL(file);
});
}

const addressFields = window.JKRLocation ? JKRLocation.bindAddressFields({
country: "recordCountry",
state: "recordState",
city: "recordCity",
village: "recordVillage",
pincode: "recordPincode"
}) : null;

// OPEN FORM
function openForm(){
$("detailsForm").reset();
$("editIndex").value=-1;
$("formTitle").textContent="Add New Employee";
$("saveButton").textContent="Register Employee";
$("photoPreview").innerHTML="";
$("resumePreview").innerHTML="";
if (addressFields) {
addressFields.reset();
}
formModal.show();
}

// SAVE / UPDATE
$("detailsForm").addEventListener("submit",async function(event){
event.preventDefault();

const index=Number($("editIndex").value);
const old=index>=0 ? employees[index] : {};

try{
const photoFile=$("recordPhoto").files[0];
const resumeFile=$("recordResume").files[0];

const photo=photoFile ? await readFile(photoFile) : (old.photo || null);
const resume=resumeFile ? await readFile(resumeFile) : (old.resume || null);

const data={
name:$("recordName").value.trim(),
dob:$("recordDob").value,
gender:$("recordGender").value,
phone:$("recordPhone").value.trim(),
email:$("recordEmail").value.trim(),
emergencyContact:$("emergencyContact").value.trim(),

photo:photo,
resume:resume,

country:$("recordCountry").value,
state:$("recordState").value,
city:$("recordCity").value,
village:$("recordVillage").value,
town:$("recordVillage").value,
street:$("recordStreet").value.trim(),
pincode:$("recordPincode").value,

department:$("recordDepartment").value,
designation:$("recordDesignation").value.trim(),
employmentType:$("recordEmploymentType").value,
salary:$("recordSalary").value,
joiningDate:$("recordJoiningDate").value,
status:$("recordStatus").value
};

if(index===-1){
employees.push(data);
alert("Employee Registered Successfully!");
}else{
employees[index]=data;
alert("Employee Details Updated Successfully!");
}

saveData();
renderEmployees();
formModal.hide();

}catch(error){
alert(error.message || "Something went wrong!");
}
});

// RENDER TABLE
function renderEmployees(){
const table=$("employeeTable");

if(employees.length===0){
table.innerHTML=`
<tr><td colspan="9" class="text-center text-muted p-4">
No Employee Records Found
</td></tr>`;
return;
}

table.innerHTML=employees.map((item,index)=>{
const photo=item.photo?.data || "https://placehold.co/100x100?text=Profile";

return `
<tr>
<td><img src="${photo}" class="profile-img" alt="Profile"></td>
<td>${safe(item.name)}</td>
<td>${safe(item.phone)}</td>
<td>${safe(item.email || "-")}</td>
<td>${safe(item.department || "-")}</td>
<td>${safe(item.designation || "-")}</td>
<td><span class="badge ${item.status==="Active"?"bg-success":"bg-secondary"}">${safe(item.status)}</span></td>
<td>${item.resume ? `<a href="${item.resume.data}" download="${safe(item.resume.name)}" class="btn btn-sm btn-outline-primary">Download</a>` : "-"}</td>
<td class="text-nowrap">
<button class="btn btn-sm btn-info text-white mb-1" onclick="viewEmployee(${index})">View</button>
<button class="btn btn-sm btn-warning mb-1" onclick="editEmployee(${index})">Edit</button>
<button class="btn btn-sm btn-danger mb-1" onclick="deleteEmployee(${index})">Delete</button>
</td>
</tr>`;
}).join("");
}

// EDIT EMPLOYEE
async function editEmployee(index){
const item=employees[index];
if(!item) return;

$("detailsForm").reset();
$("editIndex").value=index;
$("formTitle").textContent="Edit Employee Details";
$("saveButton").textContent="Update Employee";

$("recordName").value=item.name || "";
$("recordDob").value=item.dob || "";
$("recordGender").value=item.gender || "";
$("recordPhone").value=item.phone || "";
$("recordEmail").value=item.email || "";
$("emergencyContact").value=item.emergencyContact || "";

$("recordStreet").value=item.street || "";

$("recordDepartment").value=item.department || "";
$("recordDesignation").value=item.designation || "";
$("recordEmploymentType").value=item.employmentType || "";
$("recordSalary").value=item.salary || "";
$("recordJoiningDate").value=item.joiningDate || "";
$("recordStatus").value=item.status || "Active";

$("photoPreview").innerHTML=item.photo ?
`<img src="${item.photo.data}" width="70" class="rounded"> <small>${safe(item.photo.name)}</small>` : "";

$("resumePreview").innerHTML=item.resume ?
`<small>Current file: ${safe(item.resume.name)}</small>` : "";

formModal.show();

if (addressFields) {
addressFields.set({
country: item.country,
state: item.state,
city: item.city,
village: item.village || item.town,
pincode: item.pincode
});
}
}

// VIEW EMPLOYEE
function viewEmployee(index){
const item=employees[index];
if(!item) return;

const photo=item.photo?.data || "https://placehold.co/100x100?text=Profile";

$("viewDetails").innerHTML=`
<div class="text-center mb-3">
<img src="${photo}" class="rounded-circle mb-2" style="width:110px;height:110px;object-fit:cover">
<h5>${safe(item.name)}</h5>
<p class="text-muted">${safe(item.designation || "Employee")}</p>
</div>
<hr>
<h6 class="text-primary">Personal Information</h6>
<p><b>Date of Birth:</b> ${safe(item.dob || "-")}</p>
<p><b>Gender:</b> ${safe(item.gender || "-")}</p>
<p><b>Phone:</b> ${safe(item.phone || "-")}</p>
<p><b>Email:</b> ${safe(item.email || "-")}</p>
<p><b>Emergency Contact:</b> ${safe(item.emergencyContact || "-")}</p>

<hr>
<h6 class="text-primary">Address Information</h6>
<p><b>Country:</b> ${safe(item.country || "-")}</p>
<p><b>State:</b> ${safe(item.state || "-")}</p>
<p><b>City:</b> ${safe(item.city || "-")}</p>
<p><b>Village / Town:</b> ${safe(item.village || item.town || "-")}</p>
<p><b>Street Address:</b> ${safe(item.street || "-")}</p>
<p><b>Pincode:</b> ${safe(item.pincode || "-")}</p>

<hr>
<h6 class="text-primary">Employment Information</h6>
<p><b>Department:</b> ${safe(item.department || "-")}</p>
<p><b>Designation:</b> ${safe(item.designation || "-")}</p>
<p><b>Employment Type:</b> ${safe(item.employmentType || "-")}</p>
<p><b>Monthly Salary:</b> ${safe(item.salary || "-")}</p>
<p><b>Joining Date:</b> ${safe(item.joiningDate || "-")}</p>
<p><b>Status:</b> ${safe(item.status || "Active")}</p>
<p><b>Resume:</b> ${item.resume ? `<a href="${item.resume.data}" download="${safe(item.resume.name)}">Download ${safe(item.resume.name)}</a>` : "-"}</p>
`;

viewModal.show();
}

// DELETE EMPLOYEE
function deleteEmployee(index){
if(!confirm("Are you sure you want to delete this employee?")) return;

employees.splice(index,1);
saveData();
renderEmployees();
alert("Employee Deleted Successfully!");
}

// INITIAL LOAD
renderEmployees();
window.openForm = openForm;
window.viewEmployee = viewEmployee;
window.editEmployee = editEmployee;
window.deleteEmployee = deleteEmployee;
}
