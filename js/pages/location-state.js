(function () {
    var store = window.JKRLocation;
    var form = document.getElementById("stateForm");
    var countrySelect = document.getElementById("stateCountry");
    var nameInput = document.getElementById("stateName");
    var editId = document.getElementById("stateEditId");
    var saveBtn = document.getElementById("stateSaveBtn");
    var table = document.getElementById("stateTable");
    if (!store || !form) {
        return;
    }

    function list() {
        return store.states();
    }

    function fillCountries(selected) {
        var countries = store.countries();
        var placeholder = countries.length ? "Select Country" : "Add a country first";
        store.fillSelect(countrySelect, countries, placeholder, selected);
    }

    function render() {
        var rows = list();
        if (!rows.length) {
            table.innerHTML = '<tr><td colspan="4" class="text-center">No states yet.</td></tr>';
            return;
        }
        table.innerHTML = rows.map(function (item, index) {
            return '<tr><td class="col-sno">' + (index + 1) + "</td><td>" + store.escapeHTML(item.country) +
                "</td><td>" + store.escapeHTML(item.name) + "</td>" + store.actionCell(item.id) + "</tr>";
        }).join("");
    }

    function resetForm() {
        form.reset();
        editId.value = "";
        saveBtn.textContent = "Add State";
        var title = document.getElementById("stateModalTitle");
        if (title) {
            title.textContent = "Add State";
        }
        fillCountries();
        store.fillSelect(nameInput, [], "Select State");
        nameInput.disabled = true;
    }

    function loadStateOptions(country, selected) {
        if (!country) {
            store.fillSelect(nameInput, [], "Select State");
            nameInput.disabled = true;
            return;
        }
        store.loadRemoteSelect(
            nameInput,
            store.fetchStates(country),
            "Loading states...",
            "Select State",
            selected
        );
    }

    function renameDependents(country, from, to) {
        store.saveCities(store.cities().map(function (row) {
            if (store.same(row.country, country) && store.same(row.state, from)) {
                row.state = to;
            }
            return row;
        }));
        store.saveVillages(store.villages().map(function (row) {
            if (store.same(row.country, country) && store.same(row.state, from)) {
                row.state = to;
            }
            return row;
        }));
        store.savePincodes(store.pincodes().map(function (row) {
            if (store.same(row.country, country) && store.same(row.state, from)) {
                row.state = to;
            }
            return row;
        }));
    }

    countrySelect.addEventListener("change", function () {
        loadStateOptions(countrySelect.value);
    });

    form.addEventListener("submit", function (event) {
        event.preventDefault();
        var country = countrySelect.value;
        var name = nameInput.value.trim();
        if (!country) {
            store.notify("Add and select a country first.");
            return;
        }
        if (!name) {
            store.notify("Select a state.");
            return;
        }
        var rows = list();
        var id = editId.value;
        var duplicate = rows.some(function (row) {
            return store.same(row.country, country) && store.same(row.name, name) && row.id !== id;
        });
        if (duplicate) {
            store.notify("This state already exists for the selected country.");
            return;
        }
        if (id) {
            var current = rows.find(function (row) { return row.id === id; });
            rows = rows.map(function (row) {
                if (row.id === id) {
                    row.country = country;
                    row.name = name;
                }
                return row;
            });
            if (current && store.same(current.country, country) && !store.same(current.name, name)) {
                renameDependents(country, current.name, name);
            }
            store.notify("State updated.");
        } else {
            rows.push({ id: store.uid(), country: country, name: name });
            store.notify("State added.");
        }
        store.saveStates(rows);
        render();
        store.hideModal("stateModal");
        resetForm();
    });

    store.bindFormModal("stateModal", resetForm);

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
            nameInput.value = item.name;
            saveBtn.textContent = "Update State";
            var title = document.getElementById("stateModalTitle");
            if (title) {
                title.textContent = "Update State";
            }
            loadStateOptions(item.country, item.name);
            store.showModal("stateModal");
            return;
        }
        if (!window.confirm("Delete " + item.name + "? Linked cities, villages / towns and pincodes will also be removed.")) {
            return;
        }
        store.saveStates(rows.filter(function (row) { return row.id !== id; }));
        store.saveCities(store.cities().filter(function (row) {
            return !(store.same(row.country, item.country) && store.same(row.state, item.name));
        }));
        store.saveVillages(store.villages().filter(function (row) {
            return !(store.same(row.country, item.country) && store.same(row.state, item.name));
        }));
        store.savePincodes(store.pincodes().filter(function (row) {
            return !(store.same(row.country, item.country) && store.same(row.state, item.name));
        }));
        render();
        resetForm();
        store.notify("State deleted.");
    });

    store.enhanceSelects(form);
    fillCountries();
    store.fillSelect(nameInput, [], "Select State");
    nameInput.disabled = true;
    render();
})();
