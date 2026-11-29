// ==UserScript==
// @name         SIVAC Clean Light
// @namespace    https://github.com/ArthurWillers/sivac-clean-light
// @version      1.2.2
// @description  Tema claro moderno, select com busca, drag-and-drop de certificados e melhorias de layout para o SIVAC (IFFar FW).
// @author       ArthurWillers
// @match        https://www2.fw.iffarroupilha.edu.br/sivac*
// @grant        none
// @run-at       document-start
// @updateURL    https://raw.githubusercontent.com/ArthurWillers/sivac-clean-light/main/userscript/sivac-clean-light.user.js
// @downloadURL  https://raw.githubusercontent.com/ArthurWillers/sivac-clean-light/main/userscript/sivac-clean-light.user.js
// ==/UserScript==

(() => {
  const style = document.createElement("style");
  style.id = "sivac-clean-light-css";
  style.textContent = `:root {
  --sv-canvas: #f5f7fa;
  --sv-surface: #ffffff;
  --sv-subtle: #f8fafc;
  --sv-border: #e2e8f0;
  --sv-text: #0f172a;
  --sv-muted: #475569;
  --sv-dim: #64748b;
  --sv-accent: #2563eb;
  --sv-accent-hover: #1d4ed8;
  --sv-green: #15803d;
  --sv-green-bg: #dcfce7;
  --sv-amber: #b45309;
  --sv-amber-bg: #fef3c7;
  --sv-red: #b91c1c;
  --sv-red-bg: #fee2e2;
  --sv-cyan: #0369a1;
  --sv-cyan-bg: #e0f2fe;
}

html,
body,
body.body-login {
  background-color: var(--sv-canvas) !important;
  color: var(--sv-text) !important;
  font-family: Inter, -apple-system, BlinkMacSystemFont, "Segoe UI", Roboto, sans-serif !important;
  min-height: 100vh;
  width: 100% !important;
  margin: 0 !important;
  overflow-x: clip !important;
  max-width: 100% !important;
}

a:not(.btn):not(.nav-link):not(.navbar-brand):not(.dropdown-item) {
  color: var(--sv-accent) !important;
  text-decoration: none;
}

a:not(.btn):not(.nav-link):not(.navbar-brand):not(.dropdown-item):hover {
  color: var(--sv-accent-hover) !important;
  text-decoration: underline;
}

/* Navbar */
.navbar,
nav.navbar,
nav.navbar.bg-dark {
  background-color: var(--sv-surface) !important;
  border-bottom: 1px solid var(--sv-border) !important;
  box-shadow: 0 1px 3px rgba(15, 23, 42, 0.05) !important;
  padding: 10px 24px !important;
}

.navbar-brand,
.navbar-dark .navbar-brand {
  color: var(--sv-text) !important;
  font-weight: 700 !important;
  letter-spacing: -0.02em;
}

.navbar-dark .navbar-nav .nav-link,
.nav-link {
  color: var(--sv-muted) !important;
  font-weight: 500 !important;
  border-radius: 6px;
  padding: 6px 12px !important;
  transition: background-color 0.15s ease, color 0.15s ease;
}

.navbar-dark .navbar-nav .nav-link:hover,
.nav-link:hover,
.nav-link.active {
  color: var(--sv-text) !important;
  background-color: #f1f5f9 !important;
  text-decoration: none !important;
}

.nome-usuario,
.nome-usuario.text-white,
#nome_user {
  color: var(--sv-muted) !important;
  font-weight: 500 !important;
  font-size: 0.9rem !important;
  margin-right: 10px !important;
}

.foto-perfil svg,
svg.bi-person-circle {
  fill: var(--sv-muted) !important;
  width: 34px !important;
  height: 34px !important;
}

.dropdown-perfil-menu {
  right: 0 !important;
  left: auto !important;
}

/* Main container */
body > .px-sm-3 {
  max-width: 1140px !important;
  margin: 0 auto !important;
  padding: 0 24px 48px !important;
}

body > .px-sm-3 > .container,
body > .px-sm-3 .container {
  max-width: 100% !important;
  padding-left: 0 !important;
  padding-right: 0 !important;
}

.row {
  align-items: stretch !important;
}

.row > [class*="col"] {
  display: flex !important;
  flex-direction: column !important;
}

.row > [class*="col"] > .card {
  width: 100% !important;
  height: 100% !important;
  flex: 1 1 auto !important;
}

h1, h2, h3, h4 {
  color: var(--sv-text) !important;
  font-weight: 600 !important;
  letter-spacing: -0.02em;
}

/* Login & Novo Certificado */
body.body-login {
  display: flex !important;
  align-items: center !important;
  justify-content: center !important;
  padding: 24px !important;
}

.form_center {
  position: static !important;
  left: auto !important;
  width: 100% !important;
  max-width: 480px !important;
  margin: 24px auto !important;
}

.form_center.form-novoCertificado {
  max-width: 680px !important;
  background-color: var(--sv-surface) !important;
  border: 1px solid var(--sv-border) !important;
  border-radius: 12px !important;
  padding: 28px 32px !important;
  box-shadow: 0 4px 16px rgba(15, 23, 42, 0.05) !important;
}

.form-login {
  position: static !important;
  top: auto !important;
  transform: none !important;
  background-color: var(--sv-surface) !important;
  border: 1px solid var(--sv-border) !important;
  border-radius: 12px !important;
  padding: 32px !important;
  box-shadow: 0 8px 24px rgba(15, 23, 42, 0.06) !important;
}

.form-group {
  margin-bottom: 14px !important;
}

.asteriskField {
  color: #dc2626 !important;
  margin-left: 3px;
}

/* Cards, Modals, Dropdowns */
.card,
.modal-content,
.dropdown-menu,
.list-group-item,
.fazer_modal {
  background-color: var(--sv-surface) !important;
  color: var(--sv-text) !important;
  border: 1px solid var(--sv-border) !important;
  border-radius: 10px !important;
  box-shadow: 0 1px 3px rgba(15, 23, 42, 0.04) !important;
}

.card-header,
.modal-header,
.card-footer,
.modal-footer {
  background-color: var(--sv-subtle) !important;
  border-color: var(--sv-border) !important;
  color: var(--sv-text) !important;
  font-weight: 600 !important;
}

.dropdown-item {
  color: var(--sv-text) !important;
}

.dropdown-item:hover,
.dropdown-item:focus {
  background-color: #f1f5f9 !important;
  color: var(--sv-text) !important;
}

/* Form Controls */
.form-control,
.form-select,
.form-control-file,
input[type="text"],
input[type="password"],
input[type="email"],
input[type="number"],
input[type="date"],
input[type="file"],
textarea,
select {
  display: block !important;
  width: 100% !important;
  background-color: var(--sv-surface) !important;
  color: var(--sv-text) !important;
  border: 1px solid #cbd5e1 !important;
  border-radius: 8px !important;
  padding: 9px 12px !important;
  font-size: 0.95rem !important;
}

select.form-control,
select {
  text-overflow: ellipsis !important;
  overflow: hidden !important;
  white-space: nowrap !important;
}

input[type="file"] {
  padding: 8px 10px !important;
  margin-bottom: 6px !important;
  cursor: pointer;
}

input[type="file"]::file-selector-button {
  background-color: #f1f5f9 !important;
  color: var(--sv-text) !important;
  border: 1px solid #cbd5e1 !important;
  border-radius: 6px !important;
  padding: 6px 14px !important;
  margin-right: 12px !important;
  font-weight: 500 !important;
  font-size: 0.875rem !important;
  cursor: pointer !important;
  transition: background-color 0.15s ease, border-color 0.15s ease !important;
}

input[type="file"]::file-selector-button:hover {
  background-color: #e2e8f0 !important;
  border-color: #94a3b8 !important;
}

.form-control:focus,
.form-select:focus,
input:focus,
textarea:focus,
select:focus {
  border-color: var(--sv-accent) !important;
  box-shadow: 0 0 0 3px rgba(37, 99, 235, 0.14) !important;
  outline: none !important;
}

label,
.form-label {
  color: var(--sv-text) !important;
  font-weight: 500 !important;
  font-size: 0.9rem !important;
  margin-bottom: 6px !important;
}

.text-muted,
.form-text {
  color: var(--sv-dim) !important;
}

/* Buttons */
.btn {
  border-radius: 8px !important;
  font-weight: 500 !important;
  padding: 8px 16px !important;
  text-decoration: none !important;
  transition: background-color 0.15s ease, border-color 0.15s ease !important;
}

.btn-primary,
a.btn-primary {
  background-color: var(--sv-accent) !important;
  border-color: var(--sv-accent) !important;
  color: #ffffff !important;
}

.btn-primary:hover,
a.btn-primary:hover {
  background-color: var(--sv-accent-hover) !important;
  border-color: var(--sv-accent-hover) !important;
  color: #ffffff !important;
}

.btn-success,
a.btn-success {
  background-color: #16a34a !important;
  border-color: #16a34a !important;
  color: #ffffff !important;
}

.btn-success:hover,
a.btn-success:hover {
  background-color: #15803d !important;
  border-color: #15803d !important;
  color: #ffffff !important;
}

.btn-danger,
a.btn-danger {
  background-color: #dc2626 !important;
  border-color: #dc2626 !important;
  color: #ffffff !important;
}

.btn-danger:hover,
a.btn-danger:hover {
  background-color: #b91c1c !important;
  border-color: #b91c1c !important;
  color: #ffffff !important;
}

/* Search bar on Atividades */
.div_barra_pesquisa {
  display: flex !important;
  align-items: center !important;
  gap: 8px !important;
  max-width: 480px !important;
  margin-top: 8px !important;
}

.lupa {
  float: none !important;
  margin: 0 !important;
  color: var(--sv-dim) !important;
  font-size: 1rem !important;
}

.barra_pesquisa_certificados {
  width: 100% !important;
}

/* Tables */
.table {
  color: var(--sv-text) !important;
  border: 1px solid var(--sv-border) !important;
  background-color: var(--sv-surface) !important;
  border-radius: 10px !important;
  overflow: hidden !important;
  box-shadow: 0 1px 3px rgba(15, 23, 42, 0.04) !important;
  margin-top: 20px !important;
  font-variant-numeric: tabular-nums !important;
}

.card .table {
  margin-top: 0 !important;
  margin-bottom: 0 !important;
  border: none !important;
  box-shadow: none !important;
  border-radius: 0 !important;
}

.card-body:has(> .table),
.card-body:has(> .table-responsive) {
  padding: 0 !important;
}

.table tbody tr:last-child td {
  border-bottom: none !important;
}

.table th {
  background-color: var(--sv-subtle) !important;
  color: var(--sv-muted) !important;
  border-bottom: 1px solid var(--sv-border) !important;
  padding: 12px 16px !important;
  font-size: 0.78rem !important;
  text-transform: uppercase;
  letter-spacing: 0.04em;
}

.linkFiltros {
  color: var(--sv-muted) !important;
  text-transform: uppercase;
  font-size: 0.78rem !important;
  letter-spacing: 0.04em;
}

.linkFiltros:hover {
  color: var(--sv-accent) !important;
}

.table td {
  padding: 12px 16px !important;
  border-bottom: 1px solid var(--sv-border) !important;
  vertical-align: middle !important;
  color: var(--sv-text) !important;
}

.table > tbody > tr:hover > td {
  background-color: #f8fafc !important;
}

/* Status badges */
.situacao_aprovado,
.situacao_pendente,
.situacao_recusado,
.situacao_erro {
  display: inline-block !important;
  padding: 3px 10px !important;
  border-radius: 999px !important;
  font-size: 0.8rem !important;
  font-weight: 600 !important;
}

.situacao_aprovado {
  color: var(--sv-green) !important;
  background-color: var(--sv-green-bg) !important;
}

.situacao_pendente {
  color: var(--sv-amber) !important;
  background-color: var(--sv-amber-bg) !important;
}

.situacao_recusado {
  color: var(--sv-red) !important;
  background-color: var(--sv-red-bg) !important;
}

.situacao_erro {
  color: var(--sv-cyan) !important;
  background-color: var(--sv-cyan-bg) !important;
}

/* Profile & Certificate viewer */
.ver_certificado {
  position: static !important;
  left: auto !important;
  transform: none !important;
  width: 100% !important;
  max-width: 760px !important;
  min-width: 0 !important;
  margin: 16px auto !important;
  background-color: var(--sv-surface) !important;
  border: 1px solid var(--sv-border) !important;
  border-radius: 12px !important;
  padding: 24px 28px !important;
  box-shadow: 0 4px 16px rgba(15, 23, 42, 0.05) !important;
}

.ver_certificado p {
  margin: 0 !important;
  padding: 10px 0 !important;
  border-bottom: 1px solid #f1f5f9 !important;
  color: var(--sv-text) !important;
}

.ver_certificado p:last-child {
  border-bottom: none !important;
}

.botoes-Vercertificado {
  position: static !important;
  left: auto !important;
  transform: none !important;
  display: flex !important;
  justify-content: flex-end !important;
  gap: 10px !important;
  width: 100% !important;
  max-width: 760px !important;
  min-width: 0 !important;
  margin: 12px auto 0 !important;
}

.imagem,
.pdf {
  display: block !important;
  width: 100% !important;
  max-width: 760px !important;
  min-width: 0 !important;
  margin: 0 auto !important;
  border-radius: 12px !important;
  border: 1px solid var(--sv-border) !important;
  box-shadow: 0 4px 16px rgba(15, 23, 42, 0.06) !important;
}

/* Dashboard cards & table polish */
body > .px-sm-3 .row {
  margin-left: 0 !important;
  margin-right: 0 !important;
  gap: 16px !important;
  flex-wrap: nowrap !important;
}

@media (max-width: 900px) {
  body > .px-sm-3 .row {
    flex-wrap: wrap !important;
  }
}

body > .px-sm-3 .row > [class*="col"] {
  flex: 1 1 0% !important;
  width: auto !important;
  max-width: none !important;
  padding-left: 0 !important;
  padding-right: 0 !important;
}

.card .table tbody tr:nth-child(even) td {
  background-color: #fafbfd !important;
}

.card .table th:nth-child(2),
.card .table th:nth-child(3),
.card .table td:nth-child(2),
.card .table td:nth-child(3) {
  text-align: right !important;
  width: 96px !important;
  white-space: nowrap !important;
}

/* Dropzone for file input */
.sv-hidden-file {
  position: absolute !important;
  width: 1px !important;
  height: 1px !important;
  opacity: 0 !important;
  pointer-events: none !important;
}

.sv-dropzone {
  border: 2px dashed #cbd5e1 !important;
  border-radius: 10px !important;
  background-color: var(--sv-subtle) !important;
  padding: 20px 16px !important;
  text-align: center !important;
  cursor: pointer !important;
  margin-bottom: 8px !important;
  transition: border-color 0.15s ease, background-color 0.15s ease !important;
}

.sv-dropzone:hover,
.sv-dropzone.is-dragover {
  border-color: var(--sv-accent) !important;
  background-color: #eff6ff !important;
}

.sv-dropzone.has-file {
  border-style: solid !important;
  border-color: #86efac !important;
  background-color: #f0fdf4 !important;
}

.sv-dropzone-title {
  color: var(--sv-muted) !important;
  font-size: 0.92rem !important;
  font-weight: 500 !important;
}

.sv-dropzone-title span {
  color: var(--sv-accent) !important;
  font-weight: 600 !important;
}

.sv-dropzone-file {
  margin-top: 4px !important;
  font-size: 0.82rem !important;
  color: var(--sv-dim) !important;
  word-break: break-word !important;
}

.sv-dropzone-clear {
  display: none !important;
  margin: 10px auto 0 !important;
  padding: 4px 12px !important;
  font-size: 0.8rem !important;
  font-weight: 500 !important;
  color: var(--sv-red) !important;
  background-color: var(--sv-surface) !important;
  border: 1px solid #fecaca !important;
  border-radius: 6px !important;
  cursor: pointer !important;
}

.sv-dropzone.has-file .sv-dropzone-clear {
  display: inline-block !important;
}

.sv-dropzone-clear:hover {
  background-color: var(--sv-red-bg) !important;
}

/* Custom wrapped & searchable select */
select.sv-hidden-select,
.sv-hidden-select {
  display: none !important;
}

.sv-select {
  position: relative !important;
  width: 100% !important;
  margin-bottom: 10px !important;
}

.sv-select-trigger {
  width: 100% !important;
  text-align: left !important;
  background-color: var(--sv-surface) !important;
  color: var(--sv-text) !important;
  border: 1px solid #cbd5e1 !important;
  border-radius: 8px !important;
  padding: 9px 34px 9px 12px !important;
  font-size: 0.95rem !important;
  white-space: nowrap !important;
  overflow: hidden !important;
  text-overflow: ellipsis !important;
  cursor: pointer !important;
  position: relative !important;
}

.sv-select-trigger.is-placeholder {
  color: var(--sv-dim) !important;
}

.sv-select-trigger::after {
  content: "▾";
  position: absolute;
  right: 12px;
  top: 50%;
  transform: translateY(-50%);
  color: var(--sv-dim);
}

.sv-select-menu {
  display: none !important;
  position: absolute !important;
  top: calc(100% + 4px) !important;
  left: 0 !important;
  right: 0 !important;
  z-index: 1050 !important;
  background-color: var(--sv-surface) !important;
  border: 1px solid var(--sv-border) !important;
  border-radius: 10px !important;
  box-shadow: 0 10px 28px rgba(15, 23, 42, 0.14) !important;
  padding: 8px !important;
}

.sv-select.is-open .sv-select-menu {
  display: block !important;
}

.sv-select-search {
  width: 100% !important;
  margin-bottom: 6px !important;
  padding: 7px 10px !important;
  font-size: 0.88rem !important;
  border: 1px solid #cbd5e1 !important;
  border-radius: 6px !important;
}

.sv-select-list {
  max-height: 260px !important;
  overflow-y: auto !important;
  display: flex !important;
  flex-direction: column !important;
  gap: 2px !important;
}

.sv-select-option {
  width: 100% !important;
  text-align: left !important;
  background: transparent !important;
  border: none !important;
  border-radius: 6px !important;
  padding: 8px 10px !important;
  font-size: 0.88rem !important;
  line-height: 1.35 !important;
  color: var(--sv-text) !important;
  white-space: normal !important;
  cursor: pointer !important;
}

.sv-select-option:hover {
  background-color: #f1f5f9 !important;
}

.sv-select-option.is-selected {
  background-color: #eff6ff !important;
  color: var(--sv-accent) !important;
  font-weight: 600 !important;
}

.sv-select-empty {
  padding: 10px !important;
  text-align: center !important;
  color: var(--sv-dim) !important;
  font-size: 0.85rem !important;
}
`;
  (document.head || document.documentElement).appendChild(style);

  const init = () => {
    (() => {
      // 1. Prevent negative hours on #id_horas
      const horas = document.querySelector('input[name="horas"], #id_horas');
      if (horas) {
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
      }
    
      // 2. Drag & drop zone for file input
      const fileInput = document.querySelector('input[type="file"]');
      if (fileInput && !fileInput.dataset.svEnhanced) {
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
      }
    
      // 3. Searchable, wrapped custom select for #id_categoria
      const select = document.querySelector("#id_categoria, select[name='categoria']");
      if (select && !select.dataset.svEnhanced) {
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
      }
    })();
  };

  if (document.readyState === "loading") {
    document.addEventListener("DOMContentLoaded", init);
  } else {
    init();
  }
})();
