(() => {
  for (const link of document.querySelectorAll("a[data-meta-event]")) {
    link.addEventListener("click", () => {
      const eventName = link.dataset.metaEvent;
      const action = eventName === "ViewDemo" ? "trackCustom" : "track";
      window.__lunyTrackCommerceEvent(action, eventName);
    });
  }
})();
