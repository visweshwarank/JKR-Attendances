/* ================= LOCATION ================= */

const countrySelect = document.getElementById("country");
const stateSelect = document.getElementById("state");
const citySelect = document.getElementById("city");

const API = "https://countriesnow.space/api/v0.1/countries";

let locations = getData("jkrLocationRows");

async function loadCountries() {

    try {

        countrySelect.innerHTML =
            '<option value="">Loading Countries...</option>';

        const response = await fetch(API);

        if (!response.ok) throw new Error("Country API error");

        const result = await response.json();

        countrySelect.innerHTML =
            '<option value="">Select Country</option>';

        result.data.forEach(item => {
            countrySelect.add(new Option(item.country, item.country));
        });

    } catch (error) {

        countrySelect.innerHTML =
            '<option value="">Unable to load countries</option>';

        console.error(error);

        alert("Country loading failed. Check your internet connection.");
    }
}

countrySelect.addEventListener("change", async function() {

    stateSelect.innerHTML =
        '<option value="">Loading States...</option>';

    citySelect.innerHTML =
        '<option value="">Select City</option>';

    stateSelect.disabled = true;
    citySelect.disabled = true;

    if (!this.value) {

        stateSelect.innerHTML =
            '<option value="">Select State</option>';

        return;
    }

    try {

        const response = await fetch(API + "/states", {
            method: "POST",
            headers: {"Content-Type": "application/json"},
            body: JSON.stringify({country: this.value})
        });

        if (!response.ok) throw new Error("State API error");

        const result = await response.json();

        stateSelect.innerHTML =
            '<option value="">Select State</option>';

        result.data.states.forEach(item => {
            stateSelect.add(new Option(item.name, item.name));
        });

        stateSelect.disabled = false;

    } catch (error) {

        stateSelect.innerHTML =
            '<option value="">Unable to load states</option>';

        console.error(error);
    }
});

stateSelect.addEventListener("change", async function() {

    citySelect.innerHTML =
        '<option value="">Loading Cities...</option>';

    citySelect.disabled = true;

    if (!this.value) {

        citySelect.innerHTML =
            '<option value="">Select City</option>';

        return;
    }

    try {

        const response = await fetch(API + "/state/cities", {
            method: "POST",
            headers: {"Content-Type": "application/json"},
            body: JSON.stringify({
                country: countrySelect.value,
                state: this.value
            })
        });

        if (!response.ok) throw new Error("City API error");

        const result = await response.json();

        citySelect.innerHTML =
            '<option value="">Select City</option>';

        result.data.forEach(item => {
            citySelect.add(new Option(item, item));
        });

        citySelect.disabled = false;

    } catch (error) {

        citySelect.innerHTML =
            '<option value="">Unable to load cities</option>';

        console.error(error);
    }
});

function renderLocations() {

    const table = document.getElementById("locationTable");

    if (!locations.length) {

        table.innerHTML =
            '<tr><td colspan="6" class="text-center">No Location Records Found</td></tr>';

        return;
    }

    table.innerHTML = locations.map((item, index) => `
        <tr>
            <td>${index + 1}</td>
            <td>${escapeHTML(item.country)}</td>
            <td>${escapeHTML(item.state)}</td>
            <td>${escapeHTML(item.city)}</td>
            <td>${escapeHTML(item.pincode)}</td>
            <td>
                <button class="btn btn-sm btn-primary"
                onclick="editLocation('${item.id}')">Edit</button>

                <button class="btn btn-sm btn-danger"
                onclick="deleteLocation('${item.id}')">Delete</button>
            </td>
        </tr>
    `).join("");
}

document.getElementById("locationForm").addEventListener("submit", function(e) {

    e.preventDefault();

    const id = document.getElementById("locationEditId").value;

    const item = {
        id: id || String(Date.now()),
        country: countrySelect.value,
        state: stateSelect.value,
        city: citySelect.value,
        pincode: document.getElementById("pincode").value.trim()
    };

    if (!item.country || !item.state || !item.city) {

        alert("Please select Country, State and City.");

        return;
    }

    if (id) {
        locations = locations.map(x => x.id === id ? item : x);
    } else {
        locations.push(item);
    }

    saveData("jkrLocationRows", locations);

    renderLocations();

    resetLocation();

    alert("Location saved successfully!");
});

async function editLocation(id) {

    const item = locations.find(x => x.id === id);

    if (!item) return;

    document.getElementById("locationEditId").value = item.id;

    document.getElementById("pincode").value = item.pincode;

    countrySelect.value = item.country;

    stateSelect.innerHTML =
        '<option value="">Loading States...</option>';

    citySelect.innerHTML =
        '<option value="">Loading Cities...</option>';

    stateSelect.disabled = true;
    citySelect.disabled = true;

    try {

        const response = await fetch(API + "/states", {
            method: "POST",
            headers: {"Content-Type": "application/json"},
            body: JSON.stringify({country: item.country})
        });

        if (!response.ok) throw new Error();

        const result = await response.json();

        stateSelect.innerHTML =
            '<option value="">Select State</option>';

        result.data.states.forEach(s => {
            stateSelect.add(new Option(s.name, s.name));
        });

        stateSelect.disabled = false;

        stateSelect.value = item.state;

        const cityResponse = await fetch(API + "/state/cities", {
            method: "POST",
            headers: {"Content-Type": "application/json"},
            body: JSON.stringify({
                country: item.country,
                state: item.state
            })
        });

        if (!cityResponse.ok) throw new Error();

        const cityResult = await cityResponse.json();

        citySelect.innerHTML =
            '<option value="">Select City</option>';

        cityResult.data.forEach(c => {
            citySelect.add(new Option(c, c));
        });

        citySelect.disabled = false;

        citySelect.value = item.city;

    } catch (error) {

        alert("Unable to load saved location. Please try again.");

        return;
    }

    document.getElementById("locationSaveBtn").textContent =
        "Update Location";

    document.getElementById("locationForm").scrollIntoView({
        behavior: "smooth"
    });
}

function deleteLocation(id) {

    if (!confirm("Are you sure you want to delete this location?")) return;

    locations = locations.filter(x => x.id !== id);

    saveData("jkrLocationRows", locations);

    renderLocations();
}

function resetLocation() {

    document.getElementById("locationForm").reset();

    document.getElementById("locationEditId").value = "";

    stateSelect.innerHTML =
        '<option value="">Select State</option>';

    citySelect.innerHTML =
        '<option value="">Select City</option>';

    stateSelect.disabled = true;
    citySelect.disabled = true;

    document.getElementById("locationSaveBtn").textContent =
        "Add Location";
}

renderLocations();
loadCountries();
