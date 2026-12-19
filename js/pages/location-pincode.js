(function () {
    var store = window.JKRLocation;
    var form = document.getElementById("pincodeForm");
    var countrySelect = document.getElementById("pincodeCountry");
    var stateSelect = document.getElementById("pincodeState");
    var citySelect = document.getElementById("pincodeCity");
    var villageSelect = document.getElementById("pincodeVillage");
    var valueInput = document.getElementById("pincodeValue");
    var editId = document.getElementById("pincodeEditId");
    var saveBtn = document.getElementById("pincodeSaveBtn");
    var table = document.getElementById("pincodeTable");
    if (!store || !form) {
        return;
    }

    function list() {
        return store.pincodes();
    }

    function fillCountries(selected) {
        var countries = store.countries();
        store.fillSelect(countrySelect, countries, countries.length ? "Select Country" : "Add a country first", selected);
    }

    function fillStates(country, selected) {
        var states = store.states().filter(function (row) { return store.same(row.country, country); });
        store.fillSelect(stateSelect, states, country ? (states.length ? "Select State" : "Add a state first") : "Select State", selected);
        stateSelect.disabled = !country;
    }

    function fillCities(country, state, selected) {
        var cities = store.cities().filter(function (row) {
            return store.same(row.country, country) && store.same(row.state, state);
        });
        store.fillSelect(citySelect, cities, state ? (cities.length ? "Select City" : "Add a city first") : "Select City", selected);
        citySelect.disabled = !state;
    }

    function fillVillages(country, state, city, selected) {
        var villages = store.villages().filter(function (row) {
            return store.same(row.country, country) && store.same(row.state, state) && store.same(row.city, city);
        });
        store.fillSelect(
            villageSelect,
            villages,
            city ? (villages.length ? "Select Village / Town" : "Add a village / town first") : "Select Village / Town",
            selected
        );
        villageSelect.disabled = !city;
    }

    function render() {
        var rows = list();
        if (!rows.length) {
            table.innerHTML = '<tr><td colspan="7" class="text-center">No pincodes yet.</td></tr>';
            return;
        }
        table.innerHTML = rows.map(function (item, index) {
            return '<tr><td class="col-sno">' + (index + 1) + "</td><td>" + store.escapeHTML(item.country) +
                "</td><td>" + store.escapeHTML(item.state) +
                "</td><td>" + store.escapeHTML(item.city) +
                "</td><td>" + store.escapeHTML(item.village || "-") +
                "</td><td>" + store.escapeHTML(item.pincode) + "</td>" + store.actionCell(item.id) + "</tr>";
        }).join("");
    }

    function resetForm() {
        form.reset();
        editId.value = "";
        saveBtn.textContent = "Add Pincode";
        var title = document.getElementById("pincodeModalTitle");
        if (title) {
            title.textContent = "Add Pincode";
        }
        fillCountries();
        fillStates("");
        fillCities("", "");
        fillVillages("", "", "");
    }

    countrySelect.addEventListener("change", function () {
        fillStates(countrySelect.value);
        fillCities("", "");
        fillVillages("", "", "");
    });

    stateSelect.addEventListener("change", function () {
        fillCities(countrySelect.value, stateSelect.value);
        fillVillages("", "", "");
    });

    citySelect.addEventListener("change", function () {
        fillVillages(countrySelect.value, stateSelect.value, citySelect.value);
    });

    form.addEventListener("submit", function (event) {
        event.preventDefault();
        var country = countrySelect.value;
        var state = stateSelect.value;
        var city = citySelect.value;
        var village = villageSelect.value;
        var pincode = valueInput.value.trim();
        if (!country || !state || !city) {
            store.notify("Select country, state and city first.");
            return;
        }
        if (!village) {
            store.notify("Select a village or town first.");
            return;
        }
        if (!pincode) {
            store.notify("Enter a pincode.");
            return;
        }
        var rows = list();
        var id = editId.value;
        var duplicate = rows.some(function (row) {
            return store.same(row.country, country) && store.same(row.state, state) &&
                store.same(row.city, city) && store.same(row.village, village) &&
                store.same(row.pincode, pincode) && row.id !== id;
        });
        if (duplicate) {
            store.notify("This pincode already exists for the selected village / town.");
            return;
        }
        if (id) {
            rows = rows.map(function (row) {
                if (row.id === id) {
                    row.country = country;
                    row.state = state;
                    row.city = city;
                    row.village = village;
                    row.pincode = pincode;
                }
                return row;
            });
            store.notify("Pincode updated.");
        } else {
            rows.push({
                id: store.uid(),
                country: country,
                state: state,
                city: city,
                village: village,
                pincode: pincode
            });
            store.notify("Pincode added.");
        }
        store.savePincodes(rows);
        render();
        store.hideModal("pincodeModal");
        resetForm();
    });

    store.bindFormModal("pincodeModal", resetForm);

    table.addEventListener("click", function (event) {
        var button = event.target.closest("button[data-action]");
        if (!button) {
            return;
        }
        var id = button.getAttribute("data-id");
        var rows = list();
        var item = rows.find(function (row) { return row.id === id; });
        if (!item) {
            return;
        }
        if (button.getAttribute("data-action") === "edit") {
            editId.value = item.id;
            fillCountries(item.country);
            fillStates(item.country, item.state);
            fillCities(item.country, item.state, item.city);
            fillVillages(item.country, item.state, item.city, item.village);
            valueInput.value = item.pincode;
            saveBtn.textContent = "Update Pincode";
            var title = document.getElementById("pincodeModalTitle");
            if (title) {
                title.textContent = "Update Pincode";
            }
            store.showModal("pincodeModal");
            return;
        }
        if (!window.confirm("Delete pincode " + item.pincode + "?")) {
            return;
        }
        store.savePincodes(rows.filter(function (row) { return row.id !== id; }));
        render();
        resetForm();
        store.notify("Pincode deleted.");
    });

    store.enhanceSelects(form);
    fillCountries();
    fillStates("");
    fillCities("", "");
    fillVillages("", "", "");
    render();
})();
