(function () {
  const cfg = window.SWORNSEAL_CONFIG || {};

  // Populate config-bound text nodes & links across all pages
  document.querySelectorAll('[data-cfg]').forEach((el) => {
    const k = el.getAttribute('data-cfg');
    if (cfg[k]) el.textContent = cfg[k];
  });
  document.querySelectorAll('[data-tel-link]').forEach((el) => {
    if (cfg.PHONE_TEL) el.setAttribute('href', 'tel:' + cfg.PHONE_TEL);
  });
  document.querySelectorAll('[data-email-link]').forEach((el) => {
    if (cfg.CONTACT_EMAIL) el.setAttribute('href', 'mailto:' + cfg.CONTACT_EMAIL);
  });

  // Mobile navigation drawer
  const navToggle = document.getElementById('navToggle');
  const mobileMenu = document.getElementById('mobileMenu');
  if (navToggle && mobileMenu) {
    navToggle.addEventListener('click', () => {
      const open = mobileMenu.classList.toggle('open');
      navToggle.setAttribute('aria-expanded', open ? 'true' : 'false');
    });
  }

  // Highlight active navigation link
  const curFile = (window.location.pathname.split('/').pop() || 'index.html').toLowerCase();
  document.querySelectorAll('.nav-links a, .mobile-menu a').forEach((a) => {
    const href = (a.getAttribute('href') || '').toLowerCase();
    if (href === curFile || (curFile === '' && href === 'index.html')) {
      a.classList.add('active');
    }
  });

  // Interactive quote calculator (present on index.html)
  const els = {
    vertical: document.getElementById('serviceVertical'),
    zone: document.getElementById('serviceZone'),
    acts: document.getElementById('actCount'),
    timing: document.getElementById('timingTier'),
    witness: document.getElementById('addonWitness'),
    print: document.getElementById('addonPrint'),
    name: document.getElementById('clientName'),
    phone: document.getElementById('clientPhone'),
    addr: document.getElementById('meetingAddress'),
    consent: document.getElementById('feeConsent'),
    consentErr: document.getElementById('consentErr'),
    actSummary: document.getElementById('actSummary'),
    zoneSummary: document.getElementById('zoneSummary'),
    serviceSummary: document.getElementById('serviceSummary'),
    addonRow: document.getElementById('addonRow'),
    addonSummary: document.getElementById('addonSummary'),
    notaryFeeVal: document.getElementById('notaryFeeVal'),
    travelFeeVal: document.getElementById('travelFeeVal'),
    serviceFeeVal: document.getElementById('serviceFeeVal'),
    addonFeeVal: document.getElementById('addonFeeVal'),
    grandTotalVal: document.getElementById('grandTotalVal'),
    smsBtn: document.getElementById('smsDispatchBtn'),
    emailBtn: document.getElementById('emailDispatchBtn'),
    copyBtn: document.getElementById('copyQuoteBtn'),
    copyFeedback: document.getElementById('copyFeedback'),
    hiddenQuoteSummary: document.getElementById('hiddenQuoteSummary'),
    onlineBookingForm: document.getElementById('onlineBookingForm')
  };

  if (!els.vertical) return;

  const ZONE_FEES = {
    southfield_office: { fee: 0, label: 'Southfield Office Walk-In (By Appt)' },
    oakland: { fee: 55, label: 'Oakland County Mobile Dispatch' },
    wayne: { fee: 65, label: 'Wayne County Mobile Dispatch' },
    macomb: { fee: 75, label: 'Macomb County Mobile Dispatch' },
    washtenaw: { fee: 85, label: 'Washtenaw County Mobile Dispatch' }
  };

  const VERTICAL_FEES = {
    emergency_247: { fee: 0, label: 'SwornSeal 24/7 Emergency / Mobile' },
    contractor_build: { fee: 20, label: 'SwornSeal Build Draw / Lien Waiver Prep' },
    apostille: { fee: 195, label: 'SwornSeal Michigan Apostille Concierge & Lansing Courier' },
    closings: { fee: 125, label: 'SwornSeal Loan Signing / Real Estate Facilitation' },
    walkin: { fee: 0, label: 'Southfield Office Walk-In' }
  };

  const TIMING_FEES = {
    standard: { fee: 0, label: 'Standard Daytime' },
    rush: { fee: 35, label: 'Same-Day 2-Hour Rush' },
    afterhours: { fee: 65, label: 'After-Hours / Weekend / Hospital Bedside' }
  };

  function money(n) {
    return '$' + n.toFixed(2);
  }

  function buildDispatchText(state) {
    const client = els.name.value.trim() || 'New Client';
    const cb = els.phone.value.trim() || 'Not provided';
    const loc = els.addr.value.trim() || 'TBD';
    return [
      'SWORNSEAL NOTARY DISPATCH REQUEST',
      `Service: ${state.vertLabel}`,
      `Zone: ${state.zoneLabel}`,
      `Timing: ${state.timeLabel}`,
      `Acts: ${state.acts} ($${state.notaryFee.toFixed(2)} statutory MCL 55.285)`,
      `Travel: ${money(state.travelFee)} | Service/Priority: ${money(state.serviceFee)} | Add-ons: ${money(state.addonFee)}`,
      `ESTIMATED TOTAL: ${money(state.total)} (agreed upfront)`,
      `Client: ${client} (${cb})`,
      `Location / Docs: ${loc}`
    ].join('\n');
  }

  function updateQuote() {
    let acts = parseInt(els.acts.value, 10);
    if (isNaN(acts) || acts < 1) acts = 1;
    if (acts > 25) acts = 25;

    if (els.vertical.value === 'walkin') {
      els.zone.value = 'southfield_office';
    }

    const z = ZONE_FEES[els.zone.value] || ZONE_FEES.oakland;
    const v = VERTICAL_FEES[els.vertical.value] || VERTICAL_FEES.emergency_247;
    const t = TIMING_FEES[els.timing.value] || TIMING_FEES.standard;

    const notaryFee = acts * 10;
    const travelFee = z.fee;
    const serviceFee = v.fee + t.fee;

    let addonFee = 0;
    const addonNames = [];
    if (els.witness.checked) {
      addonFee += 35;
      addonNames.push('Witness ($35)');
    }
    if (els.print.checked) {
      addonFee += 25;
      addonNames.push('Print & Scanback ($25)');
    }

    const total = notaryFee + travelFee + serviceFee + addonFee;

    els.actSummary.textContent = `${acts} notarial act${acts > 1 ? 's' : ''} × $10.00 (MCL 55.285 cap)`;
    els.zoneSummary.textContent = z.label;
    els.serviceSummary.textContent = `${v.label} • ${t.label}`;

    els.notaryFeeVal.textContent = money(notaryFee);
    els.travelFeeVal.textContent = money(travelFee);
    els.serviceFeeVal.textContent = money(serviceFee);

    if (addonFee > 0) {
      els.addonRow.style.display = 'flex';
      els.addonSummary.textContent = addonNames.join(' + ');
      els.addonFeeVal.textContent = money(addonFee);
    } else {
      els.addonRow.style.display = 'none';
    }

    els.grandTotalVal.textContent = money(total);

    const summary = buildDispatchText({
      acts,
      notaryFee,
      travelFee,
      serviceFee,
      addonFee,
      total,
      vertLabel: v.label,
      zoneLabel: z.label,
      timeLabel: t.label
    });

    const smsNum = cfg.PHONE_TEL || '+12489961874';
    const emailAddr = cfg.CONTACT_EMAIL || 'swornseal@gmail.com';
    if (els.smsBtn) els.smsBtn.href = `sms:${smsNum}?&body=${encodeURIComponent(summary)}`;
    if (els.emailBtn) els.emailBtn.href = `mailto:${emailAddr}?subject=${encodeURIComponent('SwornSeal Notary Dispatch Request — ' + money(total))}&body=${encodeURIComponent(summary)}`;
    if (els.hiddenQuoteSummary) els.hiddenQuoteSummary.value = summary;
    return summary;
  }

  function validateConsent(e) {
    if (els.consent && !els.consent.checked) {
      if (e) e.preventDefault();
      if (els.consentErr) els.consentErr.style.display = 'block';
      return false;
    }
    if (els.consentErr) els.consentErr.style.display = 'none';
    return true;
  }

  ['change', 'input'].forEach((evt) => {
    ['serviceVertical', 'serviceZone', 'actCount', 'timingTier', 'addonWitness', 'addonPrint', 'clientName', 'clientPhone', 'meetingAddress'].forEach((id) => {
      const node = document.getElementById(id);
      if (node) node.addEventListener(evt, updateQuote);
    });
  });

  if (els.smsBtn) els.smsBtn.addEventListener('click', validateConsent);
  if (els.emailBtn) els.emailBtn.addEventListener('click', validateConsent);
  if (els.onlineBookingForm) {
    els.onlineBookingForm.addEventListener('submit', (e) => {
      updateQuote();
      if (!validateConsent(e)) return;
      const nm = document.getElementById('formClientName');
      const ph = document.getElementById('formClientPhone');
      const loc = document.getElementById('formLocation');
      if (nm) nm.value = els.name.value.trim() || 'Not specified';
      if (ph) ph.value = els.phone.value.trim() || 'Not specified';
      if (loc) loc.value = els.addr.value.trim() || 'Not specified';
    });
  }

  if (els.consent) {
    els.consent.addEventListener('change', () => {
      if (els.consent.checked && els.consentErr) els.consentErr.style.display = 'none';
    });
  }

  if (els.copyBtn) {
    els.copyBtn.addEventListener('click', () => {
      if (!validateConsent()) return;
      const txt = updateQuote();
      navigator.clipboard.writeText(txt).then(() => {
        els.copyFeedback.textContent = 'Dispatch quote copied to clipboard!';
        setTimeout(() => { els.copyFeedback.textContent = ''; }, 3000);
      }).catch(() => {
        els.copyFeedback.textContent = 'Ready — click Text or Online Request above.';
      });
    });
  }

  window.selectVertical = function (val) {
    els.vertical.value = val;
    if (val === 'emergency_247') {
      els.timing.value = 'afterhours';
    } else if (val === 'contractor_build') {
      els.timing.value = 'rush';
    } else {
      els.timing.value = 'standard';
    }
    updateQuote();
  };

  updateQuote();
})();
