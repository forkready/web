// The pages work without this file. It adds two things.
(function () {
  "use strict";

  // 1. Say so when results are old. A saved page cannot know today's date.
  var checked = document.querySelector("[data-checked-at]");
  var days = Math.floor((Date.now() - Date.parse(checked.dataset.checkedAt)) / 86400000);
  if (days > Number(checked.dataset.oldAfterDays)) {
    var old = document.createElement("p");
    old.className = "old";
    old.textContent = "These results are " + days + " days old. Things may have changed since then.";
    checked.after(old);
  }

  // 2. Show how many UTC calendar days remain until (or have passed since) the upgrade date.
  document.querySelectorAll("[data-upgrade-date]").forEach(function (el) {
    var parts = /^(\d{4})-(\d{2})-(\d{2})$/.exec(el.dataset.upgradeDate || "");
    if (!parts) return;
    var now = new Date();
    var targetDay = Date.UTC(Number(parts[1]), Number(parts[2]) - 1, Number(parts[3]));
    var todayDay = Date.UTC(now.getUTCFullYear(), now.getUTCMonth(), now.getUTCDate());
    var diff = Math.round((targetDay - todayDay) / 86400000);
    var note =
      diff === 0 ? "today" :
      diff === 1 ? "in 1 day" :
      diff > 1 ? "in " + diff + " days" :
      diff === -1 ? "1 day ago" :
      (-diff) + " days ago";
    el.textContent = el.dataset.upgradeDate + " (" + note + ")";
  });

  // 3. Search in a list. The box is hidden until the script runs.
  var box = document.querySelector("[data-search]");
  if (!box) return;
  var input = box.querySelector("input");
  var status = box.querySelector("[role=status]");
  var items = Array.from(document.querySelectorAll("[data-words]"));
  box.hidden = false;
  input.addEventListener("input", function () {
    var words = input.value.trim().toLowerCase();
    var shown = 0;
    items.forEach(function (item) {
      item.hidden = !item.dataset.words.toLowerCase().includes(words);
      if (!item.hidden) shown++;
    });
    status.textContent = words === "" ? "" : shown === 0 ? box.dataset.search : shown + " found";
  });
})();
