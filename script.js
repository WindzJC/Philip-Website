const qs = (sel, scope = document) => scope.querySelector(sel);
const qsa = (sel, scope = document) => Array.from(scope.querySelectorAll(sel));

qsa("[data-year]").forEach((node) => {
  node.textContent = String(new Date().getFullYear());
});

(() => {
  const btn = qs("[data-menu]");
  const nav = qs("#site-nav");
  if (!btn || !nav) return;

  const close = () => {
    document.body.classList.remove("nav-open");
    btn.setAttribute("aria-expanded", "false");
  };

  const open = () => {
    document.body.classList.add("nav-open");
    btn.setAttribute("aria-expanded", "true");
  };

  btn.addEventListener("click", () => {
    const expanded = btn.getAttribute("aria-expanded") === "true";
    expanded ? close() : open();
  });

  qsa("a", nav).forEach((link) => link.addEventListener("click", close));

  document.addEventListener("keydown", (event) => {
    if (event.key === "Escape") close();
  });

  document.addEventListener("click", (event) => {
    if (!document.body.classList.contains("nav-open")) return;
    if (!event.target.closest(".site-header")) close();
  });

  window.addEventListener("resize", () => {
    if (window.innerWidth > 900) close();
  });
})();

(() => {
  const forms = qsa("[data-form]");
  if (!forms.length) return;

  const validateEmail = (email) => /\S+@\S+\.\S+/.test(email);

  forms.forEach((form) => {
    const status = qs("[data-status]", form);
    const submitBtn = qs("button[type='submit']", form);
    const formType = form.getAttribute("data-form") || "";

    form.addEventListener("submit", async (event) => {
      event.preventDefault();

      const action = form.getAttribute("action") || "";
      if (!action || action.includes("/f/xxxxx")) {
        if (status) status.textContent = "Replace the Formspree endpoint to enable sending.";
        return;
      }

      const requiredFields = qsa("[required]", form);
      const missing = requiredFields.find((field) => !String(field.value || "").trim());
      if (missing) {
        if (status) status.textContent = "Please complete all required fields.";
        missing.focus();
        return;
      }

      const emailInput = qs("input[type='email']", form);
      const email = emailInput ? String(emailInput.value || "").trim() : "";
      if (!validateEmail(email)) {
        if (status) status.textContent = "Please enter a valid email.";
        emailInput?.focus();
        return;
      }

      try {
        form.setAttribute("aria-busy", "true");
        if (submitBtn) submitBtn.disabled = true;
        if (status) status.textContent = "Sending...";

        const response = await fetch(action, {
          method: "POST",
          headers: { Accept: "application/json" },
          body: new FormData(form),
        });

        if (response.ok) {
          form.reset();
          if (status) {
            status.textContent = formType === "newsletter"
              ? "Thanks for subscribing."
              : "Thanks. Your message was sent.";
          }
        } else {
          if (status) status.textContent = "Submission failed. Please try again.";
        }
      } catch (err) {
        if (status) status.textContent = "Unable to send. Please try again.";
      } finally {
        form.setAttribute("aria-busy", "false");
        if (submitBtn) submitBtn.disabled = false;
      }
    });
  });
})();
