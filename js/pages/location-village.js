(function () {
    var store = window.JKRLocation;
    var form = document.getElementById("villageForm");
    var countrySelect = document.getElementById("villageCountry");
    var stateSelect = document.getElementById("villageState");
    var citySelect = document.getElementById("villageCity");
    var nameInput = document.getElementById("villageName");
    var editId = document.getElementById("villageEditId");
    var saveBtn = document.getElementById("villageSaveBtn");
    var table = document.getElementById("villageTable");
    if (!store || !form) {
        return;
    }

    function list() {
        return store.villages();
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

    function render() {
        var rows = list();
        if (!rows.length) {
            table.innerHTML = '<tr><td colspan="6" class="text-center">No villages / towns yet.</td></tr>';
            return;
        }
        table.innerHTML = rows.map(function (item, index) {
            return '<tr><td class="col-sno">' + (index + 1) + "</td><td>" + store.escapeHTML(item.country) +
                "</td><td>" + store.escapeHTML(item.state) +
                "</td><td>" + store.escapeHTML(item.city) +
                "</td><td>" + store.escapeHTML(item.name) + "</td>" + store.actionCell(item.id) + "</tr>";
        }).join("");
    }

    function resetForm() {
        form.reset();
        editId.value = "";
        saveBtn.textContent = "Add Village / Town";
        var title = document.getElementById("villageModalTitle");
        if (title) {
            title.textContent = "Add Village / Town";
        }
        fillCountries();
        fillStates("");
        fillCities("", "");
    }

    countrySelect.addEventListener("change", function () {
        fillStates(countrySelect.value);
        fillCities("", "");
    });

    stateSelect.addEventListener("change", function () {
        fillCities(countrySelect.value, stateSelect.value);
    });

    form.addEventListener("submit", function (event) {
        event.preventDefault();
        var country = countrySelect.value;
        var state = stateSelect.value;
        var city = citySelect.value;
        var name = nameInput.value.trim();
        if (!country || !state || !city) {
            store.notify("Select country, state and city first.");
            return;
        }
        if (!name) {
            store.notify("Enter a village or town name.");
            return;
        }
        var rows = list();
        var id = editId.value;
        var duplicate = rows.some(function (row) {
            return store.same(row.country, country) && store.same(row.state, state) &&
                store.same(row.city, city) && store.same(row.name, name) && row.id !== id;
        });
        if (duplicate) {
            store.notify("This village / town already exists for the selected city.");
            return;
        }
        if (id) {
            var current = rows.find(function (row) { return row.id === id; });
            rows = rows.map(function (row) {
                if (row.id === id) {
                    row.country = country;
                    row.state = state;
                    row.city = city;
                    row.name = name;
                }
                return row;
            });
            if (current && !store.same(current.name, name)) {
                store.savePincodes(store.pincodes().map(function (row) {
                    if (store.same(row.country, current.country) && store.same(row.state, current.state) &&
                        store.same(row.city, current.city) && store.same(row.village, current.name)) {
                        row.village = name;
                    }
                    return row;
                }));
            }
            store.notify("Village / Town updated.");
        } else {
            rows.push({
                id: store.uid(),
                country: country,
                state: state,
                city: city,
                name: name
            });
            store.notify("Village / Town added.");
        }
        store.saveVillages(rows);
        render();
        store.hideModal("villageModal");
        resetForm();
    });

    store.bindFormModal("villageModal", resetForm);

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
            nameInput.value = item.name;
            saveBtn.textContent = "Update Village / Town";
            var title = document.getElementById("villageModalTitle");
            if (title) {
                title.textContent = "Update Village / Town";
            }
            store.showModal("villageModal");
            return;
        }
        if (!window.confirm("Delete " + item.name + "? Linked pincodes will also be removed.")) {
            return;
        }
        store.saveVillages(rows.filter(function (row) { return row.id !== id; }));
        store.savePincodes(store.pincodes().filter(function (row) {
            return !(store.same(row.country, item.country) && store.same(row.state, item.state) &&
                store.same(row.city, item.city) && store.same(row.village, item.name));
        }));
        render();
        resetForm();
        store.notify("Village / Town deleted.");
    });

    store.enhanceSelects(form);
    fillCountries();
    fillStates("");
    fillCities("", "");
    render();
})();
