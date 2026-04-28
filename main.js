document.addEventListener("DOMContentLoaded", () => {
  const translations = {
    es: {
      home: "Inicio",
      rooms: "Habitaciones",
      events: "Eventos",
      restaurant: "Restaurante",
      services: "Servicios",
      reservation: "Inicia sesión/Regístrate",
      language: "Idioma"
    },
    en: {
      home: "Home",
      rooms: "Rooms",
      events: "Events",
      restaurant: "Restaurant",
      services: "Services",
      reservation: "Sign in/Register",
      language: "Language"
    }
  };

  const preferredLanguage =
    localStorage.getItem("solay-language") ||
    document.documentElement.lang ||
    "es";

  const switchers = document.querySelectorAll("[data-lang-switcher]");
  const dropdownTriggers = document.querySelectorAll(".dropdown-trigger");
  const sidenavs = document.querySelectorAll(".sidenav");

  if (window.M) {
    M.Dropdown.init(dropdownTriggers, {
      alignment: "right",
      constrainWidth: false,
      coverTrigger: false,
      closeOnClick: false
    });

    M.Sidenav.init(sidenavs, {
      edge: "right"
    });
  }

  const applyLanguage = (language) => {
    document.documentElement.lang = language;
    localStorage.setItem("solay-language", language);

    document.querySelectorAll("[data-i18n]").forEach((el) => {
      const key = el.dataset.i18n;
      if (translations[language]?.[key]) {
        el.textContent = translations[language][key];
      }
    });

    switchers.forEach((switcher) => {
      const label = switcher.querySelector("[data-lang-current]");
      const options = switcher.querySelectorAll("[data-lang-option]");

      if (label) label.textContent = language.toUpperCase();

      options.forEach((option) => {
        const isSelected = option.dataset.langOption === language;
        option.classList.toggle("is-selected", isSelected);
        option.setAttribute("aria-pressed", String(isSelected));
      });
    });
  };

  const closeInteractiveMenus = (sourceOption) => {
    if (!window.M) return;

    dropdownTriggers.forEach((trigger) => {
      const instance = M.Dropdown.getInstance(trigger);
      if (instance) instance.close();
    });

    const parentSidenav = sourceOption.closest(".sidenav");
    if (parentSidenav) {
      const instance = M.Sidenav.getInstance(parentSidenav);
      if (instance) instance.close();
    }
  };

  applyLanguage(preferredLanguage);

  switchers.forEach((switcher) => {
    switcher.querySelectorAll("[data-lang-option]").forEach((option) => {
      option.addEventListener("click", () => {
        applyLanguage(option.dataset.langOption || "es");
        closeInteractiveMenus(option);
      });
    });
  });

  const dateElems = document.querySelectorAll(".datepicker");
  const meses = ["ENE", "FEB", "MAR", "ABR", "MAY", "JUN", "JUL", "AGO", "SEP", "OCT", "NOV", "DIC"];

  const formatShort = (d) =>
    `${String(d.getDate()).padStart(2, "0")} ${meses[d.getMonth()]} ${d.getFullYear()}`;

  let checkinDate = null;
  let checkoutDate = null;

  const checkinInput = document.getElementById("checkin");
  const checkoutInput = document.getElementById("checkout");

  const toDateOnly = (d) =>
    new Date(d.getFullYear(), d.getMonth(), d.getDate());

  if (window.M) {
    M.Datepicker.init(dateElems, {
      format: "dd mmmm, yyyy",
      autoClose: true,
      minDate: new Date(),
      i18n: {
        cancel: "Cancelar",
        clear: "Limpiar",
        done: "Aceptar"
      },
      onSelect(date) {
        const selected = toDateOnly(date);

        if (this.el.id === "checkin") {
          checkinDate = selected;
          this.el.value = formatShort(date);

          if (checkoutDate && checkoutDate <= checkinDate) {
            checkoutDate = null;
            if (checkoutInput) checkoutInput.value = "";
          }
        }

        if (this.el.id === "checkout") {
          if (checkinDate && selected <= checkinDate) {
            if (window.M) {
              M.toast({ html: "La salida debe ser después de la entrada" });
            }
            this.el.value = "";
            return;
          }

          checkoutDate = selected;
          this.el.value = formatShort(date);
        }
      }
    });
  }

 document.querySelectorAll(".filter-box").forEach((box) => {
  const header = box.querySelector(".filter-header");
  if (!header) return;

  header.addEventListener("click", (e) => {
    e.stopPropagation();

    // cerrar todos los demás
    document.querySelectorAll(".filter-box").forEach((other) => {
      if (other !== box) {
        other.classList.remove("active");
      }
    });

    // abrir/cerrar el actual
    box.classList.toggle("active");
  });
});

// cerrar al hacer click fuera
document.addEventListener("click", () => {
  document.querySelectorAll(".filter-box").forEach((box) => {
    box.classList.remove("active");
  });
});

  document.querySelectorAll(".room-card img").forEach((img) => {
    img.addEventListener("click", () => {
      img.classList.toggle("zoom");
    });
  });

  document.querySelectorAll(".booking-btn").forEach((btn) => {
    btn.addEventListener("click", () => {
      document.querySelectorAll(".booking-btn").forEach((b) => b.classList.remove("active"));
      btn.classList.add("active");
    });
  });

  const filterButtons = document.querySelectorAll(".gallery-filters span");
  const images = document.querySelectorAll(".gallery-grid img");
  const toggleBtn = document.getElementById("toggleGallery");

  let visibleCount = 4;
  let currentFilter = "all";

  function getFilteredImages() {
    return Array.from(images).filter((img) => {
      return currentFilter === "all" || img.dataset.category === currentFilter;
    });
  }

  function updateGallery() {
    if (!toggleBtn || !images.length) return;

    const filtered = getFilteredImages();

    images.forEach((img) => {
      img.style.display = "none";
    });

    filtered.slice(0, visibleCount).forEach((img) => {
      img.style.display = "block";
    });

    toggleBtn.textContent = visibleCount >= filtered.length ? "VER MENOS" : "VER MÁS";
    toggleBtn.style.display = filtered.length ? "inline-block" : "none";
  }

  if (filterButtons.length && images.length && toggleBtn) {
    filterButtons.forEach((btn) => {
      btn.addEventListener("click", () => {
        filterButtons.forEach((b) => b.classList.remove("active"));
        btn.classList.add("active");

        currentFilter = btn.dataset.filter;
        visibleCount = 4;
        updateGallery();
      });
    });

    toggleBtn.addEventListener("click", () => {
      const filtered = getFilteredImages();

      if (visibleCount >= filtered.length) {
        visibleCount = 4;
      } else {
        visibleCount += 4;
      }

      updateGallery();
    });

    updateGallery();
  }

  const password = document.getElementById("password");
  const repeatPassword = document.getElementById("repeat-password");
  const passwordWarning = document.getElementById("password-warning");
  const registerBtn = document.getElementById("register-btn");

  const fullName = document.getElementById("full-name");
  const documentType = document.getElementById("document-type");
  const documentNumber = document.getElementById("document-number");
  const email = document.getElementById("email");
  const phone = document.getElementById("phone");
  const country = document.getElementById("country");

  function validatePasswords() {
    if (!password || !repeatPassword || !passwordWarning) return true;

    const pass1 = password.value.trim();
    const pass2 = repeatPassword.value.trim();

    if (pass1 && pass2 && pass1 !== pass2) {
      passwordWarning.classList.add("show");
      return false;
    }

    passwordWarning.classList.remove("show");
    return true;
  }

  if (password && repeatPassword) {
    password.addEventListener("input", validatePasswords);
    repeatPassword.addEventListener("input", validatePasswords);
  }

  if (registerBtn) {
    registerBtn.addEventListener("click", (e) => {
      e.preventDefault();

      const requiredFields = [
        fullName,
        documentType,
        documentNumber,
        email,
        phone,
        country,
        password,
        repeatPassword
      ];

      let valid = true;

      requiredFields.forEach((field) => {
        if (!field) return;

        const value = (field.value || "").trim();
        if (!value) {
          field.reportValidity?.();
          valid = false;
        }
      });

      if (!validatePasswords()) {
        valid = false;
      }

      if (!valid) return;

      const message = `Hola, quiero registrarme en HOTEL SOLAY INN.

Nombre completo: ${fullName.value}
Tipo de documento: ${documentType.value}
Número de documento: ${documentNumber.value}
Correo: ${email.value || "No proporcionado"}
Celular: ${phone.value}
País: ${country.value}

Registro realizado correctamente.`;

      const whatsappURL = `https://wa.me/51994924726?text=${encodeURIComponent(message)}`;
      window.open(whatsappURL, "_blank");
    });
  }
});