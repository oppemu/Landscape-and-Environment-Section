(() => {
  "use strict";
  const $ = id => document.getElementById(id);
  const route = document.body.dataset.paRoute;
  if (!route) {
    document.querySelectorAll('a[href="#pa-work-report"]').forEach((a) => { a.href = new URL('pa-submit.html', window.location.href).href; });
    const frame = $("pa-online-frame");
    if (!frame) return;

    let shellObserver;
    let resizeFrame = () => {};
    frame.addEventListener("load", () => {
      shellObserver?.disconnect();
      resizeFrame = () => {};
      const shell = frame.contentDocument?.querySelector("body.pa-embedded .pa-report-shell");
      if (!shell) return;
      resizeFrame = () => {
        const height = Math.ceil(shell.getBoundingClientRect().height);
        if (!Number.isFinite(height) || height < 1) return;
        const target = Math.max(420, height + 24) + "px";
        if (frame.style.height !== target) frame.style.height = target;
      };
      resizeFrame();
      if (typeof ResizeObserver === "function") {
        shellObserver = new ResizeObserver(resizeFrame);
        shellObserver.observe(shell);
      }
    });
    window.addEventListener("resize", () => resizeFrame());

    const sync = () => {
      if (location.hash === "#pa-online" && !frame.hasAttribute("src")) frame.src = frame.dataset.src;
    };
    window.addEventListener("hashchange", sync);
    sync();
    return;
  }
  if (route === "pa-online" && location.hash === "#pa-work-report") {
    location.replace("pa-submit.html#pa-work-report");
    return;
  }
  if (location.hash !== "#" + route) history.replaceState(history.state, "", "#" + route);
  if (window.parent !== window && new URLSearchParams(location.search).get("embed") === "1")
    document.body.classList.add("pa-embedded");
  const active = $(route === "pa-online" ? "pa-online-view" : "pa-work-view");
  active.hidden = false;
  const form = $("pa-work-form");
  if (form) form.addEventListener("submit", ev => ev.preventDefault());
  window.HubProfileController.create({
    hasWork: () => Boolean(form && ($("pa-work-assignment").value || $("pa-work-description").value.trim()
      || $("pa-work-photos").files.length || form.querySelector('input[type="checkbox"]:checked'))),
    resetWork: () => form?.reset(),
    onChange: () => window.dispatchEvent(new CustomEvent("mu:profile-changed"))
  });
})();
