(function (window) {
    window.JKRSidebar = {
        toggle: function (sidebar, overlay, open) {
            if (!sidebar) {
                return;
            }
            sidebar.classList.toggle("open", open);
            if (overlay) {
                overlay.classList.toggle("show", open);
            }
        }
    };
})(window);
