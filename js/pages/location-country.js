(function () {
    var store = window.JKRLocation;
    var form = document.getElementById("countryForm");
    var nameInput = document.getElementById("countryName");
    var editId = document.getElementById("countryEditId");
    var saveBtn = document.getElementById("countrySaveBtn");
    var table = document.getElementById("countryTable");
    if (!store || !form) {
        return;
    }

    function list() {
        return store.countries();
    }

    function render() {
        var rows = list();
        if (!rows.length) {
            table.innerHTML = '<tr><td colspan="3" class="text-center">No countries yet.</td></tr>';
            return;
        }
        table.innerHTML = rows.map(function (item, index) {
            return '<tr><td class="col-sno">' + (index + 1) + "</td><td>" + store.escapeHTML(item.name) +
                "</td>" + store.actionCell(item.id) + "</tr>";
        }).join("");
    }

    function resetForm() {
        form.reset();
        editId.value = "";
        saveBtn.textContent = "Add Country";
        var title = document.getElementById("countryModalTitle");
        if (title) {
            title.textContent = "Add Country";
        }
    }

    function renameDependents(from, to) {
        store.saveStates(store.states().map(function (row) {
            if (store.same(row.country, from)) {
                row.country = to;
            }
            return row;
        }));
        store.saveCities(store.cities().map(function (row) {
            if (store.same(row.country, from)) {
                row.country = to;
            }
            return row;
        }));
        store.saveVillages(store.villages().map(function (row) {
            if (store.same(row.country, from)) {
                row.country = to;
            }
            return row;
        }));
        store.savePincodes(store.pincodes().map(function (row) {
            if (store.same(row.country, from)) {
                row.country = to;
            }
            return row;
        }));
    }

    form.addEventListener("submit", function (event) {
        event.preventDefault();
        var name = nameInput.value.trim();
        if (!name) {
            store.notify("Select a country.");
            return;
        }
        var rows = list();
        var id = editId.value;
        var duplicate = rows.some(function (row) {
            return store.same(row.name, name) && row.id !== id;
        });
        if (duplicate) {
            store.notify("This country already exists.");
            return;
        }
        if (id) {
            var current = rows.find(function (row) { return row.id === id; });
            rows = rows.map(function (row) {
                if (row.id === id) {
                    row.name = name;
                }
                return row;
            });
            if (current && !store.same(current.name, name)) {
                renameDependents(current.name, name);
            }
            store.notify("Country updated.");
        } else {
            rows.push({ id: store.uid(), name: name });
            store.notify("Country added.");
        }
        store.saveCountries(rows);
        render();
        store.hideModal("countryModal");
        resetForm();
    });

    store.bindFormModal("countryModal", resetForm);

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
            nameInput.value = item.name;
            if (typeof nameInput._refreshMenu === "function") {
                nameInput._refreshMenu();
            }
            saveBtn.textContent = "Update Country";
            var title = document.getElementById("countryModalTitle");
            if (title) {
                title.textContent = "Update Country";
            }
            store.showModal("countryModal");
            return;
        }
        if (!window.confirm("Delete " + item.name + "? Linked states, cities, villages / towns and pincodes will also be removed.")) {
            return;
        }
        store.saveCountries(rows.filter(function (row) { return row.id !== id; }));
        store.saveStates(store.states().filter(function (row) { return !store.same(row.country, item.name); }));
        store.saveCities(store.cities().filter(function (row) { return !store.same(row.country, item.name); }));
        store.saveVillages(store.villages().filter(function (row) { return !store.same(row.country, item.name); }));
        store.savePincodes(store.pincodes().filter(function (row) { return !store.same(row.country, item.name); }));
        render();
        resetForm();
        store.notify("Country deleted.");
    });

    store.enhanceSelects(form);
    store.fillSelect(nameInput, [], "Loading countries...");
    store.fetchCountries().then(function (names) {
        store.fillSelect(nameInput, names, "Select Country");
    }).catch(function () {
        store.fillSelect(nameInput, [], "Unable to load countries");
    });

    render();
})();
