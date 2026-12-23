(function () {
  var SUCCESS_TYPES = {
    signup: true,
    email_change: true,
    invite: true,
    magiclink: true,
    email: true,
    recovery: true,
  };

  var SUCCESS_COPY = {
    signup: {
      eyebrow: "Account verified",
      title: "Email confirmed!",
      body: "Your account is verified. You can now return to Micro Bakery by BevilLicious to sign in.",
      button: "Open Micro Bakery by BevilLicious",
    },
    email: {
      eyebrow: "Account verified",
      title: "Email confirmed!",
      body: "Your account is verified. You can now return to Micro Bakery by BevilLicious to sign in.",
      button: "Open Micro Bakery by BevilLicious",
    },
    email_change: {
      eyebrow: "Email updated",
      title: "Email confirmed!",
      body: "Your new email address is verified. You can now return to Micro Bakery by BevilLicious to sign in.",
      button: "Open Micro Bakery by BevilLicious",
    },
    invite: {
      eyebrow: "Invitation accepted",
      title: "You're invited!",
      body: "Your invitation is confirmed. Open Micro Bakery by BevilLicious to finish setting up your account.",
      button: "Open Micro Bakery by BevilLicious",
    },
    magiclink: {
      eyebrow: "Sign-in confirmed",
      title: "You're signed in!",
      body: "This sign-in link worked. Return to Micro Bakery by BevilLicious to continue.",
      button: "Open Micro Bakery by BevilLicious",
    },
    recovery: {
      eyebrow: "Password reset",
      title: "Reset link confirmed",
      body: "Return to Micro Bakery by BevilLicious to choose a new password.",
      button: "Open Micro Bakery by BevilLicious",
    },
    default: {
      eyebrow: "Account verified",
      title: "Email confirmed!",
      body: "Your account is verified. You can now return to Micro Bakery by BevilLicious to sign in.",
      button: "Open Micro Bakery by BevilLicious",
    },
  };

  var ERROR_COPY = {
    eyebrow: "Link issue",
    title: "This confirmation link didn't work",
    body: "If you already tapped this link once, your email may already be confirmed—try signing in to Micro Bakery by BevilLicious, or request a new confirmation email from the app.",
    button: "Open App",
  };

  function readParamMap() {
    var hash = window.location.hash || "";
    if (hash.charAt(0) === "#") {
      hash = hash.slice(1);
    }

    var hashParams = new URLSearchParams(hash);
    var queryParams = new URLSearchParams(window.location.search);

    return {
      get: function (key) {
        var fromHash = hashParams.get(key);
        if (fromHash) {
          return fromHash;
        }
        return queryParams.get(key);
      },
    };
  }

  function hasAuthRedirect(params) {
    var type = params.get("type");
    return Boolean(
      params.get("access_token") ||
        params.get("refresh_token") ||
        params.get("error") ||
        params.get("error_code") ||
        params.get("error_description") ||
        params.get("code") ||
        params.get("token_hash") ||
        (type && SUCCESS_TYPES[type])
    );
  }

  function isError(params) {
    return Boolean(
      params.get("error") || params.get("error_code") || params.get("error_description")
    );
  }

  function isSuccess(params) {
    if (isError(params)) {
      return false;
    }

    var type = params.get("type");
    return Boolean(
      params.get("access_token") ||
        params.get("refresh_token") ||
        params.get("code") ||
        params.get("token_hash") ||
        (type && SUCCESS_TYPES[type])
    );
  }

  function cleanUrl() {
    if (!window.history || typeof window.history.replaceState !== "function") {
      return;
    }

    var cleanPath = window.location.pathname || "/";
    window.history.replaceState(null, document.title, cleanPath);
  }

  function setText(id, value) {
    var node = document.getElementById(id);
    if (node) {
      node.textContent = value;
    }
  }

  function showLanding(state, copy) {
    var shell = document.getElementById("auth-landing");
    var card = document.getElementById("auth-card");
    var icon = document.getElementById("auth-status-icon");
    var button = document.getElementById("auth-open-app");

    if (!shell || !card || !button) {
      return;
    }

    document.body.classList.add("auth-landing");
    shell.hidden = false;
    card.setAttribute("data-state", state);

    if (icon) {
      icon.textContent = state === "success" ? "✓" : "!";
      icon.setAttribute("aria-hidden", "true");
    }

    setText("auth-eyebrow", copy.eyebrow);
    setText("auth-title", copy.title);
    setText("auth-body", copy.body);
    button.textContent = copy.button;

    var title = document.getElementById("auth-title");
    if (title) {
      title.setAttribute("tabindex", "-1");
      title.focus();
    }
  }

  function markReady() {
    document.documentElement.classList.add("auth-ready");
  }

  function init() {
    var params = readParamMap();

    if (!hasAuthRedirect(params)) {
      markReady();
      return;
    }

    if (isError(params)) {
      showLanding("error", ERROR_COPY);
    } else if (isSuccess(params)) {
      var type = params.get("type") || "default";
      showLanding("success", SUCCESS_COPY[type] || SUCCESS_COPY.default);
    }

    cleanUrl();
    markReady();
  }

  if (document.readyState === "loading") {
    document.addEventListener("DOMContentLoaded", init);
  } else {
    init();
  }

  window.addEventListener("hashchange", init);
})();
