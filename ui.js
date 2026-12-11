(function () {
  const STORAGE_KEY = "clinic_tokens";

  const form = document.getElementById("booking-form");
  const nameInput = document.getElementById("patient-name");
  const phoneInput = document.getElementById("patient-phone");
  const callNextBtn = document.getElementById("call-next-btn");
  const messageEl = document.getElementById("message");
  const searchForm = document.getElementById("search-form");
  const searchInput = document.getElementById("search-input");
  const clearSearchBtn = document.getElementById("clear-search-btn");
  const tokenListEl = document.getElementById("token-list");

  let searchQuery = "";

  function loadSavedTokens() {
    try {
      const raw = localStorage.getItem(STORAGE_KEY);
      if (!raw) return [];
      const parsed = JSON.parse(raw);
      if (!Array.isArray(parsed)) return [];
      return parsed.filter(function (t) {
        return (
          t &&
          typeof t.token === "number" &&
          typeof t.name === "string" &&
          typeof t.phone === "string" &&
          (t.status === "waiting" || t.status === "called" || t.status === "cancelled")
        );
      });
    } catch (e) {
      return [];
    }
  }

  function saveTokens(tokens) {
    try {
      localStorage.setItem(STORAGE_KEY, JSON.stringify(tokens));
    } catch (e) {
      // Ignore storage errors if storage is unavailable.
    }
  }

  const clinic = createClinic({ tokens: loadSavedTokens() });

  function showMessage(text, isError) {
    messageEl.textContent = text;
    messageEl.className = "message " + (isError ? "is-error" : "is-success");
  }

  function validateBookingInput(name, phone) {
    if (name && /\d/.test(name)) {
      return "Patient name cannot contain numbers.";
    }
    if (phone && !/^\d{11}$/.test(phone)) {
      return "Phone number must be exactly 11 digits with no letters or special characters.";
    }
    return "";
  }

  function render() {
    const tokens = clinic.getTokens();
    tokenListEl.innerHTML = "";

    if (tokens.length === 0) {
      const emptyEl = document.createElement("p");
      emptyEl.className = "empty-message";
      emptyEl.textContent = clinic.getEmptyMessage();
      tokenListEl.appendChild(emptyEl);
      return;
    }

    const filteredTokens = searchQuery
      ? tokens.filter(function (item) {
          return (
            String(item.token) === searchQuery ||
            item.name.toLowerCase().indexOf(searchQuery) !== -1 ||
            item.phone.toLowerCase().indexOf(searchQuery) !== -1
          );
        })
      : tokens;

    if (filteredTokens.length === 0) {
      const noMatchEl = document.createElement("p");
      noMatchEl.className = "empty-message";
      noMatchEl.textContent = "No matching tokens found.";
      tokenListEl.appendChild(noMatchEl);
      return;
    }

    filteredTokens.forEach(function (item) {
      const row = document.createElement("div");
      row.className = "token-item";

      const info = document.createElement("div");
      info.className = "token-info";

      const numEl = document.createElement("span");
      numEl.className = "token-number";
      numEl.textContent = "#" + item.token;

      const nameEl = document.createElement("span");
      nameEl.className = "token-name";
      nameEl.textContent = item.name;

      const phoneEl = document.createElement("span");
      phoneEl.className = "token-phone";
      phoneEl.textContent = item.phone;

      const badge = document.createElement("span");
      badge.className = "badge badge-" + item.status;
      badge.textContent = item.status;

      info.appendChild(numEl);
      info.appendChild(nameEl);
      info.appendChild(phoneEl);
      info.appendChild(badge);
      row.appendChild(info);

      if (item.status === "waiting") {
        const cancelBtn = document.createElement("button");
        cancelBtn.type = "button";
        cancelBtn.className = "btn btn-cancel";
        cancelBtn.textContent = "Cancel";
        cancelBtn.setAttribute("data-token", String(item.token));
        row.appendChild(cancelBtn);
      }

      tokenListEl.appendChild(row);
    });
  }

  form.addEventListener("submit", function (event) {
    event.preventDefault();
    const name = nameInput.value.trim();
    const phone = phoneInput.value.trim();

    const uiError = validateBookingInput(name, phone);
    if (uiError) {
      showMessage(uiError, true);
      return;
    }

    const result = clinic.book({ name: name, phone: phone });
    if (!result.ok) {
      showMessage(result.error, true);
      return;
    }

    saveTokens(clinic.getTokens());
    nameInput.value = "";
    phoneInput.value = "";
    searchInput.value = "";
    searchQuery = "";
    showMessage("Booked token #" + result.token + ".", false);
    render();
  });

  callNextBtn.addEventListener("click", function () {
    const result = clinic.callNext();
    if (!result.ok) {
      showMessage(result.error, true);
      return;
    }

    saveTokens(clinic.getTokens());
    showMessage("Called token #" + result.token + ".", false);
    render();
  });

  searchForm.addEventListener("submit", function (event) {
    event.preventDefault();
    searchQuery = searchInput.value.trim().toLowerCase();
    render();
  });

  clearSearchBtn.addEventListener("click", function () {
    searchInput.value = "";
    searchQuery = "";
    render();
  });

  tokenListEl.addEventListener("click", function (event) {
    const target = event.target;
    if (!target || !target.hasAttribute("data-token")) return;

    const tokenNum = Number(target.getAttribute("data-token"));
    const result = clinic.cancel(tokenNum);
    if (!result.ok) {
      showMessage(result.error, true);
      return;
    }

    saveTokens(clinic.getTokens());
    showMessage("Cancelled token #" + tokenNum + ".", false);
    render();
  });

  render();
})();
