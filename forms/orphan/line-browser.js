(() => {
  if (!/\bLine\//i.test(navigator.userAgent)) return;
  const help = document.getElementById('orphanLineBrowserHelp');
  if (help) help.hidden = false;
})();
