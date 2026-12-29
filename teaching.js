// Small helpers for the Teaching page.
(function () {
  var print = document.getElementById("print");
  if (print) print.addEventListener("click", function () { window.print(); });

  var shapes = document.getElementById("shapes");
  if (!shapes) return;
  function draw(step) {
    var out = "", red = { 0: 1, 7: 1, 9: 1 };
    for (var i = 0; i < 12; i++) {
      var x = 55 + (i % 4) * 70, y = 45 + Math.floor(i / 4) * 75;
      if (i === 6 && step > 0) {
        out += '<circle cx="' + x + '" cy="' + y + '" r="' + (step > 2 ? 34 : 19) + '" fill="' + (step > 3 ? "#0a84d0" : "#b4b4b4") + '"/>';
      } else {
        out += '<rect x="' + (x - 18) + '" y="' + (y - 18) + '" width="36" height="36" fill="' + (step > 1 && red[i] ? "#c23b34" : "#b4b4b4") + '"/>';
      }
    }
    shapes.innerHTML = out;
  }
  var buttons = document.querySelectorAll(".choice");
  document.querySelector(".choices").hidden = false;
  buttons.forEach(function (b) {
    b.addEventListener("click", function () {
      buttons.forEach(function (o) { o.setAttribute("aria-pressed", o === b); });
      draw(+b.dataset.step);
    });
  });
  buttons[2].setAttribute("aria-pressed", "false");
  buttons[0].setAttribute("aria-pressed", "true");
  draw(0);
})();
