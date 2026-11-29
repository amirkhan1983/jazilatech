/*
 * Jazila IT Services - enquiry forms
 *
 * The site is hosted on GitHub Pages, which cannot run PHP, so forms
 * cannot be posted to a server script. Instead, any <form class="enquiry-form">
 * turns the visitor's details into a ready-to-send WhatsApp message
 * (default) or an email (button with data-send="email").
 *
 * To change where enquiries go, edit the two values below.
 */
(function () {
  "use strict";

  var WHATSAPP_NUMBER = "919811150856"; // country code + number, digits only
  var EMAIL_TO = "amir.khan@jazilaitservices.com";

  function value(form, name) {
    var el = form.querySelector('[name="' + name + '"]');
    return el && el.value ? el.value.trim() : "";
  }

  function buildMessage(form) {
    var lines = ["Hello Jazila IT Services, I have an enquiry."];
    var fields = [
      ["name", "Name"],
      ["phone", "Phone"],
      ["email", "Email"],
      ["city", "City"],
      ["service", "Service"],
      ["budget", "Budget"],
      ["message", "Requirement"]
    ];
    fields.forEach(function (f) {
      var v = value(form, f[0]);
      if (v) lines.push(f[1] + ": " + v);
    });
    lines.push("Page: " + document.title);
    return lines.join("\n");
  }

  function setStatus(form, text, type) {
    var status = form.querySelector(".jz-form-status");
    if (!status) return;
    status.textContent = text;
    status.className = "jz-form-status " + (type || "");
  }

  function validate(form) {
    var ok = true;
    form.querySelectorAll("[required]").forEach(function (el) {
      var empty = !el.value || !el.value.trim();
      el.classList.toggle("is-invalid", empty);
      if (empty) ok = false;
    });
    var phone = form.querySelector('[name="phone"]');
    if (phone && phone.value && !/^[+()\d\s-]{8,16}$/.test(phone.value.trim())) {
      phone.classList.add("is-invalid");
      ok = false;
    }
    var email = form.querySelector('[name="email"]');
    if (email && email.value && !/^[^\s@]+@[^\s@]+\.[^\s@]+$/.test(email.value.trim())) {
      email.classList.add("is-invalid");
      ok = false;
    }
    return ok;
  }

  function send(form, channel) {
    if (!validate(form)) {
      setStatus(form, "Please fill in the highlighted fields.", "error");
      return;
    }
    var text = buildMessage(form);
    if (channel === "email") {
      var subject = "Enquiry: " + (value(form, "service") || "IT services") + " - " + value(form, "name");
      window.location.href = "mailto:" + EMAIL_TO +
        "?subject=" + encodeURIComponent(subject) +
        "&body=" + encodeURIComponent(text);
      setStatus(form, "Your email app should open with the message ready to send.", "success");
    } else {
      var url = "https://wa.me/" + WHATSAPP_NUMBER + "?text=" + encodeURIComponent(text);
      var win = window.open(url, "_blank", "noopener");
      if (!win) window.location.href = url;
      setStatus(form, "WhatsApp opened with your enquiry - just press send. We usually reply within working hours.", "success");
    }
  }

  document.addEventListener("DOMContentLoaded", function () {
    document.querySelectorAll("form.enquiry-form").forEach(function (form) {
      form.addEventListener("submit", function (e) {
        e.preventDefault();
        send(form, "whatsapp");
      });
      form.querySelectorAll('[data-send="email"]').forEach(function (btn) {
        btn.addEventListener("click", function (e) {
          e.preventDefault();
          send(form, "email");
        });
      });
      form.addEventListener("input", function (e) {
        if (e.target.classList) e.target.classList.remove("is-invalid");
      });
    });
  });
})();
