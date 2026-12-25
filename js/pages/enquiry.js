
(function () {
    "use strict";

    const form = document.getElementById("enquiryForm");
    const message = document.getElementById("enquiryMessage");
    const dateInput = document.getElementById("enquiryDate");

    if (!form) return;

    // Today's date
    dateInput.value = new Date().toISOString().split("T")[0];

    function getSelected(name) {
        return Array.from(
            form.querySelectorAll(`input[name="${name}"]:checked`)
        ).map(input => input.value);
    }

    function getEnquiries() {
        try {
            const data = JSON.parse(
                localStorage.getItem("jkrEnquiryRows") || "[]"
            );
            return Array.isArray(data) ? data : [];
        } catch (error) {
            return [];
        }
    }

    form.addEventListener("submit", function (event) {
        event.preventDefault();

        const enquiryFor = getSelected("enquiryFor");

        if (enquiryFor.length === 0) {
            message.innerHTML = `
                <div class="alert alert-warning">
                    Please select at least one Enquiry For option.
                </div>
            `;
            return;
        }

        const enquiry = {
            id: "ENQ-" + Date.now(),

            clientName: document.getElementById("clientName").value.trim(),
            date: dateInput.value,
            mobile: document.getElementById("mobile").value.trim(),
            email: document.getElementById("email").value.trim(),
            place: document.getElementById("place").value.trim(),
            collegeCompany: document.getElementById("collegeCompany").value.trim(),

            enquiryFor: enquiryFor,

            interestedCourse: document.getElementById("interestedCourse").value.trim(),
            requirement: document.getElementById("requirement").value.trim(),

            source: getSelected("source"),

            handledBy: document.getElementById("handledBy").value.trim(),
            followUpDate: document.getElementById("followUpDate").value,

            status: form.querySelector('input[name="status"]:checked')?.value || "New",

            remarks: document.getElementById("remarks").value.trim(),

            createdAt: new Date().toISOString()
        };

        const enquiries = getEnquiries();

        enquiries.push(enquiry);

        try {
            localStorage.setItem(
                "jkrEnquiryRows",
                JSON.stringify(enquiries)
            );

            message.innerHTML = `
                <div class="alert alert-success">
                    <i class="bi bi-check-circle-fill"></i>
                    Enquiry submitted successfully!
                    <strong>${enquiry.id}</strong>
                </div>
            `;

            form.reset();

            dateInput.value = new Date().toISOString().split("T")[0];

        } catch (error) {
            message.innerHTML = `
                <div class="alert alert-danger">
                    Unable to save enquiry. Please try again.
                </div>
            `;
        }
    });

})();
