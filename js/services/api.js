(function (window) {
    function read(key, fallback) {
        try {
            var raw = localStorage.getItem(key);
            return raw ? JSON.parse(raw) : (fallback !== undefined ? fallback : []);
        } catch (error) {
            return fallback !== undefined ? fallback : [];
        }
    }

    function write(key, value) {
        localStorage.setItem(key, JSON.stringify(value));
    }

    function fetchJson(url, options) {
        return fetch(url, options).then(function (response) {
            if (!response.ok) {
                throw new Error("Request failed");
            }
            return response.json();
        });
    }

    window.JKRApi = {
        read: read,
        write: write,
        fetchJson: fetchJson
    };
})(window);
