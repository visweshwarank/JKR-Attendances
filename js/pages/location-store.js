(function (window) {
    var API = "https://countriesnow.space/api/v0.1/countries";
    var KEYS = {
        countries: "jkrCountries",
        states: "jkrStates",
        cities: "jkrCities",
        villages: "jkrVillages",
        pincodes: "jkrPincodes",
        legacy: "jkrLocationRows"
    };

    function read(key) {
        try {
            return JSON.parse(localStorage.getItem(key) || "[]");
        } catch (error) {
            return [];
        }
    }

    function write(key, value) {
        localStorage.setItem(key, JSON.stringify(value));
    }

    function uid() {
        return String(Date.now()) + "-" + Math.random().toString(36).slice(2, 7);
    }

    function escapeHTML(value) {
        return String(value == null ? "" : value).replace(/[&<>"']/g, function (char) {
            return ({
                "&": "&amp;",
                "<": "&lt;",
                ">": "&gt;",
                '"': "&quot;",
                "'": "&#39;"
            })[char];
        });
    }

    function notify(message) {
        if (window.JKRNotify && typeof JKRNotify.info === "function") {
            JKRNotify.info(message);
            return;
        }
        window.alert(message);
    }

    function showModal(id) {
        if (window.JKRModal) {
            JKRModal.show(id);
        }
    }

    function hideModal(id) {
        if (window.JKRModal) {
            JKRModal.hide(id);
        }
    }

    function bindFormModal(modalId, resetFn) {
        var modal = document.getElementById(modalId);
        if (!modal) {
            return;
        }
        modal.addEventListener("hidden.bs.modal", function () {
            closeDropdowns();
            resetFn();
        });
    }

    function same(a, b) {
        return String(a || "").trim().toLowerCase() === String(b || "").trim().toLowerCase();
    }

    function migrate() {
        var rows = read(KEYS.legacy);
        if (!rows.length) {
            return;
        }
        if (read(KEYS.countries).length || read(KEYS.states).length ||
            read(KEYS.cities).length || read(KEYS.villages).length || read(KEYS.pincodes).length) {
            return;
        }

        var countries = [];
        var states = [];
        var cities = [];
        var pincodes = [];

        rows.forEach(function (row) {
            if (row.country && !countries.some(function (item) { return same(item.name, row.country); })) {
                countries.push({ id: uid(), name: row.country });
            }
            if (row.country && row.state && !states.some(function (item) {
                return same(item.country, row.country) && same(item.name, row.state);
            })) {
                states.push({ id: uid(), country: row.country, name: row.state });
            }
            if (row.country && row.state && row.city && !cities.some(function (item) {
                return same(item.country, row.country) && same(item.state, row.state) && same(item.name, row.city);
            })) {
                cities.push({ id: uid(), country: row.country, state: row.state, name: row.city });
            }
            if (row.pincode) {
                pincodes.push({
                    id: row.id || uid(),
                    country: row.country,
                    state: row.state,
                    city: row.city,
                    pincode: String(row.pincode)
                });
            }
        });

        write(KEYS.countries, countries);
        write(KEYS.states, states);
        write(KEYS.cities, cities);
        write(KEYS.pincodes, pincodes);
    }

    function fillSelect(el, rows, placeholder, selected, nativeOnly) {
        if (!el) {
            return;
        }
        el.innerHTML = '<option value="">' + placeholder + "</option>";
        rows.forEach(function (row) {
            var name = typeof row === "string" ? row : row.name;
            var option = new Option(name, name);
            if (selected && same(selected, name)) {
                option.selected = true;
            }
            el.add(option);
        });
        if (selected && !Array.prototype.some.call(el.options, function (option) {
            return same(option.value, selected);
        })) {
            el.add(new Option(selected, selected, true, true));
        }
        if (!nativeOnly) {
            enhanceSelect(el);
            if (typeof el._refreshMenu === "function") {
                el._refreshMenu();
            }
        }
    }

    function uniqueNames(values) {
        var out = [];
        (values || []).forEach(function (value) {
            var name = String(value || "").trim();
            if (name && !out.some(function (item) { return same(item, name); })) {
                out.push(name);
            }
        });
        return out;
    }

    function bindAddressFields(ids) {
        ids = ids || {};
        var countryEl = document.getElementById(ids.country);
        var stateEl = document.getElementById(ids.state);
        var cityEl = document.getElementById(ids.city);
        var villageEl = document.getElementById(ids.village);
        var pincodeEl = document.getElementById(ids.pincode);
        if (!countryEl || !stateEl || !cityEl || !villageEl || !pincodeEl) {
            return null;
        }
        if (countryEl.dataset.addressBound === "1") {
            return countryEl._addressApi || null;
        }
        countryEl.dataset.addressBound = "1";

        function fillNative(el, rows, placeholder, selected) {
            fillSelect(el, rows, placeholder, selected, true);
        }

        function fillCountries(selected) {
            var rows = read(KEYS.countries);
            fillNative(countryEl, rows, rows.length ? "Select Country" : "Add a country first", selected);
            countryEl.disabled = false;
        }

        function fillStates(countryName, selected) {
            var rows = read(KEYS.states).filter(function (row) { return same(row.country, countryName); });
            fillNative(stateEl, rows, countryName ? (rows.length ? "Select State" : "Add a state first") : "Select State", selected);
            stateEl.disabled = !countryName;
        }

        function fillCities(countryName, stateName, selected) {
            var rows = read(KEYS.cities).filter(function (row) {
                return same(row.country, countryName) && same(row.state, stateName);
            });
            fillNative(cityEl, rows, stateName ? (rows.length ? "Select City" : "Add a city first") : "Select City", selected);
            cityEl.disabled = !stateName;
        }

        function fillVillages(countryName, stateName, cityName, selected) {
            var rows = read(KEYS.villages).filter(function (row) {
                return same(row.country, countryName) && same(row.state, stateName) && same(row.city, cityName);
            });
            fillNative(
                villageEl,
                rows,
                cityName ? (rows.length ? "Select Village / Town" : "Add a village / town first") : "Select Village / Town",
                selected
            );
            villageEl.disabled = !cityName;
        }

        function fillPincodes(countryName, stateName, cityName, villageName, selected) {
            var rows = uniqueNames(read(KEYS.pincodes).filter(function (row) {
                return same(row.country, countryName) && same(row.state, stateName) &&
                    same(row.city, cityName) && same(row.village, villageName);
            }).map(function (row) { return row.pincode; }));
            fillNative(
                pincodeEl,
                rows,
                villageName ? (rows.length ? "Select Pincode" : "Add a pincode first") : "Select Pincode",
                selected
            );
            pincodeEl.disabled = !villageName;
        }

        function reset() {
            fillCountries();
            fillStates("");
            fillCities("", "");
            fillVillages("", "", "");
            fillPincodes("", "", "", "");
        }

        function set(values) {
            values = values || {};
            var villageName = values.village || values.town || "";
            fillCountries(values.country);
            fillStates(values.country, values.state);
            fillCities(values.country, values.state, values.city);
            fillVillages(values.country, values.state, values.city, villageName);
            fillPincodes(values.country, values.state, values.city, villageName, values.pincode);
        }

        function values() {
            return {
                country: countryEl.value,
                state: stateEl.value,
                city: cityEl.value,
                village: villageEl.value,
                pincode: pincodeEl.value
            };
        }

        countryEl.addEventListener("change", function () {
            fillStates(countryEl.value);
            fillCities("", "");
            fillVillages("", "", "");
            fillPincodes("", "", "", "");
        });
        stateEl.addEventListener("change", function () {
            fillCities(countryEl.value, stateEl.value);
            fillVillages("", "", "");
            fillPincodes("", "", "", "");
        });
        cityEl.addEventListener("change", function () {
            fillVillages(countryEl.value, stateEl.value, cityEl.value);
            fillPincodes("", "", "", "");
        });
        villageEl.addEventListener("change", function () {
            fillPincodes(countryEl.value, stateEl.value, cityEl.value, villageEl.value);
        });

        var api = { reset: reset, set: set, values: values };
        countryEl._addressApi = api;
        reset();
        return api;
    }

    function loadRemoteSelect(el, promise, loadingLabel, readyLabel, selected) {
        if (!el) {
            return Promise.resolve([]);
        }
        var token = (el._loadToken || 0) + 1;
        el._loadToken = token;
        el.disabled = false;
        fillSelect(el, [], loadingLabel);
        return Promise.resolve(promise).then(function (names) {
            if (el._loadToken !== token) {
                return [];
            }
            var list = names || [];
            el.disabled = false;
            fillSelect(el, list, list.length ? readyLabel : "No results found", selected);
            return list;
        }).catch(function () {
            if (el._loadToken !== token) {
                return [];
            }
            el.disabled = false;
            fillSelect(el, selected ? [selected] : [], "Unable to load", selected);
            return [];
        });
    }

    var dropdownDocBound = false;

    function bindDropdownDoc() {
        if (dropdownDocBound) {
            return;
        }
        dropdownDocBound = true;
        document.addEventListener("click", function (event) {
            document.querySelectorAll(".location-select.open").forEach(function (wrap) {
                if (!wrap.contains(event.target)) {
                    wrap.classList.remove("open");
                }
            });
        });
        document.addEventListener("keydown", function (event) {
            if (event.key === "Escape") {
                document.querySelectorAll(".location-select.open").forEach(function (wrap) {
                    wrap.classList.remove("open");
                });
            }
        });
    }

    function closeDropdowns(except) {
        document.querySelectorAll(".location-select.open").forEach(function (wrap) {
            if (wrap !== except) {
                wrap.classList.remove("open");
            }
        });
    }

    function enhanceSelect(select) {
        if (!select || select.tagName !== "SELECT") {
            return;
        }
        bindDropdownDoc();
        if (select.dataset.enhanced === "1") {
            if (typeof select._refreshMenu === "function") {
                select._refreshMenu();
            }
            return;
        }
        select.dataset.enhanced = "1";

        var wrap = document.createElement("div");
        wrap.className = "location-select";
        select.parentNode.insertBefore(wrap, select);
        wrap.appendChild(select);

        var toggle = document.createElement("button");
        toggle.type = "button";
        toggle.className = "form-select location-select-toggle text-start";
        wrap.appendChild(toggle);

        var menu = document.createElement("div");
        menu.className = "location-select-menu";
        menu.innerHTML =
            '<input type="search" class="form-control form-control-sm location-select-search" placeholder="Search...">' +
            '<div class="location-select-options"></div>';
        wrap.appendChild(menu);

        var search = menu.querySelector(".location-select-search");
        var box = menu.querySelector(".location-select-options");

        var refreshQueued = false;

        function placeholderText() {
            var option = select.options[0];
            return option && !option.value ? option.text : "No matches";
        }

        function label() {
            var option = select.options[select.selectedIndex];
            var text = option && option.text ? option.text : "Select";
            toggle.textContent = text;
            toggle.classList.toggle("is-placeholder", !select.value);
            toggle.disabled = !!select.disabled;
        }

        function pickOption(option, event) {
            if (event) {
                event.preventDefault();
                event.stopPropagation();
            }
            select.value = option.value;
            wrap.classList.remove("open");
            label();
            select.dispatchEvent(new Event("change", { bubbles: true }));
        }

        function renderOptions(filter) {
            var query = String(filter || "").toLowerCase();
            box.innerHTML = "";
            Array.prototype.forEach.call(select.options, function (option) {
                if (!option.value) {
                    return;
                }
                if (query && option.text.toLowerCase().indexOf(query) === -1) {
                    return;
                }
                var item = document.createElement("button");
                item.type = "button";
                item.textContent = option.text;
                if (same(option.value, select.value)) {
                    item.className = "active";
                }
                item.addEventListener("click", function (event) {
                    pickOption(option, event);
                });
                box.appendChild(item);
            });
            if (!box.children.length) {
                box.innerHTML = '<div class="location-select-empty">' +
                    escapeHTML(query ? "No matches" : placeholderText()) + "</div>";
            }
        }

        select._refreshMenu = function () {
            renderOptions(wrap.classList.contains("open") ? search.value : "");
            label();
        };

        function queueRefresh() {
            if (refreshQueued) {
                return;
            }
            refreshQueued = true;
            requestAnimationFrame(function () {
                refreshQueued = false;
                if (typeof select._refreshMenu === "function") {
                    select._refreshMenu();
                }
            });
        }

        toggle.addEventListener("click", function (event) {
            event.preventDefault();
            event.stopPropagation();
            if (select.disabled) {
                return;
            }
            var open = !wrap.classList.contains("open");
            closeDropdowns(wrap);
            wrap.classList.toggle("open", open);
            if (open) {
                search.value = "";
                renderOptions("");
                search.focus();
            }
        });

        search.addEventListener("input", function () {
            renderOptions(search.value);
        });
        search.addEventListener("click", function (event) {
            event.stopPropagation();
        });

        if (window.MutationObserver) {
            new MutationObserver(queueRefresh).observe(select, {
                childList: true,
                attributes: true,
                attributeFilter: ["disabled"]
            });
        }

        label();
    }

    function enhanceSelects(root) {
        (root || document).querySelectorAll("select.form-select").forEach(enhanceSelect);
    }

    function fetchJson(url, options) {
        return fetch(url, options).then(function (response) {
            if (!response.ok) {
                throw new Error("Request failed");
            }
            return response.json();
        });
    }

    function fetchCountries() {
        return fetchJson(API).then(function (result) {
            return (result.data || []).map(function (item) { return item.country; });
        });
    }

    function fetchStates(country) {
        return fetchJson(API + "/states", {
            method: "POST",
            headers: { "Content-Type": "application/json" },
            body: JSON.stringify({ country: country })
        }).then(function (result) {
            return ((result.data && result.data.states) || []).map(function (item) { return item.name; });
        });
    }

    function fetchCities(country, state) {
        return fetchJson(API + "/state/cities", {
            method: "POST",
            headers: { "Content-Type": "application/json" },
            body: JSON.stringify({ country: country, state: state })
        }).then(function (result) {
            return result.data || [];
        });
    }

    migrate();

    window.JKRLocation = {
        keys: KEYS,
        read: read,
        write: write,
        uid: uid,
        escapeHTML: escapeHTML,
        notify: notify,
        showModal: showModal,
        hideModal: hideModal,
        bindFormModal: bindFormModal,
        same: same,
        fillSelect: fillSelect,
        bindAddressFields: bindAddressFields,
        loadRemoteSelect: loadRemoteSelect,
        enhanceSelect: enhanceSelect,
        enhanceSelects: enhanceSelects,
        fetchCountries: fetchCountries,
        fetchStates: fetchStates,
        fetchCities: fetchCities,
        countries: function () { return read(KEYS.countries); },
        states: function () { return read(KEYS.states); },
        cities: function () { return read(KEYS.cities); },
        villages: function () { return read(KEYS.villages); },
        pincodes: function () { return read(KEYS.pincodes); },
        saveCountries: function (list) { write(KEYS.countries, list); },
        saveStates: function (list) { write(KEYS.states, list); },
        saveCities: function (list) { write(KEYS.cities, list); },
        saveVillages: function (list) { write(KEYS.villages, list); },
        savePincodes: function (list) { write(KEYS.pincodes, list); },
        actionCell: function (id) {
            return '<td class="col-action"><div class="table-actions">' +
                '<button class="btn btn-sm btn-primary" type="button" data-action="edit" data-id="' + id + '">Edit</button>' +
                '<button class="btn btn-sm btn-danger" type="button" data-action="delete" data-id="' + id + '">Delete</button>' +
                "</div></td>";
        }
    };
})(window);
