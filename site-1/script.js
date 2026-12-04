var prices = { standard: 25, vip: 45, after: 12 };
var names = { standard: 'Standard', vip: 'VIP', after: 'After-party' };
var selectedTicket = null;

function remember(key) {
  try { sessionStorage.setItem(key, '1'); } catch (e) {}
}

function recalled(key) {
  try { return sessionStorage.getItem(key) === '1'; } catch (e) { return false; }
}

function closeCookies() {
  document.getElementById('cookie-banner').hidden = true;
  remember('su-cookie-choice');
}

function showTab(name) {
  document.querySelectorAll('.tab-btn').forEach(function (tab) {
    tab.classList.toggle('active', tab.dataset.tab === name);
  });
  document.querySelectorAll('.tab-panel').forEach(function (panel) {
    panel.classList.toggle('active', panel.id === 'panel-' + name);
  });
}

function openPrize() {
  document.getElementById('prize-modal').hidden = false;
  document.getElementById('prize-backdrop').hidden = false;
  remember('su-prize-shown');
}

function closePrize() {
  document.getElementById('prize-modal').hidden = true;
  document.getElementById('prize-backdrop').hidden = true;
}

function enterDraw(event) {
  event.preventDefault();
  document.getElementById('prize-form').hidden = true;
  document.getElementById('prize-text').textContent = "You're in the draw! Good luck. We'll email the winner on 1 February.";
}

function money(value) {
  return '£' + value.toFixed(2);
}

function updateSummary() {
  var qty = parseInt(document.getElementById('quantity').value, 10) || 1;
  if (!selectedTicket) return;
  var subtotal = prices[selectedTicket] * qty;
  document.getElementById('summary-ticket').textContent = qty + ' × ' + names[selectedTicket];
  document.getElementById('summary-subtotal').textContent = money(subtotal);
  document.getElementById('summary-fee').textContent = money(1.5);
  document.getElementById('summary-total').textContent = money(subtotal + 1.5);
}

function selectTicket(option) {
  document.querySelectorAll('.ticket-option').forEach(function (item) {
    item.classList.remove('selected');
  });
  option.classList.add('selected');
  selectedTicket = option.dataset.ticket;
  updateSummary();
}

function pay() {
  document.getElementById('confirmation').hidden = false;
  document.getElementById('dialog-backdrop').hidden = false;
}

function closeDialog() {
  document.getElementById('confirmation').hidden = true;
  document.getElementById('dialog-backdrop').hidden = true;
}

function toggleSave(link) {
  link.classList.toggle('saved');
}

document.addEventListener('DOMContentLoaded', function () {
  if (!recalled('su-cookie-choice')) {
    document.getElementById('cookie-banner').hidden = false;
  }
  if (document.getElementById('prize-modal') && !recalled('su-prize-shown')) {
    setTimeout(openPrize, 3000);
  }
  var search = document.querySelector('.inline-search');
  if (search) {
    search.addEventListener('submit', function (event) {
      event.preventDefault();
    });
  }
});

document.querySelectorAll('.menu-toggle').forEach(function (toggle) {
  toggle.addEventListener('click', function () {
    toggle.closest('.site-header').classList.toggle('menu-open');
  });
});
