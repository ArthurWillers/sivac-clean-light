(() => {
  const DEFAULTS = {
    enabled: true,
    enableCss: true,
    enableFileDrop: true,
    enableSearchSelect: true,
    enableHoursGuard: true,
  };

  let settings = { ...DEFAULTS };
  let domInitialized = false;
  const CSS_LINK_ID = "sv-clean-css";

  const syncCss = (active) => {
    const existing = document.getElementById(CSS_LINK_ID);
    if (active) {
      if (existing) return;
      const link = document.createElement("link");
      link.id = CSS_LINK_ID;
      link.rel = "stylesheet";
      link.href = chrome.runtime.getURL("sivac.css");
      (document.head || document.documentElement).appendChild(link);
    } else if (existing) {
      existing.remove();
    }
  };

  // 1. Prevent negative hours on #id_horas
  const enhanceHoursGuard = () => {
    const horas = document.querySelector('input[name="horas"], #id_horas');
    if (!horas || horas.dataset.svHoursEnhanced) return;
    horas.dataset.svHoursEnhanced = "1";
    horas.setAttribute("min", "1");
    horas.setAttribute("step", "1");
    horas.addEventListener("keydown", (e) => {
      if (e.key === "-" || e.key === "e" || e.key === "E") e.preventDefault();
    });
    horas.addEventListener("input", () => {
      if (horas.value !== "" && Number(horas.value) < 0) {
        horas.value = Math.abs(Number(horas.value)) || "";
      }
    });
  };

  // 2. Drag & drop zone for file input
  const enhanceFileDrop = () => {
    const fileInput = document.querySelector('input[type="file"]');
    if (!fileInput || fileInput.dataset.svEnhanced) return;
    fileInput.dataset.svEnhanced = "1";
    const zone = document.createElement("div");
    zone.className = "sv-dropzone";
    zone.innerHTML = `
      <div class="sv-dropzone-title">Arraste o certificado aqui ou <span>clique para selecionar</span></div>
      <div class="sv-dropzone-file">Nenhum arquivo selecionado</div>
      <button type="button" class="sv-dropzone-clear">Remover arquivo</button>
    `;
    const fileLabel = zone.querySelector(".sv-dropzone-file");
    const clearBtn = zone.querySelector(".sv-dropzone-clear");

    clearBtn.addEventListener("click", (e) => {
      e.preventDefault();
      e.stopPropagation();
      fileInput.value = "";
      fileInput.dispatchEvent(new Event("change", { bubbles: true }));
    });

    const updateLabel = () => {
      const f = fileInput.files?.[0];
      if (f) {
        const mb = (f.size / (1024 * 1024)).toFixed(2);
        fileLabel.textContent = `${f.name} (${mb} MB)`;
        zone.classList.add("has-file");
      } else {
        fileLabel.textContent = "Nenhum arquivo selecionado";
        zone.classList.remove("has-file");
      }
    };

    fileInput.classList.add("sv-hidden-file");
    fileInput.parentNode.insertBefore(zone, fileInput);
    zone.appendChild(fileInput);

    zone.addEventListener("click", (e) => {
      if (e.target !== fileInput) fileInput.click();
    });
    fileInput.addEventListener("change", updateLabel);

    ["dragenter", "dragover"].forEach((ev) =>
      zone.addEventListener(ev, (e) => {
        e.preventDefault();
        e.stopPropagation();
        zone.classList.add("is-dragover");
      }),
    );
    ["dragleave", "drop"].forEach((ev) =>
      zone.addEventListener(ev, (e) => {
        e.preventDefault();
        e.stopPropagation();
        zone.classList.remove("is-dragover");
      }),
    );
    zone.addEventListener("drop", (e) => {
      const files = e.dataTransfer?.files;
      if (files && files.length > 0) {
        const dt = new DataTransfer();
        dt.items.add(files[0]);
        fileInput.files = dt.files;
        fileInput.dispatchEvent(new Event("change", { bubbles: true }));
      }
    });
  };

  // 3. Searchable, wrapped custom select for #id_categoria
  const enhanceSearchSelect = () => {
    const select = document.querySelector("#id_categoria, select[name='categoria']");
    if (!select || select.dataset.svEnhanced) return;
    select.dataset.svEnhanced = "1";
    select.classList.add("sv-hidden-select");

    const wrapper = document.createElement("div");
    wrapper.className = "sv-select";

    const trigger = document.createElement("button");
    trigger.type = "button";
    trigger.className = "sv-select-trigger";

    const menu = document.createElement("div");
    menu.className = "sv-select-menu";

    const search = document.createElement("input");
    search.type = "text";
    search.className = "sv-select-search";
    search.placeholder = "Filtrar categoria...";

    const list = document.createElement("div");
    list.className = "sv-select-list";

    const syncTrigger = () => {
      const opt = select.options[select.selectedIndex];
      trigger.textContent = opt && opt.value ? opt.text : "Selecione uma categoria...";
      trigger.classList.toggle("is-placeholder", !opt || !opt.value);
    };

    const renderOptions = (query = "") => {
      const q = query.trim().toLowerCase();
      list.innerHTML = "";
      Array.from(select.options).forEach((opt, idx) => {
        if (!opt.value) return;
        if (q && !opt.text.toLowerCase().includes(q)) return;
        const item = document.createElement("button");
        item.type = "button";
        item.className = "sv-select-option" + (idx === select.selectedIndex ? " is-selected" : "");
        item.textContent = opt.text;
        item.addEventListener("click", () => {
          select.selectedIndex = idx;
          select.dispatchEvent(new Event("change", { bubbles: true }));
          syncTrigger();
          wrapper.classList.remove("is-open");
        });
        list.appendChild(item);
      });
      if (!list.children.length) {
        const empty = document.createElement("div");
        empty.className = "sv-select-empty";
        empty.textContent = "Nenhuma categoria encontrada";
        list.appendChild(empty);
      }
    };

    trigger.addEventListener("click", () => {
      const opening = !wrapper.classList.contains("is-open");
      wrapper.classList.toggle("is-open", opening);
      if (opening) {
        search.value = "";
        renderOptions();
        setTimeout(() => search.focus(), 0);
      }
    });

    search.addEventListener("input", () => renderOptions(search.value));
    document.addEventListener("click", (e) => {
      if (!wrapper.contains(e.target)) wrapper.classList.remove("is-open");
    });

    menu.appendChild(search);
    menu.appendChild(list);
    wrapper.appendChild(trigger);
    wrapper.appendChild(menu);
    select.parentNode.insertBefore(wrapper, select.nextSibling);
    syncTrigger();
  };

  const runEnhancers = () => {
    if (!settings.enabled) return;
    if (settings.enableHoursGuard) enhanceHoursGuard();
    if (settings.enableFileDrop) enhanceFileDrop();
    if (settings.enableSearchSelect) enhanceSearchSelect();
  };

  const onDomReady = () => {
    if (domInitialized) return;
    domInitialized = true;
    syncCss(settings.enabled && settings.enableCss);
    runEnhancers();
  };

  const bootstrap = () => {
    syncCss(settings.enabled && settings.enableCss);
    if (document.readyState === "loading") {
      document.addEventListener("DOMContentLoaded", onDomReady, { once: true });
    } else {
      onDomReady();
    }
  };

  if (typeof chrome !== "undefined" && chrome.storage?.local) {
    chrome.storage.local.get(DEFAULTS, (stored) => {
      settings = { ...DEFAULTS, ...stored };
      bootstrap();
    });

    chrome.storage.onChanged.addListener((changes, area) => {
      if (area !== "local") return;
      for (const [key, change] of Object.entries(changes)) {
        settings[key] = change.newValue;
      }
      syncCss(settings.enabled && settings.enableCss);
      if (domInitialized) runEnhancers();
    });
  } else {
    bootstrap();
  }
})();
