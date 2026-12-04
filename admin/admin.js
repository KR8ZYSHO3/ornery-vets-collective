(function () {
  "use strict";

  var API = "/api/content";
  var PASS_KEY = "ovc-admin-password";

  var loginPanel = document.getElementById("login-panel");
  var editor = document.getElementById("editor");
  var passwordInput = document.getElementById("password");
  var loginError = document.getElementById("login-error");
  var statusEl = document.getElementById("status");
  var eventsEditor = document.getElementById("events-editor");
  var eventTemplate = document.getElementById("event-card-template");

  function getPassword() {
    return sessionStorage.getItem(PASS_KEY) || "";
  }

  function setPassword(value) {
    sessionStorage.setItem(PASS_KEY, value);
  }

  function clearPassword() {
    sessionStorage.removeItem(PASS_KEY);
  }

  function setStatus(message, kind) {
    statusEl.textContent = message || "";
    statusEl.classList.remove("is-ok", "is-error");
    if (kind) statusEl.classList.add(kind);
  }

  function showLogin(message) {
    editor.hidden = true;
    loginPanel.hidden = false;
    if (message) {
      loginError.hidden = false;
      loginError.textContent = message;
    } else {
      loginError.hidden = true;
      loginError.textContent = "";
    }
  }

  function showEditor() {
    loginPanel.hidden = true;
    editor.hidden = false;
  }

  function fillSite(site) {
    site = site || {};
    [
      "facebookUrl",
      "contactEmail",
      "contactPhone",
      "addressLine1",
      "addressLine2",
      "mapsUrl",
      "addressNote",
      "volunteerIntro",
      "volunteerContact",
      "donateIntro",
      "donateUrl",
    ].forEach(function (id) {
      var el = document.getElementById(id);
      if (el) el.value = site[id] || "";
    });
  }

  function readSite() {
    return {
      facebookUrl: document.getElementById("facebookUrl").value.trim(),
      contactEmail: document.getElementById("contactEmail").value.trim(),
      contactPhone: document.getElementById("contactPhone").value.trim(),
      addressLine1: document.getElementById("addressLine1").value.trim(),
      addressLine2: document.getElementById("addressLine2").value.trim(),
      mapsUrl: document.getElementById("mapsUrl").value.trim(),
      addressNote: document.getElementById("addressNote").value.trim(),
      volunteerIntro: document.getElementById("volunteerIntro").value.trim(),
      volunteerContact: document.getElementById("volunteerContact").value.trim(),
      donateIntro: document.getElementById("donateIntro").value.trim(),
      donateUrl: document.getElementById("donateUrl").value.trim(),
    };
  }

  function addEventCard(evt) {
    evt = evt || {};
    var node = eventTemplate.content.firstElementChild.cloneNode(true);
    node.querySelector(".evt-title").value = evt.title || "";
    node.querySelector(".evt-when").value = evt.when || "";
    node.querySelector(".evt-recurring").checked = Boolean(evt.recurring);
    node.querySelector(".evt-start").value = evt.startDate || "";
    node.querySelector(".evt-end").value = evt.endDate || "";
    node.querySelector(".evt-location").value = evt.location || "";
    node.querySelector(".evt-maps").value = evt.mapsUrl || "";
    node.querySelector(".evt-description").value = evt.description || "";
    node.querySelector(".remove-event").addEventListener("click", function () {
      if (eventsEditor.children.length <= 1) {
        setStatus("Keep at least one gathering, or clear its fields.", "is-error");
        return;
      }
      node.remove();
    });
    eventsEditor.appendChild(node);
  }

  function readEvents() {
    return Array.prototype.map.call(eventsEditor.querySelectorAll(".event-card"), function (card) {
      return {
        title: card.querySelector(".evt-title").value.trim(),
        when: card.querySelector(".evt-when").value.trim(),
        recurring: card.querySelector(".evt-recurring").checked,
        startDate: card.querySelector(".evt-start").value.trim(),
        endDate: card.querySelector(".evt-end").value.trim(),
        location: card.querySelector(".evt-location").value.trim(),
        mapsUrl: card.querySelector(".evt-maps").value.trim(),
        description: card.querySelector(".evt-description").value.trim(),
      };
    }).filter(function (evt) {
      return Boolean(evt.title);
    });
  }

  function renderEditor(data) {
    eventsEditor.innerHTML = "";
    var list = (data.events && data.events.events) || [];
    if (!list.length) addEventCard({ recurring: true });
    else list.forEach(addEventCard);
    fillSite(data.site || {});
  }

  function loadContent() {
    return fetch(API, { cache: "no-cache" }).then(function (res) {
      if (!res.ok) throw new Error("Could not load content");
      return res.json();
    });
  }

  function login() {
    var password = passwordInput.value;
    loginError.hidden = true;
    fetch(API, {
      method: "POST",
      headers: { "Content-Type": "application/json" },
      body: JSON.stringify({ action: "login", password: password }),
    })
      .then(function (res) {
        return res.json().then(function (body) {
          return { ok: res.ok, body: body };
        });
      })
      .then(function (result) {
        if (!result.ok) {
          showLogin(result.body.error || "Wrong password.");
          return;
        }
        setPassword(password);
        passwordInput.value = "";
        return loadContent().then(function (data) {
          renderEditor(data);
          showEditor();
          setStatus("Signed in. Edit below, then tap Save changes.", "is-ok");
        });
      })
      .catch(function () {
        showLogin("Could not reach the server. Check your connection.");
      });
  }

  function save() {
    var events = readEvents();
    if (!events.length) {
      setStatus("Add at least one gathering with a title before saving.", "is-error");
      return;
    }
    setStatus("Saving…");
    fetch(API, {
      method: "PUT",
      headers: {
        "Content-Type": "application/json",
        "X-Admin-Password": getPassword(),
      },
      body: JSON.stringify({ events: events, site: readSite() }),
    })
      .then(function (res) {
        return res.json().then(function (body) {
          return { ok: res.ok, status: res.status, body: body };
        });
      })
      .then(function (result) {
        if (result.status === 401) {
          clearPassword();
          showLogin(result.body.error || "Session expired. Sign in again.");
          return;
        }
        if (!result.ok) {
          setStatus(result.body.error || "Save failed.", "is-error");
          return;
        }
        renderEditor(result.body);
        setStatus("Saved. Open the public site to confirm.", "is-ok");
      })
      .catch(function () {
        setStatus("Save failed. Check your connection and try again.", "is-error");
      });
  }

  document.getElementById("login-btn").addEventListener("click", login);
  passwordInput.addEventListener("keydown", function (e) {
    if (e.key === "Enter") login();
  });
  document.getElementById("save-btn").addEventListener("click", save);
  document.getElementById("add-event").addEventListener("click", function () {
    addEventCard({ recurring: true });
  });
  document.getElementById("logout-btn").addEventListener("click", function () {
    clearPassword();
    showLogin();
    setStatus("");
  });

  if (getPassword()) {
    fetch(API, {
      method: "POST",
      headers: { "Content-Type": "application/json" },
      body: JSON.stringify({ action: "login", password: getPassword() }),
    })
      .then(function (res) {
        if (!res.ok) {
          clearPassword();
          showLogin();
          return null;
        }
        return loadContent();
      })
      .then(function (data) {
        if (!data) return;
        renderEditor(data);
        showEditor();
        setStatus("Welcome back.", "is-ok");
      })
      .catch(function () {
        showLogin();
      });
  }
})();
