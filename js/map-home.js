(() => {
  'use strict';
  const map = document.querySelector('.map-experience');
  const panel = document.querySelector('#map-selection');
  const locations = {
    mccaul: {
      name: 'McCaul Street', address: '63 McCaul St, Toronto, ON M5T 2W7',
      arrival: 'Inside Offline Studios · Walk-ins welcome', phone: '(416) 986-2677',
      telephone: '+14169862677', directions: '63 McCaul St Toronto'
    },
    carlton: {
      name: 'Carlton Street', address: '27 Carlton St, Unit 507, Toronto, ON M5B 1L4',
      arrival: 'Buzz 507 after 5 pm on weekdays and on weekends', phone: '(437) 244-3755',
      telephone: '+14372443755', directions: '27 Carlton St Toronto'
    }
  };
  const hero = document.querySelector('.map-hero');
  const mobile = window.matchMedia('(max-width: 700px)');
  const reducedMotion = window.matchMedia('(prefers-reduced-motion: reduce)');
  const closeButton = panel.querySelector('.panel-close');
  let selectedKey = null;
  let returnFocus = null;
  function closePanel() {
    panel.hidden = true;
    hero.classList.remove('panel-open');
    document.body.classList.remove('map-panel-open');
    document.querySelectorAll('[data-studio]').forEach(pin => pin.setAttribute('aria-expanded', 'false'));
    document.querySelector('#map-status').textContent = 'Location details closed. Select either studio marker to reopen.';
    if (returnFocus) returnFocus.focus({ preventScroll: true });
  }
  closeButton.addEventListener('click', closePanel);
  document.addEventListener('keydown', event => {
    if (event.key === 'Escape' && !panel.hidden) { event.preventDefault(); closePanel(); }
  });
  function select(key, trigger) {
    const wasClosed = panel.hidden;
    selectedKey = key;
    returnFocus = trigger || document.querySelector('[data-studio="' + key + '"]');
    panel.hidden = false;
    hero.classList.add('panel-open');
    document.body.classList.add('map-panel-open');

    const studio = locations[key];
    document.querySelector('#booking-pending').hidden=true;
    const book=document.querySelector('#selected-book'), heroBook=document.querySelector('#hero-book');
    for(const action of [book,heroBook]){
      action.href='scheduling.html?studio='+key;action.dataset.bookStudio=key;action.removeAttribute('aria-disabled');action.textContent='Book an appointment';
    }
    document.querySelector('#booking-availability').textContent=key==='carlton'?'Book online. Buzz 507 after 5 pm on weekdays and on weekends.':'Book online or walk in during studio hours.';

    document.querySelector('#selected-call').href = 'tel:' + studio.telephone;
    document.querySelector('#selected-call').textContent = 'Call ' + (key === 'mccaul' ? 'McCaul' : 'Carlton');
    document.querySelectorAll('[data-choose-studio]').forEach(button => button.setAttribute('aria-pressed', String(button.dataset.chooseStudio === key)));
    document.dispatchEvent(new CustomEvent('studio-changed', {detail:{key,studio}}));
    document.querySelector('#selected-name').textContent = studio.name;
    document.querySelector('#selected-address').textContent = studio.address;
    document.querySelector('#selected-arrival').textContent = studio.arrival;
    const phone = document.querySelector('#selected-phone');
    phone.textContent = studio.phone;
    phone.href = 'tel:' + studio.telephone;
    phone.setAttribute('aria-label', 'Call ' + studio.name + ' studio at ' + studio.phone);
    const directions = document.querySelector('#selected-directions');
    directions.href = 'https://www.google.com/maps/search/?api=1&query=' + encodeURIComponent(studio.directions);
    directions.setAttribute('aria-label', 'Get directions to ' + studio.name + ' studio');
    const details = document.querySelector('#selected-link');
    details.href = 'location-' + key + '.html';
    details.setAttribute('aria-label', 'View ' + studio.name + ' studio details');
    document.querySelectorAll('[data-studio]').forEach(pin => {
      pin.setAttribute('aria-current', String(pin.dataset.studio === key));
      pin.setAttribute('aria-controls', 'map-selection');
      pin.setAttribute('aria-expanded', String(pin.dataset.studio === key));
    });
    document.querySelector('#map-status').textContent = studio.name + ' selected. Address, hours, phone and directions are shown in the map panel.';
  }
  document.querySelectorAll('[data-studio]').forEach(pin => pin.addEventListener('click', event => {
    if (event.metaKey || event.ctrlKey || event.shiftKey || event.altKey) return;
    event.preventDefault();
    select(pin.dataset.studio);
  }));
  document.addEventListener('studio-select', event => select(event.detail.key, event.detail.trigger));
  document.querySelectorAll('[data-choose-studio]').forEach(button => button.addEventListener('click', () => select(button.dataset.chooseStudio, button)));
  mobile.addEventListener('change', () => {if(mobile.matches) select(selectedKey || 'mccaul');});
  // Start unobstructed; a marker opens this non-modal panel.
  document.querySelectorAll('[data-studio]').forEach(pin => {
    pin.setAttribute('aria-controls', 'map-selection');
    pin.setAttribute('aria-expanded', 'false');
  });
  if(mobile.matches) select('mccaul');
})();
