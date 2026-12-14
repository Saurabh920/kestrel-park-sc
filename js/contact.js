/* ==========================================================================
   Kestrel Park Sports Club - contact form validation
   The form keeps its HTML5 attributes (required, type="email", minlength,
   pattern), so the browser still checks it if this script does not load.
   When the script runs it switches to custom messages that are:
     - shown next to each field and linked with aria-describedby
     - listed in an error summary at the top that receives focus
     - checked again as the user types once a field has been touched
   Nothing is sent anywhere: this is a static site, so a successful
   submission only shows a confirmation message (no data is stored).
   ========================================================================== */
(function () {
  "use strict";

  document.addEventListener("DOMContentLoaded", function () {
    var form = document.getElementById("contact-form");
    if (!form) return;

    form.noValidate = true; // use our accessible messages instead of browser bubbles

    var summary = document.getElementById("error-summary");
    var summaryList = summary.querySelector("ul");
    var success = document.getElementById("form-success");
    var message = form.elements.message;
    var counter = document.getElementById("message-count");
    var MAX = 500;

    var namePattern = /^[A-Za-zÀ-ɏ' .-]{2,60}$/;
    var emailPattern = /^[^\s@]+@[^\s@]+\.[A-Za-z]{2,}$/;

    function phoneDigits(value) {
      return value.replace(/[\s()-]/g, "");
    }

    // Each rule returns an error message, or "" when the value is valid
    var rules = {
      fullname: function (v) {
        if (!v.trim()) return "Enter your full name.";
        if (!namePattern.test(v.trim())) return "Name can only use letters, spaces, hyphens and apostrophes (2 to 60 characters).";
        return "";
      },
      email: function (v) {
        if (!v.trim()) return "Enter your email address.";
        if (!emailPattern.test(v.trim())) return "Enter an email address in the format name@example.com.";
        return "";
      },
      phone: function (v) {
        var wantsCall = form.elements.contactMethod.value === "phone";
        if (!v.trim()) return wantsCall ? "Enter a phone number so we can call you back." : "";
        var d = phoneDigits(v);
        if (!/^(?:\+61|0)[2-478]\d{8}$/.test(d)) return "Enter an Australian number, for example 0412 345 678 or 02 9876 5432.";
        return "";
      },
      enquiry: function (v) {
        return v ? "" : "Choose what your enquiry is about.";
      },
      message: function (v) {
        var len = v.trim().length;
        if (!len) return "Enter your message.";
        if (len < 20) return "Your message needs at least 20 characters (" + len + " so far).";
        if (len > MAX) return "Your message is " + (len - MAX) + " characters too long.";
        return "";
      },
      consent: function () {
        return form.elements.consent.checked ? "" : "Tick the box to agree to the privacy statement.";
      }
    };

    var labels = {
      fullname: "Full name", email: "Email address", phone: "Phone number",
      enquiry: "Enquiry type", message: "Message", consent: "Privacy consent"
    };

    var touched = {};

    function fieldWrap(name) {
      return document.getElementById("field-" + name);
    }

    function check(name) {
      var el = form.elements[name];
      var value = el.type === "checkbox" ? "" : el.value;
      var error = rules[name](value);
      var wrap = fieldWrap(name);
      var out = document.getElementById(name + "-error");
      out.textContent = error;
      wrap.classList.toggle("has-error", !!error);
      wrap.classList.toggle("is-valid", !error && (el.type === "checkbox" ? el.checked : !!value.trim()));
      el.setAttribute("aria-invalid", error ? "true" : "false");
      return error;
    }

    // Validate a field when the user leaves it, then live while they fix it
    Object.keys(rules).forEach(function (name) {
      var el = form.elements[name];
      el.addEventListener("blur", function () {
        touched[name] = true;
        check(name);
      });
      el.addEventListener(el.tagName === "SELECT" || el.type === "checkbox" ? "change" : "input", function () {
        if (touched[name]) check(name);
      });
    });

    // Choosing "Phone" makes the phone number required, so re-check it
    Array.prototype.forEach.call(form.elements.contactMethod, function (radio) {
      radio.addEventListener("change", function () {
        var phone = form.elements.phone;
        var needed = form.elements.contactMethod.value === "phone";
        phone.required = needed;
        document.getElementById("phone-req").hidden = !needed;
        document.getElementById("phone-optional").hidden = needed;
        if (touched.phone || needed) check("phone");
      });
    });

    // Live character counter for the message box
    function updateCounter() {
      var len = message.value.length;
      counter.textContent = len + " / " + MAX + " characters";
      counter.classList.toggle("is-over", len > MAX);
    }
    message.addEventListener("input", updateCounter);
    updateCounter();

    form.addEventListener("submit", function (event) {
      event.preventDefault();
      var errors = [];
      Object.keys(rules).forEach(function (name) {
        touched[name] = true;
        var error = check(name);
        if (error) errors.push({ name: name, error: error });
      });

      summaryList.innerHTML = "";
      if (errors.length) {
        errors.forEach(function (item) {
          var li = document.createElement("li");
          var a = document.createElement("a");
          a.href = "#" + form.elements[item.name].id;
          a.textContent = labels[item.name] + ": " + item.error;
          a.addEventListener("click", function (e) {
            e.preventDefault();
            form.elements[item.name].focus();
          });
          li.appendChild(a);
          summaryList.appendChild(li);
        });
        summary.querySelector("h2").textContent =
          errors.length === 1 ? "There is 1 problem with your message" : "There are " + errors.length + " problems with your message";
        summary.hidden = false;
        summary.focus();
        return;
      }

      // Success: no data leaves the browser on this static site
      summary.hidden = true;
      var first = form.elements.fullname.value.trim().split(" ")[0];
      document.getElementById("success-name").textContent = first;
      document.getElementById("success-email").textContent = form.elements.email.value.trim();
      form.hidden = true;
      success.hidden = false;
      success.querySelector("h2").focus();
    });

    document.getElementById("send-another").addEventListener("click", function () {
      form.reset();
      touched = {};
      Object.keys(rules).forEach(function (name) {
        fieldWrap(name).classList.remove("has-error", "is-valid");
        document.getElementById(name + "-error").textContent = "";
        form.elements[name].removeAttribute("aria-invalid");
      });
      document.getElementById("phone-req").hidden = true;
      document.getElementById("phone-optional").hidden = false;
      updateCounter();
      success.hidden = true;
      form.hidden = false;
      form.elements.fullname.focus();
    });

    form.addEventListener("reset", function () {
      window.setTimeout(function () {
        summary.hidden = true;
        touched = {};
        Object.keys(rules).forEach(function (name) {
          fieldWrap(name).classList.remove("has-error", "is-valid");
          document.getElementById(name + "-error").textContent = "";
          form.elements[name].removeAttribute("aria-invalid");
        });
        updateCounter();
      }, 0);
    });
  });
})();
