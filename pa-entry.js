(function () {
  "use strict";
  const allowed = ["#pa-online", "#pa-work-report"], fallback = "#pa-online";
  const $ = id => document.getElementById(id);
  function applyHash() {
    let hash = location.hash;
    if (!allowed.includes(hash)) {
      history.replaceState(history.state, "", location.pathname+location.search+fallback);
      hash = fallback;
    }
    $("pa-online-view").hidden = hash !== "#pa-online";
    $("pa-work-view").hidden = hash !== "#pa-work-report";
    for (const link of document.querySelectorAll("[data-pa-tab]")) {
      if (link.dataset.paTab === hash) link.setAttribute("aria-current","page");
      else link.removeAttribute("aria-current");
    }
  }
  const form = $("pa-work-form");
  form.addEventListener("submit", e => e.preventDefault());
  applyHash();
  window.addEventListener("hashchange", applyHash);
  window.HubProfileController.create({
    hasWork: () => Boolean($("pa-work-assignment").value || $("pa-work-description").value.trim() ||
      $("pa-work-photos").files.length || form.querySelector('input[type="checkbox"]:checked')),
    resetWork: () => form.reset(),
    onChange: () => window.dispatchEvent(new CustomEvent("mu:profile-changed"))
  });
})();
