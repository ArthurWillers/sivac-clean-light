(() => {
  const DEFAULTS = {
    enabled: true,
    enableCss: true,
    enableFileDrop: true,
    enableSearchSelect: true,
    enableHoursGuard: true,
    enableHideStudent: true,
    enableListTools: true,
    enableDashboard: true,
    enableFormHelpers: true,
    enableExtras: true,
  };

  let settings = { ...DEFAULTS };
  let domInitialized = false;
  const CSS_LINK_ID = "sv-clean-css";

  const syncCss = (active) => {
    const existing = document.getElementById(CSS_LINK_ID);
    if (active) {
      if (existing) return;
      let node;
      // Userscript build inlines the stylesheet as SV_INLINE_CSS.
      if (typeof SV_INLINE_CSS === "string") {
        node = document.createElement("style");
        node.textContent = SV_INLINE_CSS;
      } else {
        node = document.createElement("link");
        node.rel = "stylesheet";
        node.href = chrome.runtime.getURL("sivac.css");
      }
      node.id = CSS_LINK_ID;
      (document.head || document.documentElement).appendChild(node);
    } else if (existing) {
      existing.remove();
    }
  };

  // Helpers
  const norm = (s) =>
    (s || "")
      .normalize("NFD")
      .replace(/[\u0300-\u036f]/g, "")
      .replace(/\s+/g, " ")
      .toLowerCase()
      .trim();
  const num = (s) => {
    const raw = String(s || "").replace(/\s+/g, "");
    const normalized = raw.includes(",") ? raw.replace(/\./g, "").replace(",", ".") : raw;
    const m = normalized.match(/-?\d+(\.\d+)?/);
    return m ? Number(m[0]) : NaN;
  };
  const el = (tag, cls, text) => {
    const n = document.createElement(tag);
    if (cls) n.className = cls;
    if (text != null) n.textContent = text;
    return n;
  };
  const fmtH = (h) => (!Number.isFinite(h) ? "—" : `${Number.isInteger(h) ? h : h.toFixed(1).replace(".", ",")}h`);
  const path = () => location.pathname.replace(/\/*$/, "/");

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
    const acceptsFile = (file) => {
      const accept = (fileInput.getAttribute("accept") || "").trim();
      if (!accept) return true;
      const name = file.name.toLowerCase();
      return accept
        .split(",")
        .map((tok) => tok.trim().toLowerCase())
        .filter(Boolean)
        .some((tok) =>
          tok.startsWith(".") ? name.endsWith(tok) : tok.endsWith("/*") ? file.type.startsWith(tok.slice(0, -1)) : file.type === tok,
        );
    };

    zone.addEventListener("drop", (e) => {
      const files = e.dataTransfer?.files;
      if (files && files.length > 0) {
        if (!acceptsFile(files[0])) {
          fileLabel.textContent = `Arquivo não aceito: ${files[0].name}`;
          zone.classList.add("sv-dropzone-error");
          setTimeout(() => {
            zone.classList.remove("sv-dropzone-error");
            updateLabel();
          }, 3000);
          return;
        }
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
    trigger.setAttribute("aria-haspopup", "listbox");
    trigger.setAttribute("aria-expanded", "false");

    const menu = document.createElement("div");
    menu.className = "sv-select-menu";

    const search = document.createElement("input");
    search.type = "text";
    search.className = "sv-select-search";
    search.placeholder = "Filtrar categoria...";
    search.setAttribute("aria-label", "Filtrar categoria");

    const list = document.createElement("div");
    list.className = "sv-select-list";
    list.id = "sv-categoria-listbox";
    list.setAttribute("role", "listbox");
    trigger.setAttribute("aria-controls", list.id);

    const setOpen = (open) => {
      wrapper.classList.toggle("is-open", open);
      trigger.setAttribute("aria-expanded", String(open));
    };

    const syncTrigger = () => {
      const opt = select.options[select.selectedIndex];
      trigger.textContent = opt && opt.value ? opt.text : "Selecione uma categoria...";
      trigger.classList.toggle("is-placeholder", !opt || !opt.value);
    };

    const renderOptions = (query = "") => {
      const q = norm(query);
      list.innerHTML = "";
      Array.from(select.options).forEach((opt, idx) => {
        if (!opt.value || opt.disabled) return;
        if (q && !norm(opt.text).includes(q)) return;
        const item = document.createElement("button");
        item.type = "button";
        item.setAttribute("role", "option");
        item.setAttribute("aria-selected", String(idx === select.selectedIndex));
        item.className = "sv-select-option" + (idx === select.selectedIndex ? " is-selected" : "");
        item.textContent = opt.text;
        item.addEventListener("click", () => {
          select.selectedIndex = idx;
          select.dispatchEvent(new Event("change", { bubbles: true }));
          syncTrigger();
          setOpen(false);
          trigger.focus();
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
      setOpen(opening);
      if (opening) {
        search.value = "";
        renderOptions();
        setTimeout(() => search.focus(), 0);
      }
    });

    trigger.addEventListener("keydown", (e) => {
      if ((e.key === "ArrowDown" || e.key === "ArrowUp") && !wrapper.classList.contains("is-open")) {
        e.preventDefault();
        trigger.click();
      }
    });

    search.addEventListener("input", () => renderOptions(search.value));
    search.addEventListener("keydown", (e) => {
      if (e.key === "Enter") {
        e.preventDefault();
      } else if (e.key === "ArrowDown") {
        const first = list.querySelector(".sv-select-option");
        if (first) {
          e.preventDefault();
          first.focus();
        }
      } else if (e.key === "Escape") {
        e.preventDefault();
        setOpen(false);
        trigger.focus();
      }
    });
    list.addEventListener("keydown", (e) => {
      const items = Array.from(list.querySelectorAll(".sv-select-option"));
      const idx = items.indexOf(document.activeElement);
      if (e.key === "ArrowDown" || e.key === "ArrowUp") {
        e.preventDefault();
        const next = e.key === "ArrowDown" ? Math.min(items.length - 1, idx + 1) : Math.max(0, idx - 1);
        (items[next] || items[0])?.focus();
      } else if (e.key === "Home") {
        e.preventDefault();
        items[0]?.focus();
      } else if (e.key === "End") {
        e.preventDefault();
        items[items.length - 1]?.focus();
      } else if (e.key === "Escape") {
        e.preventDefault();
        setOpen(false);
        trigger.focus();
      }
    });
    select.addEventListener("change", syncTrigger);
    document.addEventListener("click", (e) => {
      if (!wrapper.contains(e.target)) setOpen(false);
    });

    menu.appendChild(search);
    menu.appendChild(list);
    wrapper.appendChild(trigger);
    wrapper.appendChild(menu);
    select.parentNode.insertBefore(wrapper, select.nextSibling);
    syncTrigger();
  };

  // 4. Hide "Estudante" column on the activities list (it's always the logged user)
  const enhanceHideStudent = () => {
    const th = document.querySelector("#submit_autor")?.closest("th");
    if (!th || th.dataset.svHidden) return;
    const table = th.closest("table");
    if (!table) return;
    const idx = th.cellIndex;
    const rows = Array.from(table.querySelectorAll("tr.elementos_tabela"));
    if (!rows.length) return;
    // Only hide when every row has the same student (staff views list many students).
    const names = new Set(rows.map((tr) => norm(tr.cells[idx]?.textContent)));
    if (names.size > 1) return;
    th.dataset.svHidden = "1";
    table.querySelectorAll("tr").forEach((tr) => tr.cells[idx]?.classList.add("sv-col-hidden"));
  };

  // 5. Activities list: safe search, status filter, summary, clickable rows
  const STATUS = [
    { key: "pendente", label: "Em análise" },
    { key: "aprovado", label: "Aprovadas" },
    { key: "recusado", label: "Recusadas" },
    { key: "erro", label: "Com erro" },
  ];

  const enhanceListTools = () => {
    const search = document.getElementById("barra_pesquisa");
    if (!search || search.dataset.svEnhanced) return;
    const rows = Array.from(document.querySelectorAll("tr.elementos_tabela"));
    const table = rows[0]?.closest("table") || document.querySelector(".px-sm-3 table");
    if (!table) return;

    // Replace the original input: site's handler runs eval() on what you type.
    const fresh = search.cloneNode(false);
    fresh.removeAttribute("onkeyup");
    fresh.removeAttribute("oninput");
    Array.from(fresh.attributes).forEach((attr) => {
      if (/^on/i.test(attr.name)) fresh.removeAttribute(attr.name);
    });
    fresh.dataset.svEnhanced = "1";
    fresh.value = "";
    fresh.placeholder = "Buscar por título, data ou situação…  (atalho: /)";
    search.replaceWith(fresh);

    const data = rows.map((tr) => {
      const link = tr.querySelector("a[href]");
      const badge = tr.querySelector("[class*='situacao_']");
      const statusKey = badge ? (badge.className.match(/situacao_(\w+)/) || [])[1] : null;
      const hoursCell = tr.querySelector("td.form-horas");
      const text = norm(
        Array.from(tr.cells)
          .filter((c) => !c.classList.contains("sv-col-hidden"))
          .map((c) => c.textContent)
          .join(" "),
      );
      return { tr, link, statusKey, hours: num(hoursCell?.textContent) || 0, text };
    });

    // Summary bar
    const bar = el("div", "sv-summary");
    const count = el("span", "sv-summary-count");
    bar.appendChild(count);
    let activeStatus = null;
    const chips = [];
    STATUS.forEach(({ key, label }) => {
      const items = data.filter((d) => d.statusKey === key);
      if (!items.length) return;
      const hours = items.reduce((s, d) => s + d.hours, 0);
      const chip = el("button", `sv-chip sv-chip-${key}`);
      chip.type = "button";
      chip.dataset.key = key;
      chip.title = "Clique para filtrar";
      chip.append(el("b", null, String(items.length)), ` ${label} · ${fmtH(hours)}`);
      chip.addEventListener("click", () => {
        activeStatus = activeStatus === key ? null : key;
        chips.forEach((c) => c.classList.toggle("is-active", c.dataset.key === activeStatus));
        apply();
      });
      chips.push(chip);
      bar.appendChild(chip);
    });
    (fresh.closest(".div_barra_pesquisa") || fresh).after(bar);

    // Empty state row
    const colCount = table.querySelector("tr")?.cells.length || 6;
    const emptyRow = el("tr", "sv-empty-row");
    const emptyCell = el("td", null, rows.length ? "Nenhuma atividade encontrada." : "Você ainda não cadastrou atividades.");
    emptyCell.colSpan = colCount;
    emptyRow.appendChild(emptyCell);
    (rows[0]?.parentNode || table.tBodies[0] || table).appendChild(emptyRow);

    const apply = () => {
      const terms = norm(fresh.value).split(" ").filter(Boolean);
      let shown = 0;
      let shownHours = 0;
      data.forEach((d) => {
        const ok =
          (!activeStatus || d.statusKey === activeStatus) && terms.every((t) => d.text.includes(t));
        d.tr.style.display = ok ? "" : "none";
        if (ok) {
          shown++;
          shownHours += d.hours;
        }
      });
      emptyRow.style.display = shown ? "none" : "";
      count.textContent =
        shown === data.length
          ? `${data.length} atividade${data.length === 1 ? "" : "s"} · ${fmtH(shownHours)}`
          : `Mostrando ${shown} de ${data.length} · ${fmtH(shownHours)}`;
    };

    ["input", "keyup", "keydown", "search", "change"].forEach((ev) =>
      fresh.addEventListener(ev, (e) => {
        e.stopPropagation(); // keep any delegated site handler away
        if (ev === "keydown" && e.key === "Escape") fresh.value = "";
        if (ev !== "keydown") apply();
      }),
    );
    document.addEventListener("keydown", (e) => {
      if (e.key !== "/" || e.ctrlKey || e.metaKey || e.altKey) return;
      const t = e.target;
      if (t.isContentEditable || /^(input|textarea|select)$/i.test(t.tagName)) return;
      e.preventDefault();
      fresh.focus();
    });

    // Whole row opens the activity
    data.forEach(({ tr, link }) => {
      if (!link) return;
      tr.classList.add("sv-row-link");
      tr.addEventListener("click", (e) => {
        if (e.target.closest("a, button, input")) return;
        if (window.getSelection()?.toString()) return;
        if (e.ctrlKey || e.metaKey) window.open(link.href, "_blank");
        else location.href = link.href;
      });
    });

    apply();
  };

  // Category table parser (dashboard): Map<normalized name, {validada, limite}>
  const parseCategoryTable = (root) => {
    const map = new Map();
    root.querySelectorAll(".card .table tr").forEach((tr) => {
      const tds = tr.querySelectorAll("td");
      if (tds.length < 3) return;
      map.set(norm(tds[0].textContent), {
        validada: num(tds[1].textContent) || 0,
        limite: num(tds[2].textContent),
      });
    });
    return map;
  };

  // 6. Dashboard: progress bars and projection with hours under review
  const enhanceDashboard = () => {
    if (!document.querySelector(".pricing-card-title") || document.body.dataset.svDash) return;
    document.body.dataset.svDash = "1";

    const cards = {};
    document.querySelectorAll(".card").forEach((card) => {
      const head = card.querySelector(".card-header");
      const value = card.querySelector(".pricing-card-title");
      if (head && value) {
        cards[norm(head.textContent)] = {
          card,
          value: num(value.textContent),
          body: card.querySelector(".card-body"),
          text: (card.querySelector(".card-body p")?.textContent || "").replace(/\s+/g, " ").trim(),
        };
      }
    });

    const progress = cards["progresso"];
    const val = cards["horas validadas"];
    const pend = cards["horas pendentes"];
    const anal = cards["horas em analise"];
    const validadas = val?.value;
    const analise = anal?.value || 0;
    const reqMatch = val?.text.match(/(\d+)\s*horas/);
    const required = reqMatch ? Number(reqMatch[1]) : NaN;
    const oldRow = progress?.card.closest(".row");

    // Rebuild the 4 uneven cards as one hero card + compact stat tiles.
    if (progress && oldRow && required > 0 && !Number.isNaN(validadas)) {
      const pv = Math.min(100, (validadas / required) * 100);
      const pa = Math.min(100 - pv, (analise / required) * 100);
      const faltam = Math.max(0, required - validadas - analise);

      const hero = el("div", "card sv-hero");
      const top = el("div", "sv-hero-top");

      const left = el("div", "sv-hero-pct");
      left.append(el("span", "sv-hero-label", "Progresso"), el("strong", null, `${Math.round(pv)}%`));
      const status = progress.body?.querySelector("p")?.cloneNode(true);
      if (status) left.appendChild(status);

      const right = el("div", "sv-hero-right");
      const head = el("div", "sv-hero-bar-head");
      head.append(
        el("span", null, `${fmtH(validadas)} de ${fmtH(required)}`),
        el("span", "sv-dim", analise > 0 ? `${Math.round(pv + pa)}% se as atividades em análise forem aprovadas` : ""),
      );
      const track = el("div", "sv-progress sv-progress-lg");
      const segV = el("span", "sv-progress-ok");
      segV.style.width = `${pv}%`;
      const segA = el("span", "sv-progress-wait");
      segA.style.width = `${pa}%`;
      track.append(segV, segA);
      const legend = el("div", "sv-legend");
      [
        ["ok", "Validadas", validadas],
        ["wait", "Em análise", analise],
        ["left", "Faltam", faltam],
      ].forEach(([k, label, h]) => {
        const item = el("span", `sv-legend-item sv-legend-${k}`);
        item.append(el("i"), `${label} `, el("b", null, fmtH(h)));
        legend.appendChild(item);
      });
      right.append(head, track, legend);
      top.append(left, right);

      const stats = el("div", "sv-stats");
      const tile = (label, value, sub) => {
        const t = el("div", "sv-stat");
        t.append(el("span", "sv-stat-label", label), el("strong", null, value), el("span", "sv-stat-sub", sub));
        stats.appendChild(t);
      };
      tile("Horas validadas", fmtH(validadas), `de ${fmtH(required)} exigidas para concluir`);
      if (pend) {
        const m = pend.text.match(/em (\d{4}).*?de (\d+)\s*h\/ano/);
        tile("Horas pendentes", fmtH(pend.value), m ? `≈ ${m[2]}h/ano para concluir em ${m[1]}` : pend.text);
      }
      if (anal) {
        const m = anal.text.match(/(\d+)\s*atividades?/);
        tile("Em análise", fmtH(analise), m ? `${m[1]} atividade${m[1] === "1" ? "" : "s"} aguardando a comissão` : anal.text);
      }

      hero.append(top, stats);
      oldRow.before(hero);
      oldRow.classList.add("sv-hidden");
    }

    document.querySelectorAll(".card .table tr").forEach((tr) => {
      const tds = tr.querySelectorAll("td");
      if (tds.length < 3) return;
      const v = num(tds[1].textContent) || 0;
      const l = num(tds[2].textContent);
      if (!(l > 0)) return;
      const pct = Math.min(100, (v / l) * 100);
      const b = el("div", "sv-cat-bar");
      const fill = el("span");
      fill.style.width = `${pct}%`;
      b.appendChild(fill);
      tds[0].appendChild(b);
      if (v >= l) {
        tr.classList.add("sv-cat-full");
        tds[0].appendChild(el("span", "sv-tag-full", "Limite atingido"));
      }
    });
  };

  // 7. New activity form: date limits, title counter, category limit info
  const parseCategoryOption = (text) => {
    const m = text.match(/\(([^()]*)\)\s*$/);
    const info = m ? m[1] : "";
    const ate = info.match(/At[eé]\s*(\d+)\s*h/i);
    const per = info.match(/(\d+)\s*h\s*por\s*([\wçãõé]+)/i);
    return {
      name: text.replace(/\s*\([^()]*\)\s*$/, "").trim(),
      limit: ate ? Number(ate[1]) : null,
      perItem: per ? Number(per[1]) : null,
      perWhat: per ? per[2] : null,
    };
  };


  let dashboardPromise = null;
  const loadDashboard = () => {
    dashboardPromise ||= fetch("/sivac/certificados/", { credentials: "same-origin" })
      .then((r) => (r.ok ? r.text() : Promise.reject(r.status)))
      .then((html) => parseCategoryTable(new DOMParser().parseFromString(html, "text/html")))
      .catch(() => {
        dashboardPromise = null;
        return null;
      });
    return dashboardPromise;
  };

  const enhanceFormHelpers = () => {
    const form = document.querySelector("form[action*='novo_certificado']");
    if (!form || form.dataset.svHelpers) return;
    form.dataset.svHelpers = "1";

    const date = form.querySelector("#id_data_emissao");
    if (date) {
      const d = new Date();
      const today = `${d.getFullYear()}-${String(d.getMonth() + 1).padStart(2, "0")}-${String(d.getDate()).padStart(2, "0")}`;
      if (date.type !== "date") date.type = "date";
      date.max = today;
      if (!/^\d{4}-\d{2}-\d{2}$/.test(date.value)) date.value = "";
    }

    const title = form.querySelector("#id_titulo");
    if (title) {
      const max = Number(title.getAttribute("maxlength")) || 150;
      const counter = el("small", "sv-counter");
      const upd = () => {
        counter.textContent = `${title.value.length}/${max}`;
        counter.classList.toggle("is-near", title.value.length > max * 0.9);
      };
      title.addEventListener("input", upd);
      title.after(counter);
      upd();
    }

    const select = form.querySelector("#id_categoria");
    const horas = form.querySelector("#id_horas");
    if (!select) return;
    const catGroup = select.closest(".form-group") || select.parentNode;

    const info = el("div", "sv-cat-info");
    info.hidden = true;
    catGroup.appendChild(info);

    let catMap = null;
    const render = () => {
      const opt = select.options[select.selectedIndex];
      if (!opt || !opt.value) {
        info.hidden = true;
        return;
      }
      const cat = parseCategoryOption(opt.text);
      const h = num(horas?.value);
      const rows = [];
      let warn = null;
      if (cat.limit) {
        const done = catMap?.get(norm(cat.name));
        if (done) {
          const left = Math.max(0, cat.limit - done.validada);
          const row = el("div");
          row.append(
            "Limite: ",
            el("b", null, fmtH(cat.limit)),
            " · Já validadas: ",
            el("b", null, fmtH(done.validada)),
            " · Disponível: ",
            el("b", null, fmtH(left)),
          );
          rows.push(row);
          if (left === 0) warn = "Você já atingiu o limite desta categoria. Estas horas não vão contar.";
          else if (h > left) warn = `Só ${fmtH(left)} destas ${fmtH(h)} vão contar nesta categoria.`;
        } else {
          const row = el("div");
          row.append("Limite da categoria: ", el("b", null, fmtH(cat.limit)));
          rows.push(row);
          if (h > cat.limit) warn = `Só ${fmtH(cat.limit)} destas ${fmtH(h)} vão contar nesta categoria.`;
        }
        const note = el("div");
        note.append(el("span", "sv-dim", "Não considera horas ainda em análise."));
        rows.push(note);
      } else if (cat.perItem) {
        const row = el("div");
        row.append("Esta categoria vale ", el("b", null, `${fmtH(cat.perItem)} por ${cat.perWhat}`), ", sem limite total.");
        rows.push(row);
      }
      if (!rows.length) {
        info.hidden = true;
        return;
      }
      info.replaceChildren(...rows);
      if (warn) info.appendChild(el("div", "sv-cat-warn", warn));
      info.hidden = false;
    };

    select.addEventListener("change", render);
    horas?.addEventListener("input", render);
    loadDashboard().then((m) => {
      catMap = m;
      render();
    });
    render();
  };

  // 8. Extras: page titles, active nav, favicon, certificate viewer actions
  const enhanceExtras = () => {
    if (document.documentElement.dataset.svExtras) return;
    document.documentElement.dataset.svExtras = "1";
    const p = path();

    // Active nav link
    document.querySelectorAll("nav .nav-link[href]").forEach((a) => {
      if (new URL(a.href, location.href).pathname.replace(/\/*$/, "/") === p) a.classList.add("active");
    });

    // Tab title
    const titles = [
      [/\/certificados\/$/, "Início"],
      [/\/todos\/$/, "Atividades"],
      [/\/novo_certificado\/$/, "Cadastrar atividade"],
      [/\/usuario\/$/, "Meu perfil"],
      [/\/certificados\/(\d+)\/$/, "Atividade"],
    ];
    const hit = titles.find(([re]) => re.test(p));
    if (hit) document.title = `${hit[1]} · SIVAC`;

    // Favicon (site returns 404 for /favicon.ico)
    if (!document.querySelector("link[rel~='icon']")) {
      const icon = document.createElement("link");
      icon.rel = "icon";
      icon.href =
        "data:image/svg+xml," +
        encodeURIComponent(
          '<svg xmlns="http://www.w3.org/2000/svg" viewBox="0 0 128 128"><rect width="128" height="128" rx="26" fill="#2563eb"/><text x="64" y="95" text-anchor="middle" font-family="Inter,sans-serif" font-size="82" font-weight="900" fill="#ffffff">V</text></svg>',
        );
      document.head.appendChild(icon);
    }

    // Hide empty headings left by the templates
    document.querySelectorAll("body > .px-sm-3 h2, body > .px-sm-3 h3").forEach((h) => {
      if (!h.textContent.trim()) h.classList.add("sv-hidden");
    });

    // Certificate viewer: open/download buttons + back link
    const media = document.querySelector("embed[src*='/media_sivac/'], img[src*='/media_sivac/'], embed.pdf, img.imagem");
    if (media && /\/certificados\/\d+\/$/.test(p)) {
      const src = media.getAttribute("src");
      const actions = document.querySelector(".botoes-Vercertificado") || (() => {
        const c = el("div", "botoes-Vercertificado");
        media.after(c);
        return c;
      })();
      const open = el("a", "btn btn-outline-secondary", "Abrir em nova aba");
      open.href = src;
      open.target = "_blank";
      open.rel = "noopener";
      const dl = el("a", "btn btn-outline-secondary", "Baixar");
      dl.href = src;
      dl.download = "";
      actions.prepend(open, dl);

      const container = document.querySelector("body > .px-sm-3");
      if (container && !container.querySelector(".sv-back")) {
        const back = el("a", "sv-back", "← Voltar para atividades");
        back.href = "/sivac/certificados/todos/";
        container.prepend(back);
      }
    }
  };

  const runEnhancers = () => {
    if (!settings.enabled) return;
    const jobs = [
      [settings.enableExtras, enhanceExtras],
      [settings.enableHideStudent, enhanceHideStudent],
      [settings.enableListTools, enhanceListTools],
      [settings.enableDashboard, enhanceDashboard],
      [settings.enableFormHelpers, enhanceFormHelpers],
      [settings.enableHoursGuard, enhanceHoursGuard],
      [settings.enableFileDrop, enhanceFileDrop],
      [settings.enableSearchSelect, enhanceSearchSelect],
    ];
    for (const [on, fn] of jobs) {
      if (!on) continue;
      try {
        fn();
      } catch (err) {
        console.warn("[SIVAC Clean]", fn.name, err);
      }
    }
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

  if (typeof module !== "undefined" && module.exports) {
    module.exports = { DEFAULTS, norm, num, fmtH, parseCategoryOption, parseCategoryTable };
    return;
  }

  if (typeof chrome !== "undefined" && chrome.storage?.local) {
    chrome.storage.local.get(DEFAULTS, (stored) => {
      settings = { ...DEFAULTS, ...stored };
      bootstrap();
    });

    chrome.storage.onChanged.addListener((changes, area) => {
      if (area !== "local") return;
      for (const key of Object.keys(DEFAULTS)) {
        if (key in changes) settings[key] = changes[key].newValue ?? DEFAULTS[key];
      }
      syncCss(settings.enabled && settings.enableCss);
      if (domInitialized) runEnhancers();
    });
  } else {
    bootstrap();
  }
})();
