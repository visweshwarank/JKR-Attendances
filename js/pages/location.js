(function () {
    var store = window.JKRLocation;
    if (!store) {
        return;
    }
    var countryCount = document.getElementById("countryCount");
    var stateCount = document.getElementById("stateCount");
    var cityCount = document.getElementById("cityCount");
    var villageCount = document.getElementById("villageCount");
    var pincodeCount = document.getElementById("pincodeCount");
    if (countryCount) {
        countryCount.textContent = store.countries().length;
    }
    if (stateCount) {
        stateCount.textContent = store.states().length;
    }
    if (cityCount) {
        cityCount.textContent = store.cities().length;
    }
    if (villageCount) {
        villageCount.textContent = store.villages().length;
    }
    if (pincodeCount) {
        pincodeCount.textContent = store.pincodes().length;
    }
})();
