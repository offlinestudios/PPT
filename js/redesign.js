/* Redesign runtime: booking modal, mobile drawer, FAQ accordion.
   Progressive enhancement — every control is a real link/button without JS. */
(function () {
  'use strict';

  var CONFIG = window.PPT_BOOKING_INTENTS_CONFIG || {};
  var WEBHOOK_URL =
    CONFIG.endpointUrl ||
    'https://ppt-booking-intents.summer-frog-a66e.workers.dev/';
  var SQUARE_SRC = 'https://square.site/appointments/buyer/widget/5fkwsauqjb7usp/L7T8SMADNB80P';
  var ATTRIBUTION_STORAGE_KEY = 'pptAttribution';
  var CLICK_ID_KEYS = ['gclid', 'gbraid', 'wbraid', 'fbclid'];
  var CAMPAIGN_KEYS = ['utm_source', 'utm_medium', 'utm_campaign', 'utm_term', 'utm_content'];
  var ATTRIBUTION_KEYS = CLICK_ID_KEYS.concat(CAMPAIGN_KEYS);
  var SESSION_KEY = 'pptSquareBookingSessionId';
  var STATE_KEY = 'pptSquareBookingIntentState';
  var PAGE_VIEW_TTL_MS = 30 * 60 * 1000;
  var body = document.body;

  /* ---- Toronto operating status ---- */
  var TORONTO_TIME_ZONE = 'America/Toronto';
  var OPERATING_HOURS = {
    Sunday: { opensAt: 12 * 60, closesAt: 18 * 60, opensLabel: '12 PM', closesLabel: '6 PM' },
    Monday: { opensAt: 9 * 60, closesAt: 19 * 60, opensLabel: '9 AM', closesLabel: '7 PM' },
    Tuesday: { opensAt: 9 * 60, closesAt: 19 * 60, opensLabel: '9 AM', closesLabel: '7 PM' },
    Wednesday: { opensAt: 9 * 60, closesAt: 19 * 60, opensLabel: '9 AM', closesLabel: '7 PM' },
    Thursday: { opensAt: 9 * 60, closesAt: 19 * 60, opensLabel: '9 AM', closesLabel: '7 PM' },
    Friday: { opensAt: 9 * 60, closesAt: 19 * 60, opensLabel: '9 AM', closesLabel: '7 PM' },
    Saturday: { opensAt: 12 * 60, closesAt: 18 * 60, opensLabel: '12 PM', closesLabel: '6 PM' }
  };
  var DAYS = Object.keys(OPERATING_HOURS);

  function getTorontoTime(now) {
    var parts = new Intl.DateTimeFormat('en-CA', {
      timeZone: TORONTO_TIME_ZONE,
      weekday: 'long',
      hour: '2-digit',
      minute: '2-digit',
      hourCycle: 'h23'
    }).formatToParts(now);
    var values = {};

    parts.forEach(function (part) {
      values[part.type] = part.value;
    });

    return {
      day: values.weekday,
      minutes: Number(values.hour) * 60 + Number(values.minute)
    };
  }

  function getOperatingStatus(now) {
    var torontoTime = getTorontoTime(now || new Date());
    var hours = OPERATING_HOURS[torontoTime.day];
    if (!hours) return null;

    if (torontoTime.minutes >= hours.opensAt && torontoTime.minutes < hours.closesAt) {
      return {
        isOpen: true,
        text: 'Open now · Closes at ' + hours.closesLabel
      };
    }

    if (torontoTime.minutes < hours.opensAt) {
      return {
        isOpen: false,
        text: 'Closed now · Opens today at ' + hours.opensLabel
      };
    }

    var nextDay = DAYS[(DAYS.indexOf(torontoTime.day) + 1) % DAYS.length];
    return {
      isOpen: false,
      text: 'Closed now · Opens tomorrow at ' + OPERATING_HOURS[nextDay].opensLabel
    };
  }

  function updateOperatingStatus() {
    var badge = document.querySelector('[data-business-status]');
    if (!badge || !window.Intl || !Intl.DateTimeFormat) return;

    try {
      var status = getOperatingStatus(new Date());
      var text = badge.querySelector('[data-business-status-text]');
      if (!status || !text) return;

      badge.classList.toggle('is-open', status.isOpen);
      badge.classList.toggle('is-closed', !status.isOpen);
      text.textContent = status.text;
    } catch (error) {
      // The static hours remain visible if the browser cannot resolve Toronto time.
    }
  }

  updateOperatingStatus();
  window.setInterval(updateOperatingStatus, 60 * 1000);

  /* ---- booking modal ---- */
  var overlay = document.querySelector('.book-overlay');
  var frame = overlay && overlay.querySelector('iframe');
  var inlineFrame = document.querySelector('.booker iframe[src*="square.site/appointments/buyer/widget/"]');
  var lastFocus = null;
  var bookingSessionId = null;

  function isConfigured() {
    return Boolean(WEBHOOK_URL);
  }

  function uuid() {
    if (window.crypto && typeof window.crypto.randomUUID === 'function') {
      return window.crypto.randomUUID();
    }

    return 'ppt-' + Date.now() + '-' + Math.random().toString(16).slice(2);
  }

  function getSessionId() {
    if (bookingSessionId) return bookingSessionId;

    try {
      bookingSessionId = sessionStorage.getItem(SESSION_KEY);
      if (bookingSessionId) return bookingSessionId;
      bookingSessionId = uuid();
      sessionStorage.setItem(SESSION_KEY, bookingSessionId);
      return bookingSessionId;
    } catch (error) {
      bookingSessionId = uuid();
      return bookingSessionId;
    }
  }

  function readState() {
    try {
      return JSON.parse(localStorage.getItem(STATE_KEY) || '{}');
    } catch (error) {
      return {};
    }
  }

  function writeState(state) {
    try {
      localStorage.setItem(STATE_KEY, JSON.stringify(state));
    } catch (error) {
      console.warn('Unable to persist Square booking intent state', error);
    }
  }

  function shouldSendPageView(sessionId) {
    var state = readState();
    var pageView = state.pageView || {};

    if (pageView.sessionId !== sessionId || pageView.squareBookingUrl !== SQUARE_SRC) return true;
    if (!pageView.sentAt) return true;

    return Date.now() - Date.parse(pageView.sentAt) > PAGE_VIEW_TTL_MS;
  }

  function markEvent(key, payload) {
    var state = readState();
    state[key] = payload;
    writeState(state);
  }

  function getSearchParams() {
    try {
      return new URLSearchParams(window.location.search || '');
    } catch (error) {
      return new URLSearchParams();
    }
  }

  function readStoredAttribution() {
    try {
      return JSON.parse(localStorage.getItem(ATTRIBUTION_STORAGE_KEY) || 'null') || {};
    } catch (error) {
      return {};
    }
  }

  function readAttribution() {
    var live = window.pptAttribution || {};
    var stored = readStoredAttribution();
    var params = getSearchParams();
    var incoming = {};

    ATTRIBUTION_KEYS.forEach(function (key) {
      var value = params.get(key);
      if (value) incoming[key] = value;
    });

    var attribution = {};

    ATTRIBUTION_KEYS.forEach(function (key) {
      attribution[key] = live[key] || incoming[key] || stored[key] || '';
    });

    attribution.firstLandingPage =
      live.firstLandingPage ||
      stored.firstLandingPage ||
      window.location.href;
    attribution.latestLandingPage =
      live.latestLandingPage ||
      window.location.href;
    attribution.firstSeenAt =
      live.firstSeenAt ||
      stored.firstSeenAt ||
      '';
    attribution.lastSeenAt =
      live.lastSeenAt ||
      stored.lastSeenAt ||
      '';
    attribution.referrer =
      live.referrer ||
      stored.referrer ||
      document.referrer ||
      '';

    if (!attribution.utm_source && attribution.gclid) {
      attribution.utm_source = 'google';
    }

    if (!attribution.utm_medium && (attribution.gclid || attribution.gbraid || attribution.wbraid)) {
      attribution.utm_medium = 'cpc';
    }

    return attribution;
  }

  function normalizeMarketingChannel(attribution) {
    var source = String(attribution.utm_source || '').trim().toLowerCase();
    var referrer = String(attribution.referrer || '').toLowerCase();

    if (attribution.marketingChannel) return attribution.marketingChannel;
    if (source === 'ig' || source === 'instagram' || referrer.indexOf('instagram.com') !== -1) {
      return 'Instagram';
    }
    if (
      source === 'fb' ||
      source === 'facebook' ||
      source === 'meta' ||
      referrer.indexOf('facebook.com') !== -1 ||
      attribution.fbclid
    ) {
      return 'Facebook';
    }
    if (source === 'google' || attribution.gclid || attribution.gbraid || attribution.wbraid) {
      return 'Google';
    }
    if (source) return source;
    if (referrer) return 'Other referral';
    return 'Direct / unknown';
  }

  function basePayload(sessionId) {
    var attribution = readAttribution();

    return {
      source: 'passport-photo-toronto-site',
      booking_platform: 'square_appointments',
      matching_strategy: 'time_window_approximation',
      booking_session_id: sessionId,
      page_url: window.location.href,
      scheduling_page_url: window.location.href,
      square_booking_url: SQUARE_SRC,
      captured_at: new Date().toISOString(),
      timezone: Intl.DateTimeFormat().resolvedOptions().timeZone || 'America/Toronto',
      user_agent: navigator.userAgent || '',
      gclid: attribution.gclid || '',
      gbraid: attribution.gbraid || '',
      wbraid: attribution.wbraid || '',
      fbclid: attribution.fbclid || '',
      marketing_channel: normalizeMarketingChannel(attribution),
      utm_source: attribution.utm_source || '',
      utm_medium: attribution.utm_medium || '',
      utm_campaign: attribution.utm_campaign || '',
      utm_term: attribution.utm_term || '',
      utm_content: attribution.utm_content || '',
      first_landing_page: attribution.firstLandingPage || window.location.href,
      latest_landing_page: attribution.latestLandingPage || window.location.href,
      first_seen_at: attribution.firstSeenAt || '',
      last_seen_at: attribution.lastSeenAt || '',
      referrer: attribution.referrer || document.referrer || ''
    };
  }

  function sendPayload(payload) {
    if (!isConfigured()) {
      console.warn('PPT booking intents endpoint is not configured.');
      return Promise.resolve(false);
    }

    return fetch(WEBHOOK_URL, {
      method: 'POST',
      headers: {
        'Content-Type': 'application/json'
      },
      body: JSON.stringify(payload),
      mode: 'cors',
      keepalive: true
    })
      .then(function (response) {
        if (!response.ok) {
          throw new Error('Booking-intent endpoint returned HTTP ' + response.status);
        }
        return true;
      })
      .catch(function (error) {
        console.warn('Unable to send Square booking payload', error);
        return false;
      });
  }

  function sendCustomEvent(sessionId, eventName, reason) {
    var payload = basePayload(sessionId);
    payload.event = eventName;
    payload.interaction_reason = reason || '';
    return sendPayload(payload);
  }

  window.pptBookingIntents = {
    getSessionId: getSessionId,
    isConfigured: isConfigured,
    sendCustomEvent: sendCustomEvent
  };

  function sendPageView(sessionId, surface) {
    var payload = basePayload(sessionId);
    payload.event = 'square_booking_page_view';

    return sendPayload(payload).then(function (sent) {
      if (sent) {
        markEvent('pageView', {
          sessionId: sessionId,
          sentAt: payload.captured_at,
          surface: surface,
          squareBookingUrl: payload.square_booking_url
        });
      }
      return sent;
    });
  }

  function sendInteraction(sessionId, reason) {
    var state = readState();

    if (state.firstInteraction && state.firstInteraction.sessionId === sessionId && state.firstInteraction.squareBookingUrl === SQUARE_SRC) {
      return Promise.resolve(false);
    }

    var payload = basePayload(sessionId);
    payload.event = 'square_booking_widget_interaction';
    payload.interaction_reason = reason;

    return sendPayload(payload).then(function (sent) {
      if (sent) {
        markEvent('firstInteraction', {
          sessionId: sessionId,
          sentAt: payload.captured_at,
          reason: reason,
          squareBookingUrl: payload.square_booking_url
        });
      }
      return sent;
    });
  }

  function hasClickId(attribution) {
    return Boolean(attribution.gclid || attribution.gbraid || attribution.wbraid || attribution.fbclid);
  }

  function isSquareOrigin(origin) {
    try {
      var host = new URL(origin).hostname;
      return host === 'square.site' || host.endsWith('.square.site') || host === 'squareup.com' || host.endsWith('.squareup.com');
    } catch (error) {
      return false;
    }
  }

  function sendBookingConfirmed(sessionId, source, detail) {
    var state = readState();
    if (state.confirmed && state.confirmed.sessionId === sessionId) {
      return Promise.resolve(false);
    }

    var payload = basePayload(sessionId);
    // An undocumented widget message is a signal, not a verified booking.
    payload.event = 'square_booking_confirmation_signal';
    payload.matching_strategy = 'unverified_widget_signal';
    payload.confirmation_source = source;
    payload.confirmation_detail = String(detail || '').slice(0, 300);
    payload.page_url = window.location.href;

    return sendPayload(payload).then(function (sent) {
      if (sent) {
        markEvent('confirmed', {
          sessionId: sessionId,
          sentAt: payload.captured_at,
          source: source
        });
      }
      return sent;
    });
  }

  function sendLandingPageView(sessionId) {
    var attribution = window.pptAttribution || {};
    if (!hasClickId(attribution)) return Promise.resolve(false);

    var key = window.location.pathname + (window.location.search || '');
    var state = readState();
    var seen = state.pageViews || {};
    var paths = seen.sessionId === sessionId && Array.isArray(seen.paths) ? seen.paths : [];
    if (paths.indexOf(key) !== -1) return Promise.resolve(false);

    var payload = basePayload(sessionId);
    payload.event = 'site_page_view';
    payload.page_path = key;

    return sendPayload(payload).then(function (sent) {
      if (sent) {
        markEvent('pageViews', {
          sessionId: sessionId,
          paths: paths.concat([key]).slice(-20)
        });
      }
      return sent;
    });
  }

  function trackBookingEntry(surface, reason) {
    var sessionId = getSessionId();

    if (shouldSendPageView(sessionId)) {
      sendPageView(sessionId, surface);
    }

    if (reason) {
      sendInteraction(sessionId, reason);
    }
  }

  // Shared location-aware UI owns rendering; retain the established attribution pipeline.
  document.addEventListener('ppt:booking-open', function (event) {
    var detail = event.detail || {};
    if (!/^https:\/\/square\.site\/appointments\/buyer\/widget\/5fkwsauqjb7usp\/(L7T8SMADNB80P|LV053D3F53X24)$/.test(detail.url || '')) return;
    SQUARE_SRC = detail.url;
    trackBookingEntry(detail.surface, detail.surface === 'booking_modal' ? 'open_button_click' : 'studio_selection');
    if (detail.surface === 'booking_modal' && typeof window.gtag === 'function') {
      window.gtag('event', 'book_click', {studio: detail.studio, link_url: detail.url});
    }
  });

  function openBooking(e) {
    if (e) e.preventDefault();
    if (!overlay) return;
    lastFocus = overlay._bookingOpener || document.activeElement;
    // Lazy-load the Square widget on first open so it never blocks page load.
    if (frame && !frame.getAttribute('src')) frame.setAttribute('src', SQUARE_SRC);
    body.classList.add('book-open');
    var close = overlay.querySelector('.book-close');
    if (close) close.focus();
    // Attribution is independent of rendering the booking UI.
    window.setTimeout(function () { trackBookingEntry('booking_modal', 'open_button_click'); }, 0);
  }

  function closeBooking() {
    if (!overlay) return;
    body.classList.remove('book-open');
    if (lastFocus && lastFocus.focus) lastFocus.focus();
  }

  document.addEventListener('click', function (e) {
    var opener = e.target.closest('[data-book]');
    if (opener) { openBooking(e); return; }
    if (e.target.closest('.book-close') || e.target.closest('.book-backdrop')) {
      e.preventDefault();
      closeBooking();
    }
  });

  /* ---- mobile drawer ---- */
  function setDrawer(open) { body.classList.toggle('drawer-open', open); }

  document.addEventListener('click', function (e) {
    if (e.target.closest('.hamburger')) { e.preventDefault(); setDrawer(true); return; }
    if (e.target.closest('.drawer-close') || e.target.closest('.drawer-backdrop')) {
      e.preventDefault();
      setDrawer(false);
    }
  });

  if (inlineFrame) {
    trackBookingEntry('inline_scheduler', '');
    inlineFrame.addEventListener('focus', function () {
      sendInteraction(getSessionId(), 'inline_iframe_focus');
    });
  }

  /* ---- FAQ accordion ---- */
  document.addEventListener('click', function (e) {
    var q = e.target.closest('.faq-q');
    if (!q) return;
    var item = q.parentElement;
    var open = item.classList.toggle('open');
    q.setAttribute('aria-expanded', open ? 'true' : 'false');
    var icon = q.querySelector('.icon');
    if (icon) icon.textContent = open ? '−' : '+';
  });

  /* ---- behaviour events (GA4 only) ---- */
  function gaEvent(name, params) {
    try {
      if (typeof window.gtag === 'function') {
        window.gtag('event', name, params || {});
      }
    } catch (error) {
      /* analytics must never break the page */
    }
  }

  document.addEventListener('click', function (event) {
    var link = event.target && event.target.closest ? event.target.closest('a,button') : null;
    if (!link) return;

    var href = (link.getAttribute('href') || '').toLowerCase();
    var text = (link.textContent || '').trim().slice(0, 60);
    var name = '';

    if (href.indexOf('tel:') === 0) {
      name = 'call_click';
    } else if (href.indexOf('wa.me') !== -1 || href.indexOf('whatsapp') !== -1) {
      name = 'whatsapp_click';
    } else if (href.indexOf('google.com/maps') !== -1 || href.indexOf('maps.google') !== -1 || href.indexOf('maps.apple') !== -1) {
      name = 'directions_click';
    } else if (href.indexOf('square.site/appointments') !== -1 || href.indexOf('scheduling.html') !== -1) {
      name = 'book_click';
    } else if (link.closest('.services, .service-grid, .cards, .service-list')) {
      name = 'service_click';
    }

    if (!name) return;
    if (name === 'book_click' && document.querySelector('script[src^="js/studio-booking.js"]') && (link.hasAttribute('data-book') || href.indexOf('scheduling.html') === 0)) return;
    gaEvent(name, {
      link_url: href.slice(0, 200),
      link_text: text,
      page_path: window.location.pathname
    });
  }, true);

  (function () {
    if (window.location.pathname.indexOf('scheduling') === -1) return;

    var startedAt = Date.now();
    var sent = false;

    function sendDwell() {
      if (sent) return;
      sent = true;
      var seconds = Math.round((Date.now() - startedAt) / 1000);
      if (seconds < 1 || seconds > 3600) return;
      gaEvent('booking_page_dwell', {
        value: seconds,
        page_path: window.location.pathname
      });
    }

    window.addEventListener('pagehide', sendDwell);
  })();

  /* ---- booking confirmation + paid landing page capture ---- */
  window.addEventListener('message', function (event) {
    if (!isSquareOrigin(event.origin)) return;
    var bookingFrame = document.querySelector('.book-overlay iframe,.appointment-dialog iframe,.booker iframe');
    if (!bookingFrame || event.source !== bookingFrame.contentWindow) return;

    var sessionId = getSessionId();
    var text = '';
    try {
      text = typeof event.data === 'string' ? event.data : JSON.stringify(event.data);
    } catch (error) {
      return;
    }
    if (!text) return;

    var lower = text.toLowerCase();
    if (
      lower.indexOf('booking') !== -1 &&
      (lower.indexOf('confirm') !== -1 || lower.indexOf('complete') !== -1 || lower.indexOf('success') !== -1)
    ) {
      sendBookingConfirmed(sessionId, 'widget_message', text);
      return;
    }

    var debugState = readState();
    var debug = debugState.debug || {};
    var count = debug.sessionId === sessionId ? debug.count || 0 : 0;
    if (count < 2) {
      var debugPayload = basePayload(sessionId);
      debugPayload.event = 'square_widget_message';
      debugPayload.message_sample = text.slice(0, 300);
      sendPayload(debugPayload);
      markEvent('debug', { sessionId: sessionId, count: count + 1 });
    }
  });

  document.addEventListener('DOMContentLoaded', function () {
    var sessionId = getSessionId();

    if (window.location.pathname.indexOf('scheduling.html') === -1) {
      sendLandingPageView(sessionId);
    }
  });

  /* ---- escape closes whatever is open ---- */
  document.addEventListener('keydown', function (e) {
    if (e.key !== 'Escape') return;
    if (body.classList.contains('book-open')) closeBooking();
    else if (body.classList.contains('drawer-open')) setDrawer(false);
  });
})();
