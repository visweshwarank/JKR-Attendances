(function () {
    var store = window.JKRLocation;
    var form = document.getElementById("cityForm");
    var countrySelect = document.getElementById("cityCountry");
    var stateSelect = document.getElementById("cityState");
    var nameInput = document.getElementById("cityName");
    var editId = document.getElementById("cityEditId");
    var saveBtn = document.getElementById("citySaveBtn");
    var table = document.getElementById("cityTable");
    if (!store || !form) {
        return;
    }

    function list() {
        return store.cities();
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

    function render() {
        var rows = list();
        if (!rows.length) {
            table.innerHTML = '<tr><td colspan="5" class="text-center">No cities yet.</td></tr>';
            return;
        }
        table.innerHTML = rows.map(function (item, index) {
            return '<tr><td class="col-sno">' + (index + 1) + "</td><td>" + store.escapeHTML(item.country) +
                "</td><td>" + store.escapeHTML(item.state) +
                "</td><td>" + store.escapeHTML(item.name) + "</td>" + store.actionCell(item.id) + "</tr>";
        }).join("");
    }

    function resetForm() {
        form.reset();
        editId.value = "";
        saveBtn.textContent = "Add City";
        var title = document.getElementById("cityModalTitle");
        if (title) {
            title.textContent = "Add City";
        }
        fillCountries();
        fillStates("");
        store.fillSelect(nameInput, [], "Select City");
        nameInput.disabled = true;
    }

    function loadCityOptions(country, state, selected) {
        if (!country || !state) {
            store.fillSelect(nameInput, [], "Select City");
            nameInput.disabled = true;
            return;
        }
        store.loadRemoteSelect(
            nameInput,
            store.fetchCities(country, state),
            "Loading cities...",
            "Select City",
            selected
        );
    }

    function renameDependents(country, state, from, to) {
        store.saveVillages(store.villages().map(function (row) {
            if (store.same(row.country, country) && store.same(row.state, state) && store.same(row.city, from)) {
                row.city = to;
            }
            return row;
        }));
        store.savePincodes(store.pincodes().map(function (row) {
            if (store.same(row.country, country) && store.same(row.state, state) && store.same(row.city, from)) {
                row.city = to;
            }
            return row;
        }));
    }

    countrySelect.addEventListener("change", function () {
        fillStates(countrySelect.value);
        loadCityOptions("", "");
    });

    stateSelect.addEventListener("change", function () {
        loadCityOptions(countrySelect.value, stateSelect.value);
    });

    form.addEventListener("submit", function (event) {
        event.preventDefault();
        var country = countrySelect.value;
        var state = stateSelect.value;
        var name = nameInput.value.trim();
        if (!country || !state) {
            store.notify("Select country and state first.");
            return;
        }
        if (!name) {
            store.notify("Select a city.");
            return;
        }
        var rows = list();
        var id = editId.value;
        var duplicate = rows.some(function (row) {
            return store.same(row.country, country) && store.same(row.state, state) &&
                store.same(row.name, name) && row.id !== id;
        });
        if (duplicate) {
            store.notify("This city already exists for the selected state.");
            return;
        }
        if (id) {
            var current = rows.find(function (row) { return row.id === id; });
            rows = rows.map(function (row) {
                if (row.id === id) {
                    row.country = country;
                    row.state = state;
                    row.name = name;
                }
                return row;
            });
            if (current && store.same(current.country, country) && store.same(current.state, state) &&
                !store.same(current.name, name)) {
                renameDependents(country, state, current.name, name);
            }
            store.notify("City updated.");
        } else {
            rows.push({ id: store.uid(), country: country, state: state, name: name });
            store.notify("City added.");
        }
        store.saveCities(rows);
        render();
        store.hideModal("cityModal");
        resetForm();
    });

    store.bindFormModal("cityModal", resetForm);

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
            saveBtn.textContent = "Update City";
            var title = document.getElementById("cityModalTitle");
            if (title) {
                title.textContent = "Update City";
            }
            loadCityOptions(item.country, item.state, item.name);
            store.showModal("cityModal");
            return;
        }
        if (!window.confirm("Delete " + item.name + "? Linked villages / towns and pincodes will also be removed.")) {
            return;
        }
        store.saveCities(rows.filter(function (row) { return row.id !== id; }));
        store.saveVillages(store.villages().filter(function (row) {
            return !(store.same(row.country, item.country) && store.same(row.state, item.state) &&
                store.same(row.city, item.name));
        }));
        store.savePincodes(store.pincodes().filter(function (row) {
            return !(store.same(row.country, item.country) && store.same(row.state, item.state) &&
                store.same(row.city, item.name));
        }));
        render();
        resetForm();
        store.notify("City deleted.");
    });

    store.enhanceSelects(form);
    fillCountries();
    fillStates("");
    store.fillSelect(nameInput, [], "Select City");
    nameInput.disabled = true;
    render();
})();
