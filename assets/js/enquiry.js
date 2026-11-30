/*
 * Jazila IT Services - enquiry forms
 *
 * The site is hosted on GitHub Pages, which cannot run PHP. Any
 * <form class="enquiry-form"> either:
 *   - opens WhatsApp with a ready-to-send message (submit button), or
 *   - emails the enquiry directly via FormSubmit (button with data-send="email"),
 *     so the visitor never needs a mail app. The first ever submission sends an
 *     activation email to EMAIL_TO; click the link in it once to start receiving.
 *
 * To change where enquiries go, edit the values below.
 */
(function () {
  "use strict";

  var WHATSAPP_NUMBER = "919811150856"; // country code + number, digits only
  var EMAIL_TO = "amir.khan@jazilaitservices.com";
  var EMAIL_ENDPOINT = "https://formsubmit.co/ajax/" + EMAIL_TO;

  function isMobile() {
    return /Android|iPhone|iPad|iPod|Mobile/i.test(navigator.userAgent);
  }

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
      ["country", "Country"],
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
      sendEmail(form, text);
    } else {
      var url = "https://wa.me/" + WHATSAPP_NUMBER + "?text=" + encodeURIComponent(text);
      if (isMobile()) {
        // Same-tab navigation lets the phone hand the link to the WhatsApp app.
        window.location.href = url;
      } else {
        // Note: passing "noopener" makes window.open return null, which used to
        // trigger a second navigation of this page as well. Clear opener instead.
        var win = window.open(url, "_blank");
        if (win) win.opener = null;
        else window.location.href = url;
      }
      setStatus(form, "WhatsApp opened with your enquiry - just press send. We usually reply within working hours.", "success");
    }
  }

  function sendEmail(form, text) {
    var btn = form.querySelector('[data-send="email"]');
    var subject = "Enquiry: " + (value(form, "service") || "IT services") + " - " + value(form, "name");
    var payload = {
      _subject: subject,
      _template: "table",
      _captcha: "false",
      name: value(form, "name"),
      phone: value(form, "phone"),
      email: value(form, "email"),
      city: value(form, "city"),
      country: value(form, "country"),
      service: value(form, "service"),
      budget: value(form, "budget"),
      message: value(form, "message"),
      page: document.title
    };
    if (payload.email) payload._replyto = payload.email;
    if (btn) btn.disabled = true;
    setStatus(form, "Sending your enquiry...", "");
    fetch(EMAIL_ENDPOINT, {
      method: "POST",
      headers: { "Content-Type": "application/json", "Accept": "application/json" },
      body: JSON.stringify(payload)
    })
      .then(function (r) { return r.json().then(function (d) { return { ok: r.ok, d: d }; }); })
      .then(function (res) {
        if (!res.ok || String(res.d.success) !== "true") throw new Error(res.d.message || "failed");
        form.reset();
        setStatus(form, "Thank you! Your enquiry has been sent. We will get back to you shortly.", "success");
      })
      .catch(function () {
        setStatus(form, "Sorry, the email could not be sent. Please use WhatsApp or call +91 98111 50856.", "error");
      })
      .then(function () { if (btn) btn.disabled = false; });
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
