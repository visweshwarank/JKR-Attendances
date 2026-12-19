(function () {
    var form = document.getElementById("loginForm");
    var username = document.getElementById("username");
    var password = document.getElementById("password");
    var remember = document.getElementById("rememberMe");
    var toggle = document.getElementById("togglePassword");
    var message = document.getElementById("formMessage");
    var forgot = document.getElementById("forgotLink");

    function showMessage(text, color) {
        message.style.color = color;
        message.textContent = text;
    }

    var saved = localStorage.getItem(JKRAuth.REMEMBER_KEY);
    if (saved) {
        try {
            var parsed = JSON.parse(saved);
            username.value = parsed && typeof parsed === "object"
                ? (parsed.username || "")
                : saved;
        } catch (error) {
            username.value = saved;
        }
        remember.checked = true;
    }

    toggle.addEventListener("click", function () {
        var show = password.type === "password";
        password.type = show ? "text" : "password";
        toggle.innerHTML = show
            ? '<i class="fa-regular fa-eye"></i>'
            : '<i class="fa-regular fa-eye-slash"></i>';
        toggle.setAttribute("aria-label", show ? "Hide password" : "Show password");
    });

    forgot.addEventListener("click", function (event) {
        event.preventDefault();
        showMessage("Use your registered username and password. Demo: admin / admin123", "#0b4db0");
    });

    form.addEventListener("submit", function (event) {
        event.preventDefault();

        if (!username.value.trim() || !password.value) {
            showMessage("Please enter your username and password.", "#b42318");
            return;
        }

        var result = JKRAuth.login(username.value, password.value);
        if (!result.ok) {
            showMessage(result.message, "#b42318");
            return;
        }

        if (remember.checked) {
            localStorage.setItem(JKRAuth.REMEMBER_KEY, JSON.stringify({
                username: username.value.trim()
            }));
        } else {
            localStorage.removeItem(JKRAuth.REMEMBER_KEY);
        }

        window.location.href = JKRAuth.homePage();
    });
})();
