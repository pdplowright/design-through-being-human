// "Copy address" buttons. Without JavaScript the address is still there to read and select.
document.querySelectorAll('.copy').forEach(function (button) {
  if (!navigator.clipboard) return;
  var label = button.textContent;
  button.hidden = false;
  button.setAttribute('aria-live', 'polite');
  button.addEventListener('click', function () {
    navigator.clipboard.writeText(button.dataset.copy).then(function () {
      button.textContent = 'Copied';
    }, function () {
      button.textContent = 'Select the address to copy it';
    }).then(function () {
      setTimeout(function () { button.textContent = label; }, 2500);
    });
  });
});
