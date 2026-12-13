(function (window) {
    window.JKRModal = {
        show: function (id) {
            var el = document.getElementById(id);
            if (!el || !window.bootstrap) {
                return;
            }
            bootstrap.Modal.getOrCreateInstance(el).show();
        },
        hide: function (id) {
            var el = document.getElementById(id);
            if (!el || !window.bootstrap) {
                return;
            }
            var instance = bootstrap.Modal.getInstance(el);
            if (instance) {
                instance.hide();
            }
        }
    };
})(window);
