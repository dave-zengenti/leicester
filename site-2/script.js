(function () {
  var prices = { standard: 25, vip: 45, after: 12 };
  var names = { standard: 'Standard', vip: 'VIP', after: 'After-party' };
  var selectedTicket = null;

  function remember(key) {
    try { sessionStorage.setItem(key, '1'); } catch (e) {}
  }

  function recalled(key) {
    try { return sessionStorage.getItem(key) === '1'; } catch (e) { return false; }
  }

  function money(value) {
    return '£' + value.toFixed(2);
  }

  // Cookie banner
  var banner = document.getElementById('cookie-banner');
  if (banner && !recalled('su-cookie-consent')) {
    banner.hidden = false;
  }
  document.querySelectorAll('[data-consent]').forEach(function (button) {
    button.addEventListener('click', function () {
      banner.hidden = true;
      remember('su-cookie-consent');
    });
  });

  // Society search
  var search = document.querySelector('.inline-search');
  if (search) {
    search.addEventListener('submit', function (event) {
      event.preventDefault();
    });
  }

  // Prize draw pop-up
  var prize = document.getElementById('prize-modal');
  if (prize) {
    var prizeBackdrop = document.getElementById('prize-backdrop');
    var prizeForm = document.getElementById('prize-form');
    var prizeEmail = prizeForm.querySelector('input');

    var keepFocus = function (event) {
      if (event.key !== 'Tab') return;
      var items = Array.prototype.filter.call(prize.querySelectorAll('input, button'), function (item) {
        return item.offsetParent !== null;
      });
      if (!items.length) {
        event.preventDefault();
        return;
      }
      var first = items[0];
      var last = items[items.length - 1];
      if (!prize.contains(document.activeElement)) {
        event.preventDefault();
        first.focus();
      } else if (event.shiftKey && document.activeElement === first) {
        event.preventDefault();
        last.focus();
      } else if (!event.shiftKey && document.activeElement === last) {
        event.preventDefault();
        first.focus();
      }
    };

    var openPrize = function () {
      prize.hidden = false;
      prizeBackdrop.hidden = false;
      remember('su-prize-seen');
      prizeEmail.focus();
      document.addEventListener('keydown', keepFocus);
    };

    var closePrize = function () {
      prize.hidden = true;
      prizeBackdrop.hidden = true;
      document.removeEventListener('keydown', keepFocus);
    };

    prize.querySelector('.modal-close').addEventListener('click', closePrize);

    prizeForm.addEventListener('submit', function (event) {
      event.preventDefault();
      if (!/^\S+@\S+\.\S+$/.test(prizeEmail.value)) {
        prizeEmail.classList.add('is-invalid');
        return;
      }
      prizeForm.hidden = true;
      document.getElementById('prize-text').textContent = "You're in the draw! Good luck. We'll email the winner on 1 February.";
    });

    prizeEmail.addEventListener('input', function () {
      prizeEmail.classList.remove('is-invalid');
    });

    if (!recalled('su-prize-seen')) {
      setTimeout(openPrize, 3000);
    }
  }

  // Support tabs
  var tabs = Array.prototype.slice.call(document.querySelectorAll('[role="tab"]'));
  tabs.forEach(function (tab) {
    tab.addEventListener('click', function () {
      tabs.forEach(function (other) {
        var selected = other === tab;
        var panel = document.getElementById(other.getAttribute('aria-controls'));
        other.setAttribute('aria-selected', selected ? 'true' : 'false');
        other.tabIndex = selected ? 0 : -1;
        other.classList.toggle('active', selected);
        panel.hidden = !selected;
        panel.classList.toggle('active', selected);
      });
    });
  });

  // Tickets
  var form = document.getElementById('booking-form');
  if (form) {
    var ticketGroup = form.querySelector('.ticket-options');
    var options = Array.prototype.slice.call(form.querySelectorAll('.ticket-option'));
    var quantity = document.getElementById('quantity');

    var updateSummary = function () {
      if (!selectedTicket) return;
      var qty = parseInt(quantity.value, 10) || 1;
      var subtotal = prices[selectedTicket] * qty;
      document.getElementById('summary-ticket').textContent = qty + ' × ' + names[selectedTicket];
      document.getElementById('summary-subtotal').textContent = money(subtotal);
      document.getElementById('summary-fee').textContent = money(1.5);
      document.getElementById('summary-total').textContent = money(subtotal + 1.5);
    };

    options.forEach(function (option) {
      option.addEventListener('click', function () {
        options.forEach(function (other) {
          other.classList.toggle('selected', other === option);
        });
        selectedTicket = option.dataset.ticket;
        ticketGroup.classList.remove('is-invalid');
        updateSummary();
      });
    });

    quantity.addEventListener('change', updateSummary);

    form.querySelectorAll('.field input').forEach(function (input) {
      input.addEventListener('input', function () {
        input.classList.remove('is-invalid');
      });
    });

    var terms = document.getElementById('terms');
    terms.addEventListener('change', function () {
      terms.parentNode.classList.remove('is-invalid');
    });

    var dialog = document.getElementById('confirmation');
    var dialogBackdrop = document.getElementById('dialog-backdrop');

    var formError = document.getElementById('form-error');
    var rules = [
      { id: 'full-name', test: /\S/, message: 'Error' },
      { id: 'email', test: /^\S+@\S+\.\S+$/, message: 'Invalid input' },
      { id: 'student-id', test: /^\d{9}$/, message: 'Validation error: STU_ID_FMT', clear: true }
    ];

    var showError = function (after, message) {
      var note = document.createElement('span');
      note.className = 'field-error';
      note.textContent = message;
      after.insertAdjacentElement('afterend', note);
    };

    form.addEventListener('submit', function (event) {
      event.preventDefault();
      var valid = true;
      form.querySelectorAll('.field-error').forEach(function (note) {
        note.remove();
      });
      rules.forEach(function (rule) {
        var input = document.getElementById(rule.id);
        var bad = !rule.test.test(input.value.trim());
        input.classList.toggle('is-invalid', bad);
        if (!bad) return;
        valid = false;
        showError(input, rule.message);
        if (rule.clear) input.value = '';
      });
      terms.parentNode.classList.toggle('is-invalid', !terms.checked);
      if (!terms.checked) {
        valid = false;
        showError(terms.parentNode, 'Error');
      }
      if (!selectedTicket) {
        ticketGroup.classList.add('is-invalid');
        valid = false;
      }
      formError.hidden = valid;
      if (valid) {
        dialog.hidden = false;
        dialogBackdrop.hidden = false;
      }
    });

    dialog.querySelector('.dialog-close').addEventListener('click', function () {
      dialog.hidden = true;
      dialogBackdrop.hidden = true;
    });
  }

  // FAQs
  document.querySelectorAll('.faq-q').forEach(function (button) {
    button.addEventListener('click', function () {
      var answer = document.getElementById(button.getAttribute('aria-controls'));
      answer.hidden = !answer.hidden;
      button.classList.toggle('open', !answer.hidden);
    });
  });

  // Save event
  var save = document.querySelector('.save-btn');
  if (save) {
    save.addEventListener('click', function () {
      save.setAttribute('aria-pressed', save.getAttribute('aria-pressed') === 'true' ? 'false' : 'true');
    });
  }
})();

document.querySelectorAll('.menu-toggle').forEach(function (toggle) {
  toggle.addEventListener('click', function () {
    toggle.closest('.site-header').classList.toggle('menu-open');
  });
});
