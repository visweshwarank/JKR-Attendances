function prepareReportPrint() {
    var modal = document.querySelector("#employeeReportModal.show, #studentReportModal.show") ||
        document.querySelector("#employeeReportModal, #studentReportModal");
    if (modal) {
        var canvases = modal.querySelectorAll("canvas");
        canvases.forEach(function (canvas) {
            if (canvas.nextElementSibling && canvas.nextElementSibling.classList.contains("chart-print-img")) {
                return;
            }
            if (!canvas.width || !canvas.height) {
                return;
            }
            var img = document.createElement("img");
            img.className = "chart-print-img";
            img.alt = "Report chart";
            img.src = canvas.toDataURL("image/png");
            canvas.parentNode.insertBefore(img, canvas.nextSibling);
        });
    }

    document.body.classList.add("printing-report");

    function done() {
        document.body.classList.remove("printing-report");
        document.querySelectorAll(".chart-print-img").forEach(function (img) {
            img.remove();
        });
        window.removeEventListener("afterprint", done);
    }

    window.addEventListener("afterprint", done);
    setTimeout(function () {
        window.print();
    }, 80);
}

if (document.getElementById("empTotal") && document.getElementById("studTotal")) {
var today = new Date().toISOString().slice(0, 10);
        var employees = JSON.parse(localStorage.getItem("jkrEmployees") || "[]");
        var students = JSON.parse(localStorage.getItem("jkrStudents") || "[]");
        var rows = JSON.parse(localStorage.getItem("jkrAttendance") || "[]");
        function count(type, status) {
            return rows.filter(function (row) {
                return row.date === today && row.type === type && row.status === status;
            }).length;
        }
        document.getElementById("empTotal").textContent = employees.length;
        document.getElementById("empPresent").textContent = count("employee", "Present") + count("employee", "Late");
        document.getElementById("empAbsent").textContent = count("employee", "Absent");
        document.getElementById("studTotal").textContent = students.length;
        document.getElementById("studPresent").textContent = count("student", "Present") + count("student", "Late");
        document.getElementById("studAbsent").textContent = count("student", "Absent");
}

if (document.getElementById("employeeReportModal")) {
// SAMPLE EMPLOYEE DATA

        const employees = [
            { id: "EMP001", name: "Manoji ", status: "Present", percentage: 95 },
            { id: "EMP003", name: "Dharsini", status: "Absent", percentage: 75 }
        ];

        let currentReportType = "";

        let monthlyChart = null;
        let yearlyChart = null;


        // MONTHLY SAMPLE GRAPH DATA

        const monthlyData = {
            present: [4, 5, 4, 5, 3, 5, 4, 5, 4, 5, 4, 5],
            absent: [1, 0, 1, 0, 1, 0, 1, 0, 1, 0, 1, 0],
            leave: [0, 0, 0, 1, 1, 0, 0, 1, 0, 0, 0, 0]
        };


        // OPEN REPORT MODAL

        function openReport(type) {

            currentReportType = type;

            let title = "";

            if (type === "daily") {
                title = "Daily Employee Report";
            }
            else if (type === "monthly") {
                title = "Monthly Employee Report";
            }
            else {
                title = "Overall Employee Report";
            }

            document.getElementById("reportTitle").innerText = title;

            document.getElementById("reportDate").innerText =
                "Report generated on: " +
                new Date().toLocaleDateString("en-IN");

            generateReport();

            document.getElementById("monthlyChartSection").style.display =
                type === "monthly" ? "block" : "none";

            document.getElementById("yearlyChartSection").style.display =
                type === "overall" ? "block" : "none";

            let modalElement = document.getElementById("employeeReportModal");

            let reportModal = bootstrap.Modal.getOrCreateInstance(modalElement);

            reportModal.show();
        }


        // GENERATE EMPLOYEE REPORT

        function generateReport() {

            let total = employees.length;

            let present = employees.filter(
                e => e.status === "Present"
            ).length;

            let absent = employees.filter(
                e => e.status === "Absent"
            ).length;

            let leave = employees.filter(
                e => e.status === "Leave"
            ).length;

            let percentage = total > 0
                ? Math.round((present / total) * 100)
                : 0;

            document.getElementById("totalCount").innerText = total;

            document.getElementById("presentCount").innerText = present;

            document.getElementById("absentCount").innerText = absent;

            document.getElementById("leaveCount").innerText = leave;


            // PROGRESS BAR

            let progress = document.getElementById("attendanceProgress");

            progress.style.width = percentage + "%";

            progress.innerText = percentage + "%";


            // EMPLOYEE TABLE

            let table = "";

            employees.forEach((employee, index) => {

                let badge = "";

                if (employee.status === "Present") {
                    badge = '<span class="badge bg-success">Present</span>';
                }
                else if (employee.status === "Absent") {
                    badge = '<span class="badge bg-danger">Absent</span>';
                }
                else {
                    badge = '<span class="badge bg-warning text-dark">Leave</span>';
                }

                table += `
            <tr>
                <td>${index + 1}</td>
                <td>${employee.id}</td>
                <td>${employee.name}</td>
                <td>${badge}</td>
                <td>${employee.percentage}%</td>
            </tr>
        `;

            });

            document.getElementById("reportTable").innerHTML = table;

        }


        // DRAW GRAPHS AFTER MODAL OPENS

        document.getElementById("employeeReportModal")
            .addEventListener("shown.bs.modal", function () {

                if (currentReportType === "monthly") {
                    createMonthlyChart();
                }

                if (currentReportType === "overall") {
                    createYearlyChart();
                }

            });


        // MONTHLY BAR GRAPH

        function createMonthlyChart() {

            let ctx = document.getElementById("monthlyBarChart");

            if (monthlyChart) {
                monthlyChart.destroy();
            }

            monthlyChart = new Chart(ctx, {

                type: "bar",

                data: {

                    labels: [
                        "January", "February", "March",
                        "April", "May", "June",
                        "July", "August", "September",
                        "October", "November", "December"
                    ],

                    datasets: [

                        {
                            label: "Present",
                            data: monthlyData.present,
                            backgroundColor: "#198754"
                        },

                        {
                            label: "Absent",
                            data: monthlyData.absent,
                            backgroundColor: "#dc3545"
                        },

                        {
                            label: "Leave",
                            data: monthlyData.leave,
                            backgroundColor: "#fd7e14"
                        }

                    ]

                },

                options: {

                    responsive: true,

                    maintainAspectRatio: false,

                    plugins: {

                        legend: {
                            position: "top"
                        },

                        title: {
                            display: true,
                            text: "Month-wise Employee Attendance"
                        }

                    },

                    scales: {

                        y: {
                            beginAtZero: true,
                            ticks: {
                                precision: 0
                            },

                            title: {
                                display: true,
                                text: "Number of Employees"
                            }

                        }

                    }

                }

            });

        }


        // YEARLY PIE CHART

        function createYearlyChart() {

            let ctx = document.getElementById("yearlyPieChart");

            if (yearlyChart) {
                yearlyChart.destroy();
            }

            let present = employees.filter(
                e => e.status === "Present"
            ).length;

            let absent = employees.filter(
                e => e.status === "Absent"
            ).length;

            let leave = employees.filter(
                e => e.status === "Leave"
            ).length;

            yearlyChart = new Chart(ctx, {

                type: "pie",

                data: {

                    labels: [
                        "Present",
                        "Absent",
                        "Leave"
                    ],

                    datasets: [{

                        data: [present, absent, leave],

                        backgroundColor: [
                            "#198754",
                            "#dc3545",
                            "#fd7e14"
                        ],

                        borderWidth: 2,
                        borderColor: "#ffffff"

                    }]

                },

                options: {

                    responsive: true,

                    maintainAspectRatio: false,

                    plugins: {

                        legend: {
                            position: "bottom"
                        },

                        title: {
                            display: true,
                            text: "Yearly Employee Attendance"
                        }

                    }

                }

            });

        }


        // PRINT REPORT

        function printReport() {
            prepareReportPrint();
        }
        window.openReport = openReport;
        window.printReport = printReport;
}

if (document.getElementById("studentReportModal")) {
// SAMPLE STUDENT DATA

const students = [
    {id:"STU001", name:"Visweshwaran k", status:"Present", percentage:95},
    {id:"STU002", name:"JK", status:"Present", percentage:90},
    {id:"STU003", name:"Dharsini", status:"Absent", percentage:75}
];

let currentReportType = "";

let monthlyChart = null;
let yearlyChart = null;


// MONTHLY SAMPLE GRAPH DATA

const monthlyData = {
    present: [2, 3, 2, 3, 2, 3, 3, 2, 3, 2, 3, 3],
    absent:  [1, 0, 1, 0, 1, 0, 0, 1, 0, 1, 0, 0],
    leave:   [0, 0, 0, 1, 0, 0, 1, 0, 0, 0, 0, 0]
};


// OPEN REPORT MODAL

function openReport(type) {

    currentReportType = type;

    let title = "";

    if(type === "daily") {
        title = "Daily Student Report";
    }
    else if(type === "monthly") {
        title = "Monthly Student Report";
    }
    else {
        title = "Overall Student Report";
    }

    document.getElementById("reportTitle").innerText = title;

    document.getElementById("reportDate").innerText =
        "Report generated on: " +
        new Date().toLocaleDateString("en-IN");

    generateReport();

    // SHOW MONTHLY GRAPH

    document.getElementById("monthlyChartSection").style.display =
        type === "monthly" ? "block" : "none";

    // SHOW YEARLY GRAPH

    document.getElementById("yearlyChartSection").style.display =
        type === "overall" ? "block" : "none";

    let modalElement = document.getElementById("studentReportModal");

    let reportModal = bootstrap.Modal.getOrCreateInstance(modalElement);

    reportModal.show();
}


// GENERATE REPORT

function generateReport() {

    let total = students.length;

    let present = students.filter(
        s => s.status === "Present"
    ).length;

    let absent = students.filter(
        s => s.status === "Absent"
    ).length;

    let leave = students.filter(
        s => s.status === "Leave"
    ).length;

    let percentage = total > 0
        ? Math.round((present / total) * 100)
        : 0;

    document.getElementById("totalCount").innerText = total;

    document.getElementById("presentCount").innerText = present;

    document.getElementById("absentCount").innerText = absent;

    document.getElementById("leaveCount").innerText = leave;


    // PROGRESS BAR

    let progress = document.getElementById("attendanceProgress");

    progress.style.width = percentage + "%";

    progress.innerText = percentage + "%";


    // STUDENT TABLE

    let table = "";

    students.forEach((student, index) => {

        let badge = "";

        if(student.status === "Present") {
            badge = '<span class="badge bg-success">Present</span>';
        }
        else if(student.status === "Absent") {
            badge = '<span class="badge bg-danger">Absent</span>';
        }
        else {
            badge = '<span class="badge bg-warning text-dark">Leave</span>';
        }

        table += `
            <tr>
                <td>${index + 1}</td>
                <td>${student.id}</td>
                <td>${student.name}</td>
                <td>${badge}</td>
                <td>${student.percentage}%</td>
            </tr>
        `;

    });

    document.getElementById("reportTable").innerHTML = table;

}


// DRAW GRAPHS AFTER MODAL OPENS

document.getElementById("studentReportModal")
.addEventListener("shown.bs.modal", function() {

    if(currentReportType === "monthly") {
        createMonthlyChart();
    }

    if(currentReportType === "overall") {
        createYearlyChart();
    }

});


// MONTHLY BAR GRAPH

function createMonthlyChart() {

    let ctx = document.getElementById("monthlyBarChart");

    if(monthlyChart) {
        monthlyChart.destroy();
    }

    monthlyChart = new Chart(ctx, {

        type: "bar",

        data: {

            labels: [
                "January", "February", "March",
                "April", "May", "June",
                "July", "August", "September",
                "October", "November", "December"
            ],

            datasets: [

                {
                    label: "Present",
                    data: monthlyData.present,
                    backgroundColor: "#198754"
                },

                {
                    label: "Absent",
                    data: monthlyData.absent,
                    backgroundColor: "#dc3545"
                },

                {
                    label: "Leave",
                    data: monthlyData.leave,
                    backgroundColor: "#fd7e14"
                }

            ]

        },

        options: {

            responsive: true,

            maintainAspectRatio: false,

            plugins: {

                legend: {
                    position: "top"
                },

                title: {
                    display: true,
                    text: "Month-wise Student Attendance"
                }

            },

            scales: {

                y: {
                    beginAtZero: true,
                    ticks: {
                        precision: 0
                    },

                    title: {
                        display: true,
                        text: "Number of Students"
                    }

                }

            }

        }

    });

}


// YEARLY PIE CHART

function createYearlyChart() {

    let ctx = document.getElementById("yearlyPieChart");

    if(yearlyChart) {
        yearlyChart.destroy();
    }

    let present = students.filter(
        s => s.status === "Present"
    ).length;

    let absent = students.filter(
        s => s.status === "Absent"
    ).length;

    let leave = students.filter(
        s => s.status === "Leave"
    ).length;

    yearlyChart = new Chart(ctx, {

        type: "pie",

        data: {

            labels: [
                "Present",
                "Absent",
                "Leave"
            ],

            datasets: [{

                data: [present, absent, leave],

                backgroundColor: [
                    "#198754",
                    "#dc3545",
                    "#fd7e14"
                ],

                borderWidth: 2,
                borderColor: "#ffffff"

            }]

        },

        options: {

            responsive: true,

            maintainAspectRatio: false,

            plugins: {

                legend: {
                    position: "bottom"
                },

                title: {
                    display: true,
                    text: "Yearly Student Attendance"
                }

            }

        }

    });

}


// PRINT REPORT

function printReport() {
    prepareReportPrint();
}
window.openReport = openReport;
window.printReport = printReport;
}
