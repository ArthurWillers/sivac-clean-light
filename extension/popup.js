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

  const keys = Object.keys(DEFAULTS);
  const subOptions = document.getElementById("subOptions");

  const syncDisabledState = (enabled) => {
    subOptions.classList.toggle("is-disabled", !enabled);
  };

  chrome.storage.local.get(DEFAULTS, (values) => {
    for (const key of keys) {
      const el = document.getElementById(key);
      if (el) el.checked = Boolean(values[key]);
    }
    syncDisabledState(Boolean(values.enabled));
  });

  for (const key of keys) {
    const el = document.getElementById(key);
    if (!el) continue;
    el.addEventListener("change", () => {
      const update = { [key]: el.checked };
      if (key === "enabled") syncDisabledState(el.checked);
      chrome.storage.local.set(update);
    });
  }
})();
