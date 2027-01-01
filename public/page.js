// The pages work without this file. It adds four things.
(function () {
  "use strict";

  // 1. Say so when results are old. A saved page cannot know today's date.
  var checked = document.querySelector("[data-checked-at]");
  if (checked) {
    var days = Math.floor((Date.now() - Date.parse(checked.dataset.checkedAt)) / 86400000);
    if (days > Number(checked.dataset.oldAfterDays)) {
      var old = document.createElement("p");
      old.className = "old";
      old.textContent = "These results are " + days + " days old. Things may have changed since then.";
      checked.after(old);
    }
  }

  // 2. Filter the projects by result. The boxes are hidden until the script
  // runs, so without JavaScript every project is shown. Native checkboxes
  // work with a keyboard, and the count is in a polite live region.
  // This comes before the search below, which is absent on the board page.
  var filter = document.querySelector("[data-result-filter]");
  if (filter) {
    var boxes = Array.from(filter.querySelectorAll('input[type="checkbox"]'));
    var filterStatus = filter.querySelector("[role=status]");
    var cards = Array.from(document.querySelectorAll("[data-result]"));
    var applyFilter = function () {
      var shown = 0;
      cards.forEach(function (card) {
        var box = boxes.find(function (item) {
          return item.value === card.dataset.result;
        });
        card.hidden = !box || !box.checked;
        if (!card.hidden) shown++;
      });
      if (filterStatus) {
        filterStatus.textContent =
          "Showing " + shown + " of " + cards.length + (cards.length === 1 ? " project" : " projects");
      }
    };
    boxes.forEach(function (box) {
      box.addEventListener("change", applyFilter);
    });
    filter.hidden = false;
    applyFilter();
  }

  // 3. Show how many UTC calendar days remain until (or have passed since) the upgrade date.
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

  // 4. Search in a list. The box is hidden until the script runs.
  var box = document.querySelector("[data-search]");
  if (box) {
    var input = box.querySelector("input");
    var searchStatus = box.querySelector("[role=status]");
    var items = Array.from(document.querySelectorAll("[data-words]"));
    box.hidden = false;
    input.addEventListener("input", function () {
      var words = input.value.trim().toLowerCase();
      var shown = 0;
      items.forEach(function (item) {
        item.hidden = !item.dataset.words.toLowerCase().includes(words);
        if (!item.hidden) shown++;
      });
      searchStatus.textContent = words === "" ? "" : shown === 0 ? box.dataset.search : shown + " found";
    });
  }
})();
