/* @ds-bundle: {"format":4,"namespace":"DrovioDesignSystem_6aa839","components":[],"sourceHashes":{"decks/deck-stage.js":"627b46104828","ui_kits/customer_app/App.jsx":"963bf85ddd4f","ui_kits/customer_app/Components.jsx":"dbb8d096f0f8","ui_kits/customer_app/Screens.jsx":"f89875ed3a18","ui_kits/customer_app/ios-frame.jsx":"7219e012110c","ui_kits/operator_dashboard/Components.jsx":"b9256f0ae489","ui_kits/operator_dashboard/Dashboard.jsx":"b6b6a480bc5e"},"inlinedExternals":[],"unexposedExports":[]} */

(() => {

const __ds_ns = (window.DrovioDesignSystem_6aa839 = window.DrovioDesignSystem_6aa839 || {});

const __ds_scope = {};

(__ds_ns.__errors = __ds_ns.__errors || []);

// decks/deck-stage.js
try { (() => {
/**
 * <deck-stage> -- reusable web component for HTML decks.
 *
 * Handles:
 *  (a) speaker notes -- reads <script type="application/json" id="speaker-notes">
 *      and posts {slideIndexChanged: N} to the parent window on nav.
 *  (b) keyboard navigation -- <-/->, PgUp/PgDn, Space, Home/End, number keys.
 *  (c) press R to reset to slide 0 (with a tasteful keyboard hint).
 *  (d) bottom-center overlay showing slide count + hints, fades out on idle.
 *  (e) auto-scaling -- inner canvas is a fixed design size (default 1920x1080)
 *      scaled with `transform: scale()` to fit the viewport, letterboxed.
 *      Set the `noscale` attribute to render at authored size (1:1) -- the
 *      PPTX exporter sets this so its DOM capture sees unscaled geometry.
 *  (f) print -- `@media print` lays every slide out as its own page at the
 *      design size, so the browser's Print -> Save as PDF produces a clean
 *      one-page-per-slide PDF with no extra setup.
 *
 * Slides are HIDDEN, not unmounted. Non-active slides stay in the DOM with
 * `visibility: hidden` + `opacity: 0`, so their state (videos, iframes,
 * form inputs, React trees) is preserved across navigation.
 *
 * Lifecycle event -- the component dispatches a `slidechange` CustomEvent on
 * itself whenever the active slide changes (including the initial mount).
 * The event bubbles and composes out of shadow DOM, so you can listen on
 * the <deck-stage> element or on document:
 *
 *   document.querySelector('deck-stage').addEventListener('slidechange', (e) => {
 *     e.detail.index         // new 0-based index
 *     e.detail.previousIndex // previous index, or -1 on init
 *     e.detail.total         // total slide count
 *     e.detail.slide         // the new active slide element
 *     e.detail.previousSlide // the prior slide element, or null on init
 *     e.detail.reason        // 'init' | 'keyboard' | 'click' | 'tap' | 'api'
 *   });
 *
 * Persistence: none at the deck level. The host app keeps the current slide
 * in its own URL (?slide=) and re-delivers it via location.hash on load, so a
 * bare load with no hash always starts at slide 1.
 *
 * Usage:
 *   <deck-stage width="1920" height="1080">
 *     <section data-label="Title">...</section>
 *     <section data-label="Agenda">...</section>
 *   </deck-stage>
 *
 * Slides are the direct element children of <deck-stage>. Each slide is
 * automatically tagged with:
 *   - data-screen-label="NN Label"   (1-indexed, for comment flow)
 *   - data-om-validate="no_overflowing_text,no_overlapping_text,slide_sized_text"
 */

(() => {
  const DESIGN_W_DEFAULT = 1920;
  const DESIGN_H_DEFAULT = 1080;
  const OVERLAY_HIDE_MS = 1800;
  const VALIDATE_ATTR = 'no_overflowing_text,no_overlapping_text,slide_sized_text';
  const pad2 = n => String(n).padStart(2, '0');
  const stylesheet = `
    :host {
      position: fixed;
      inset: 0;
      display: block;
      background: #000;
      color: #fff;
      font-family: -apple-system, BlinkMacSystemFont, "Helvetica Neue", Helvetica, Arial, sans-serif;
      overflow: hidden;
    }

    .stage {
      position: absolute;
      inset: 0;
      display: flex;
      align-items: center;
      justify-content: center;
    }

    .canvas {
      position: relative;
      transform-origin: center center;
      flex-shrink: 0;
      background: #fff;
      will-change: transform;
    }

    /* Slides live in light DOM (via <slot>) so authored CSS still applies.
       We absolutely position each slotted child to stack them. */
    ::slotted(*) {
      position: absolute !important;
      inset: 0 !important;
      width: 100% !important;
      height: 100% !important;
      box-sizing: border-box !important;
      overflow: hidden;
      opacity: 0;
      pointer-events: none;
      visibility: hidden;
    }
    ::slotted([data-deck-active]) {
      opacity: 1;
      pointer-events: auto;
      visibility: visible;
    }

    /* Tap zones for mobile -- back/forward thirds like Stories.
       Transparent, no visible UI, don't block the overlay. */
    .tapzones {
      position: fixed;
      inset: 0;
      display: flex;
      z-index: 2147482000;
      pointer-events: none;
    }
    .tapzone {
      flex: 1;
      pointer-events: auto;
      -webkit-tap-highlight-color: transparent;
    }
    /* Only activate tap zones on coarse pointers (touch devices). */
    @media (hover: hover) and (pointer: fine) {
      .tapzones { display: none; }
    }

    .overlay {
      position: fixed;
      left: 50%;
      bottom: 22px;
      transform: translate(-50%, 6px) scale(0.92);
      filter: blur(6px);
      display: flex;
      align-items: center;
      gap: 4px;
      padding: 4px;
      background: #000;
      color: #fff;
      border-radius: 999px;
      font-size: 12px;
      font-feature-settings: "tnum" 1;
      letter-spacing: 0.01em;
      opacity: 0;
      pointer-events: none;
      transition: opacity 260ms ease, transform 260ms cubic-bezier(.2,.8,.2,1), filter 260ms ease;
      transform-origin: center bottom;
      z-index: 2147483000;
      user-select: none;
    }
    .overlay[data-visible] {
      opacity: 1;
      pointer-events: auto;
      transform: translate(-50%, 0) scale(1);
      filter: blur(0);
    }

    .btn {
      appearance: none;
      -webkit-appearance: none;
      background: transparent;
      border: 0;
      margin: 0;
      padding: 0;
      color: inherit;
      font: inherit;
      cursor: default;
      display: inline-flex;
      align-items: center;
      justify-content: center;
      height: 28px;
      min-width: 28px;
      border-radius: 999px;
      color: rgba(255,255,255,0.72);
      transition: background 140ms ease, color 140ms ease;
      -webkit-tap-highlight-color: transparent;
    }
    .btn:hover { background: rgba(255,255,255,0.12); color: #fff; }
    .btn:active { background: rgba(255,255,255,0.18); }
    .btn:focus { outline: none; }
    .btn:focus-visible { outline: none; }
    .btn::-moz-focus-inner { border: 0; }
    .btn svg { width: 14px; height: 14px; display: block; }
    .btn.reset {
      font-size: 11px;
      font-weight: 500;
      letter-spacing: 0.02em;
      padding: 0 10px 0 12px;
      gap: 6px;
      color: rgba(255,255,255,0.72);
    }
    .btn.reset .kbd {
      display: inline-flex;
      align-items: center;
      justify-content: center;
      min-width: 16px;
      height: 16px;
      padding: 0 4px;
      font-family: ui-monospace, "SF Mono", Menlo, Consolas, monospace;
      font-size: 10px;
      line-height: 1;
      color: rgba(255,255,255,0.88);
      background: rgba(255,255,255,0.12);
      border-radius: 4px;
    }

    .count {
      font-variant-numeric: tabular-nums;
      color: #fff;
      font-weight: 500;
      padding: 0 8px;
      min-width: 42px;
      text-align: center;
      font-size: 12px;
    }
    .count .sep { color: rgba(255,255,255,0.45); margin: 0 3px; font-weight: 400; }
    .count .total { color: rgba(255,255,255,0.55); }

    .divider {
      width: 1px;
      height: 14px;
      background: rgba(255,255,255,0.18);
      margin: 0 2px;
    }

    /* -- Print: one page per slide, no chrome ----------------------------
       The screen layout stacks every slide at inset:0 inside a scaled
       canvas; for print we want them in document flow at the authored
       design size so the browser paginates one slide per sheet. The
       @page size is set from the width/height attributes via the inline
       <style id="deck-stage-print-page"> that connectedCallback injects
       into <head> (the @page at-rule has no effect inside shadow DOM). */
    @media print {
      :host {
        position: static;
        inset: auto;
        background: none;
        overflow: visible;
        color: inherit;
      }
      .stage { position: static; display: block; }
      .canvas {
        transform: none !important;
        width: auto !important;
        height: auto !important;
        background: none;
        will-change: auto;
      }
      ::slotted(*) {
        position: relative !important;
        inset: auto !important;
        width: var(--deck-design-w) !important;
        height: var(--deck-design-h) !important;
        box-sizing: border-box !important;
        opacity: 1 !important;
        visibility: visible !important;
        pointer-events: auto;
        break-after: page;
        page-break-after: always;
        break-inside: avoid;
        overflow: hidden;
      }
      ::slotted(*:last-child) {
        break-after: auto;
        page-break-after: auto;
      }
      .overlay, .tapzones { display: none !important; }
    }
  `;
  class DeckStage extends HTMLElement {
    static get observedAttributes() {
      return ['width', 'height', 'noscale'];
    }
    constructor() {
      super();
      this._root = this.attachShadow({
        mode: 'open'
      });
      this._index = 0;
      this._slides = [];
      this._notes = [];
      this._hideTimer = null;
      this._mouseIdleTimer = null;
      this._onKey = this._onKey.bind(this);
      this._onResize = this._onResize.bind(this);
      this._onSlotChange = this._onSlotChange.bind(this);
      this._onMouseMove = this._onMouseMove.bind(this);
      this._onTapBack = this._onTapBack.bind(this);
      this._onTapForward = this._onTapForward.bind(this);
    }
    get designWidth() {
      return parseInt(this.getAttribute('width'), 10) || DESIGN_W_DEFAULT;
    }
    get designHeight() {
      return parseInt(this.getAttribute('height'), 10) || DESIGN_H_DEFAULT;
    }
    connectedCallback() {
      this._render();
      this._loadNotes();
      this._syncPrintPageRule();
      window.addEventListener('keydown', this._onKey);
      window.addEventListener('resize', this._onResize);
      window.addEventListener('mousemove', this._onMouseMove, {
        passive: true
      });
      // Initial collection + layout happens via slotchange, which fires on mount.
    }
    disconnectedCallback() {
      window.removeEventListener('keydown', this._onKey);
      window.removeEventListener('resize', this._onResize);
      window.removeEventListener('mousemove', this._onMouseMove);
      if (this._hideTimer) clearTimeout(this._hideTimer);
      if (this._mouseIdleTimer) clearTimeout(this._mouseIdleTimer);
    }
    attributeChangedCallback() {
      if (this._canvas) {
        this._canvas.style.width = this.designWidth + 'px';
        this._canvas.style.height = this.designHeight + 'px';
        this._canvas.style.setProperty('--deck-design-w', this.designWidth + 'px');
        this._canvas.style.setProperty('--deck-design-h', this.designHeight + 'px');
        this._fit();
        this._syncPrintPageRule();
      }
    }
    _render() {
      const style = document.createElement('style');
      style.textContent = stylesheet;
      const stage = document.createElement('div');
      stage.className = 'stage';
      const canvas = document.createElement('div');
      canvas.className = 'canvas';
      canvas.style.width = this.designWidth + 'px';
      canvas.style.height = this.designHeight + 'px';
      canvas.style.setProperty('--deck-design-w', this.designWidth + 'px');
      canvas.style.setProperty('--deck-design-h', this.designHeight + 'px');
      const slot = document.createElement('slot');
      slot.addEventListener('slotchange', this._onSlotChange);
      canvas.appendChild(slot);
      stage.appendChild(canvas);

      // Tap zones (mobile): left third = back, right third = forward.
      const tapzones = document.createElement('div');
      tapzones.className = 'tapzones export-hidden';
      tapzones.setAttribute('aria-hidden', 'true');
      tapzones.setAttribute('data-noncommentable', '');
      const tzBack = document.createElement('div');
      tzBack.className = 'tapzone tapzone--back';
      const tzMid = document.createElement('div');
      tzMid.className = 'tapzone tapzone--mid';
      tzMid.style.pointerEvents = 'none';
      const tzFwd = document.createElement('div');
      tzFwd.className = 'tapzone tapzone--fwd';
      tzBack.addEventListener('click', this._onTapBack);
      tzFwd.addEventListener('click', this._onTapForward);
      tapzones.append(tzBack, tzMid, tzFwd);

      // Overlay: compact, solid black, with clickable controls.
      const overlay = document.createElement('div');
      overlay.className = 'overlay export-hidden';
      overlay.setAttribute('role', 'toolbar');
      overlay.setAttribute('aria-label', 'Deck controls');
      overlay.setAttribute('data-noncommentable', '');
      overlay.innerHTML = `
        <button class="btn prev" type="button" aria-label="Previous slide" title="Previous (<-)">
          <svg viewBox="0 0 16 16" fill="none" stroke="currentColor" stroke-width="1.8" stroke-linecap="round" stroke-linejoin="round" aria-hidden="true"><path d="M10 3L5 8l5 5"/></svg>
        </button>
        <span class="count" aria-live="polite"><span class="current">1</span><span class="sep">/</span><span class="total">1</span></span>
        <button class="btn next" type="button" aria-label="Next slide" title="Next (->)">
          <svg viewBox="0 0 16 16" fill="none" stroke="currentColor" stroke-width="1.8" stroke-linecap="round" stroke-linejoin="round" aria-hidden="true"><path d="M6 3l5 5-5 5"/></svg>
        </button>
        <span class="divider"></span>
        <button class="btn reset" type="button" aria-label="Reset to first slide" title="Reset (R)">Reset<span class="kbd">R</span></button>
      `;
      overlay.querySelector('.prev').addEventListener('click', () => this._go(this._index - 1, 'click'));
      overlay.querySelector('.next').addEventListener('click', () => this._go(this._index + 1, 'click'));
      overlay.querySelector('.reset').addEventListener('click', () => this._go(0, 'click'));
      this._root.append(style, stage, tapzones, overlay);
      this._canvas = canvas;
      this._slot = slot;
      this._overlay = overlay;
      this._countEl = overlay.querySelector('.current');
      this._totalEl = overlay.querySelector('.total');
    }

    /** @page must live in the document stylesheet -- it's a no-op inside
     *  shadow DOM. Inject/update a single <head> style tag so the print
     *  sheet matches the design size and Save-as-PDF yields one slide per
     *  page with no margins. */
    _syncPrintPageRule() {
      const id = 'deck-stage-print-page';
      let tag = document.getElementById(id);
      if (!tag) {
        tag = document.createElement('style');
        tag.id = id;
        document.head.appendChild(tag);
      }
      tag.textContent = '@page { size: ' + this.designWidth + 'px ' + this.designHeight + 'px; margin: 0; } ' + '@media print { html, body { margin: 0 !important; padding: 0 !important; background: none !important; overflow: visible !important; height: auto !important; } ' + '* { -webkit-print-color-adjust: exact; print-color-adjust: exact; } }';
    }
    _onSlotChange() {
      this._collectSlides();
      this._restoreIndex();
      this._applyIndex({
        showOverlay: false,
        broadcast: true,
        reason: 'init'
      });
      this._fit();
    }
    _collectSlides() {
      const assigned = this._slot.assignedElements({
        flatten: true
      });
      this._slides = assigned.filter(el => {
        // Skip template/style/script nodes even if someone slots them.
        const tag = el.tagName;
        return tag !== 'TEMPLATE' && tag !== 'SCRIPT' && tag !== 'STYLE';
      });
      this._slides.forEach((slide, i) => {
        const n = i + 1;
        // Determine a label for comment flow: prefer explicit data-label,
        // then an existing data-screen-label, then first heading, else "Slide".
        let label = slide.getAttribute('data-label');
        if (!label) {
          const existing = slide.getAttribute('data-screen-label');
          if (existing) {
            // Strip any leading number the author may have included.
            label = existing.replace(/^\s*\d+\s*/, '').trim() || existing;
          }
        }
        if (!label) {
          const h = slide.querySelector('h1, h2, h3, [data-title]');
          if (h) label = (h.textContent || '').trim().slice(0, 40);
        }
        if (!label) label = 'Slide';
        slide.setAttribute('data-screen-label', `${pad2(n)} ${label}`);

        // Validation attribute for comment flow / auto-checks.
        if (!slide.hasAttribute('data-om-validate')) {
          slide.setAttribute('data-om-validate', VALIDATE_ATTR);
        }
        slide.setAttribute('data-deck-slide', String(i));
      });
      if (this._totalEl) this._totalEl.textContent = String(this._slides.length || 1);
      if (this._index >= this._slides.length) this._index = Math.max(0, this._slides.length - 1);
    }
    _loadNotes() {
      const tag = document.getElementById('speaker-notes');
      if (!tag) {
        this._notes = [];
        return;
      }
      try {
        const parsed = JSON.parse(tag.textContent || '[]');
        if (Array.isArray(parsed)) this._notes = parsed;
      } catch (e) {
        console.warn('[deck-stage] Failed to parse #speaker-notes JSON:', e);
        this._notes = [];
      }
    }
    _restoreIndex() {
      // The host's ?slide= param is delivered as a #<int> hash (1-indexed) on
      // the iframe src. No hash -> slide 1; the deck itself keeps no position
      // state across loads.
      const h = (location.hash || '').match(/^#(\d+)$/);
      if (h) {
        const n = parseInt(h[1], 10) - 1;
        if (n >= 0 && n < this._slides.length) this._index = n;
      }
    }
    _applyIndex({
      showOverlay = true,
      broadcast = true,
      reason = 'init'
    } = {}) {
      if (!this._slides.length) return;
      const prev = this._prevIndex == null ? -1 : this._prevIndex;
      const curr = this._index;
      // Keep the iframe's own hash in sync so an in-iframe location.reload()
      // (reload banner path in viewer-handle.ts) lands on the current slide,
      // not the stale deep-link hash from initial load.
      try {
        history.replaceState(null, '', '#' + (curr + 1));
      } catch (e) {}
      this._slides.forEach((s, i) => {
        if (i === curr) s.setAttribute('data-deck-active', '');else s.removeAttribute('data-deck-active');
      });
      if (this._countEl) this._countEl.textContent = String(curr + 1);
      if (broadcast) {
        // (1) Legacy: host-window postMessage for speaker-notes renderers.
        try {
          window.postMessage({
            slideIndexChanged: curr
          }, '*');
        } catch (e) {}

        // (2) In-page CustomEvent on the <deck-stage> element itself.
        //     Bubbles and composes out of shadow DOM so slide code can listen:
        //       document.querySelector('deck-stage').addEventListener('slidechange', e => {
        //         e.detail.index, e.detail.previousIndex, e.detail.total, e.detail.slide, e.detail.reason
        //       });
        const detail = {
          index: curr,
          previousIndex: prev,
          total: this._slides.length,
          slide: this._slides[curr] || null,
          previousSlide: prev >= 0 ? this._slides[prev] || null : null,
          reason: reason // 'init' | 'keyboard' | 'click' | 'tap' | 'api'
        };
        this.dispatchEvent(new CustomEvent('slidechange', {
          detail,
          bubbles: true,
          composed: true
        }));
      }
      this._prevIndex = curr;
      if (showOverlay) this._flashOverlay();
    }
    _flashOverlay() {
      if (!this._overlay) return;
      this._overlay.setAttribute('data-visible', '');
      if (this._hideTimer) clearTimeout(this._hideTimer);
      this._hideTimer = setTimeout(() => {
        this._overlay.removeAttribute('data-visible');
      }, OVERLAY_HIDE_MS);
    }
    _fit() {
      if (!this._canvas) return;
      // PPTX export sets noscale so the DOM capture sees authored-size
      // geometry -- the scaled canvas is in shadow DOM, so the exporter's
      // resetTransformSelector can't reach .canvas.style.transform directly.
      if (this.hasAttribute('noscale')) {
        this._canvas.style.transform = 'none';
        return;
      }
      const vw = window.innerWidth;
      const vh = window.innerHeight;
      const s = Math.min(vw / this.designWidth, vh / this.designHeight);
      this._canvas.style.transform = `scale(${s})`;
    }
    _onResize() {
      this._fit();
    }
    _onMouseMove() {
      // Keep overlay visible while mouse moves; hide after idle.
      this._flashOverlay();
    }
    _onTapBack(e) {
      e.preventDefault();
      this._go(this._index - 1, 'tap');
    }
    _onTapForward(e) {
      e.preventDefault();
      this._go(this._index + 1, 'tap');
    }
    _onKey(e) {
      // Ignore when the user is typing.
      const t = e.target;
      if (t && (t.isContentEditable || /^(INPUT|TEXTAREA|SELECT)$/.test(t.tagName))) return;
      if (e.metaKey || e.ctrlKey || e.altKey) return;
      const key = e.key;
      let handled = true;
      if (key === 'ArrowRight' || key === 'PageDown' || key === ' ' || key === 'Spacebar') {
        this._go(this._index + 1, 'keyboard');
      } else if (key === 'ArrowLeft' || key === 'PageUp') {
        this._go(this._index - 1, 'keyboard');
      } else if (key === 'Home') {
        this._go(0, 'keyboard');
      } else if (key === 'End') {
        this._go(this._slides.length - 1, 'keyboard');
      } else if (key === 'r' || key === 'R') {
        this._go(0, 'keyboard');
      } else if (/^[0-9]$/.test(key)) {
        // 1..9 jump to that slide; 0 jumps to 10.
        const n = key === '0' ? 9 : parseInt(key, 10) - 1;
        if (n < this._slides.length) this._go(n, 'keyboard');
      } else {
        handled = false;
      }
      if (handled) {
        e.preventDefault();
        this._flashOverlay();
      }
    }
    _go(i, reason = 'api') {
      if (!this._slides.length) return;
      const clamped = Math.max(0, Math.min(this._slides.length - 1, i));
      if (clamped === this._index) {
        this._flashOverlay();
        return;
      }
      this._index = clamped;
      this._applyIndex({
        showOverlay: true,
        broadcast: true,
        reason
      });
    }

    // Public API ------------------------------------------------------------

    /** Current slide index (0-based). */
    get index() {
      return this._index;
    }
    /** Total slide count. */
    get length() {
      return this._slides.length;
    }
    /** Programmatically navigate. */
    goTo(i) {
      this._go(i, 'api');
    }
    next() {
      this._go(this._index + 1, 'api');
    }
    prev() {
      this._go(this._index - 1, 'api');
    }
    reset() {
      this._go(0, 'api');
    }
  }
  if (!customElements.get('deck-stage')) {
    customElements.define('deck-stage', DeckStage);
  }
})();
})(); } catch (e) { __ds_ns.__errors.push({ path: "decks/deck-stage.js", error: String((e && e.message) || e) }); }

// ui_kits/customer_app/App.jsx
try { (() => {
// Drovio app -- top-level state machine
const {
  useState
} = React;
const {
  WelcomeScreen,
  HomeScreen,
  ScanScreen,
  ConfirmScreen,
  DispensingScreen,
  DoneScreen,
  HistoryScreen,
  ProfileScreen,
  KIOSKS
} = window.DrovioApp;
function App() {
  const [authed, setAuthed] = useState(true); // start authed for prototype browsing
  const [tab, setTab] = useState('home');
  const [flow, setFlow] = useState(null); // 'scan' | 'confirm' | 'dispensing' | 'done'
  const [kiosk, setKiosk] = useState(null);
  const showBottomNav = authed && !flow;
  let body;
  if (!authed) body = /*#__PURE__*/React.createElement(WelcomeScreen, {
    onLogin: () => setAuthed(true)
  });else if (flow === 'scan') body = /*#__PURE__*/React.createElement(ScanScreen, {
    onBack: () => setFlow(null),
    onConfirm: () => {
      setKiosk(KIOSKS[0]);
      setFlow('confirm');
    }
  });else if (flow === 'confirm') body = /*#__PURE__*/React.createElement(ConfirmScreen, {
    kiosk: kiosk,
    onBack: () => setFlow(null),
    onPay: () => setFlow('dispensing')
  });else if (flow === 'dispensing') body = /*#__PURE__*/React.createElement(DispensingScreen, {
    onDone: () => setFlow('done')
  });else if (flow === 'done') body = /*#__PURE__*/React.createElement(DoneScreen, {
    onHome: () => {
      setFlow(null);
      setTab('home');
    }
  });else if (tab === 'home') body = /*#__PURE__*/React.createElement(HomeScreen, {
    onScan: () => setFlow('scan'),
    onPickKiosk: k => {
      setKiosk(k);
      setFlow('confirm');
    }
  });else if (tab === 'scan') body = /*#__PURE__*/React.createElement(ScanScreen, {
    onBack: () => setTab('home'),
    onConfirm: () => {
      setKiosk(KIOSKS[0]);
      setFlow('confirm');
    }
  });else if (tab === 'history') body = /*#__PURE__*/React.createElement(HistoryScreen, null);else body = /*#__PURE__*/React.createElement(ProfileScreen, null);
  return /*#__PURE__*/React.createElement("div", {
    style: {
      position: 'relative',
      height: '100%'
    }
  }, body, showBottomNav && /*#__PURE__*/React.createElement(BottomNav, {
    tab: tab,
    setTab: setTab
  }));
}
const {
  BottomNav
} = window.DrovioApp;
window.DrovioMain = App;
})(); } catch (e) { __ds_ns.__errors.push({ path: "ui_kits/customer_app/App.jsx", error: String((e && e.message) || e) }); }

// ui_kits/customer_app/Components.jsx
try { (() => {
// Drovio customer app -- components
// Shared UI atoms used across screens.
// Lucide icons are loaded via CDN script tag in index.html.

const {
  useState,
  useEffect,
  useRef
} = React;

// -- Tiny SVG icon set (avoids CDN flicker for the few we need)
const Icon = {
  scan: p => /*#__PURE__*/React.createElement("svg", {
    width: p?.s || 22,
    height: p?.s || 22,
    viewBox: "0 0 24 24",
    fill: "none",
    stroke: "currentColor",
    strokeWidth: "2",
    strokeLinecap: "round",
    strokeLinejoin: "round"
  }, /*#__PURE__*/React.createElement("path", {
    d: "M3 7V5a2 2 0 0 1 2-2h2"
  }), /*#__PURE__*/React.createElement("path", {
    d: "M17 3h2a2 2 0 0 1 2 2v2"
  }), /*#__PURE__*/React.createElement("path", {
    d: "M21 17v2a2 2 0 0 1-2 2h-2"
  }), /*#__PURE__*/React.createElement("path", {
    d: "M7 21H5a2 2 0 0 1-2-2v-2"
  }), /*#__PURE__*/React.createElement("path", {
    d: "M7 12h10"
  })),
  drop: p => /*#__PURE__*/React.createElement("svg", {
    width: p?.s || 22,
    height: p?.s || 22,
    viewBox: "0 0 24 24",
    fill: "none",
    stroke: "currentColor",
    strokeWidth: "2",
    strokeLinecap: "round",
    strokeLinejoin: "round"
  }, /*#__PURE__*/React.createElement("path", {
    d: "M12 2.69l5.66 5.66a8 8 0 1 1-11.31 0L12 2.69z"
  })),
  history: p => /*#__PURE__*/React.createElement("svg", {
    width: p?.s || 22,
    height: p?.s || 22,
    viewBox: "0 0 24 24",
    fill: "none",
    stroke: "currentColor",
    strokeWidth: "2",
    strokeLinecap: "round",
    strokeLinejoin: "round"
  }, /*#__PURE__*/React.createElement("path", {
    d: "M3 12a9 9 0 1 0 3-6.7"
  }), /*#__PURE__*/React.createElement("path", {
    d: "M3 4v5h5"
  }), /*#__PURE__*/React.createElement("path", {
    d: "M12 7v5l3 2"
  })),
  user: p => /*#__PURE__*/React.createElement("svg", {
    width: p?.s || 22,
    height: p?.s || 22,
    viewBox: "0 0 24 24",
    fill: "none",
    stroke: "currentColor",
    strokeWidth: "2",
    strokeLinecap: "round",
    strokeLinejoin: "round"
  }, /*#__PURE__*/React.createElement("path", {
    d: "M20 21v-2a4 4 0 0 0-4-4H8a4 4 0 0 0-4 4v2"
  }), /*#__PURE__*/React.createElement("circle", {
    cx: "12",
    cy: "7",
    r: "4"
  })),
  pin: p => /*#__PURE__*/React.createElement("svg", {
    width: p?.s || 16,
    height: p?.s || 16,
    viewBox: "0 0 24 24",
    fill: "none",
    stroke: "currentColor",
    strokeWidth: "2",
    strokeLinecap: "round",
    strokeLinejoin: "round"
  }, /*#__PURE__*/React.createElement("path", {
    d: "M21 10c0 7-9 13-9 13s-9-6-9-13a9 9 0 0 1 18 0z"
  }), /*#__PURE__*/React.createElement("circle", {
    cx: "12",
    cy: "10",
    r: "3"
  })),
  check: p => /*#__PURE__*/React.createElement("svg", {
    width: p?.s || 22,
    height: p?.s || 22,
    viewBox: "0 0 24 24",
    fill: "none",
    stroke: "currentColor",
    strokeWidth: "2.6",
    strokeLinecap: "round",
    strokeLinejoin: "round"
  }, /*#__PURE__*/React.createElement("polyline", {
    points: "20 6 9 17 4 12"
  })),
  back: p => /*#__PURE__*/React.createElement("svg", {
    width: p?.s || 22,
    height: p?.s || 22,
    viewBox: "0 0 24 24",
    fill: "none",
    stroke: "currentColor",
    strokeWidth: "2",
    strokeLinecap: "round",
    strokeLinejoin: "round"
  }, /*#__PURE__*/React.createElement("path", {
    d: "M15 18l-6-6 6-6"
  })),
  qr: p => /*#__PURE__*/React.createElement("svg", {
    width: p?.s || 22,
    height: p?.s || 22,
    viewBox: "0 0 24 24",
    fill: "none",
    stroke: "currentColor",
    strokeWidth: "2",
    strokeLinecap: "round",
    strokeLinejoin: "round"
  }, /*#__PURE__*/React.createElement("rect", {
    x: "3",
    y: "3",
    width: "7",
    height: "7"
  }), /*#__PURE__*/React.createElement("rect", {
    x: "14",
    y: "3",
    width: "7",
    height: "7"
  }), /*#__PURE__*/React.createElement("rect", {
    x: "3",
    y: "14",
    width: "7",
    height: "7"
  }), /*#__PURE__*/React.createElement("path", {
    d: "M14 14h3v3h-3zM18 18h3v3h-3z"
  })),
  leaf: p => /*#__PURE__*/React.createElement("svg", {
    width: p?.s || 22,
    height: p?.s || 22,
    viewBox: "0 0 24 24",
    fill: "none",
    stroke: "currentColor",
    strokeWidth: "2",
    strokeLinecap: "round",
    strokeLinejoin: "round"
  }, /*#__PURE__*/React.createElement("path", {
    d: "M11 20A7 7 0 0 1 4 13c0-4 3-7 11-9 0 8-3 16-4 16z"
  }), /*#__PURE__*/React.createElement("path", {
    d: "M2 22c4-8 6-10 8-12"
  }))
};

// -- Header
function AppHeader({
  title,
  leading,
  trailing
}) {
  return /*#__PURE__*/React.createElement("div", {
    style: {
      padding: '52px 18px 10px',
      display: 'flex',
      alignItems: 'center',
      gap: 10,
      minHeight: 48
    }
  }, /*#__PURE__*/React.createElement("div", {
    style: {
      width: 32,
      display: 'flex',
      alignItems: 'center'
    }
  }, leading), /*#__PURE__*/React.createElement("div", {
    style: {
      flex: 1,
      fontSize: 17,
      fontWeight: 700,
      letterSpacing: '-0.01em',
      color: 'var(--fg-1)',
      textAlign: 'center'
    }
  }, title), /*#__PURE__*/React.createElement("div", {
    style: {
      width: 32,
      display: 'flex',
      alignItems: 'center',
      justifyContent: 'flex-end'
    }
  }, trailing));
}

// -- Bottom nav
function BottomNav({
  tab,
  setTab
}) {
  const items = [{
    id: 'home',
    label: 'Home',
    icon: Icon.drop
  }, {
    id: 'scan',
    label: 'Scan',
    icon: Icon.scan,
    primary: true
  }, {
    id: 'history',
    label: 'History',
    icon: Icon.history
  }, {
    id: 'me',
    label: 'Me',
    icon: Icon.user
  }];
  return /*#__PURE__*/React.createElement("div", {
    style: {
      position: 'absolute',
      bottom: 0,
      left: 0,
      right: 0,
      padding: '8px 14px 30px',
      background: 'rgba(255,248,240,.92)',
      backdropFilter: 'blur(20px) saturate(180%)',
      borderTop: '1px solid var(--border-1)',
      display: 'flex',
      justifyContent: 'space-around',
      zIndex: 20
    }
  }, items.map(it => {
    const active = it.id === tab;
    if (it.primary) return /*#__PURE__*/React.createElement("button", {
      key: it.id,
      onClick: () => setTab(it.id),
      style: {
        border: 'none',
        background: 'var(--brand-primary)',
        color: '#fff',
        width: 56,
        height: 56,
        borderRadius: '50%',
        marginTop: -22,
        boxShadow: 'var(--shadow-coral)',
        display: 'flex',
        alignItems: 'center',
        justifyContent: 'center',
        cursor: 'pointer'
      }
    }, /*#__PURE__*/React.createElement(it.icon, {
      s: 26
    }));
    return /*#__PURE__*/React.createElement("button", {
      key: it.id,
      onClick: () => setTab(it.id),
      style: {
        border: 'none',
        background: 'none',
        cursor: 'pointer',
        display: 'flex',
        flexDirection: 'column',
        alignItems: 'center',
        gap: 3,
        color: active ? 'var(--brand-primary)' : 'var(--fg-3)',
        fontSize: 11,
        fontWeight: 600,
        padding: '4px 10px'
      }
    }, /*#__PURE__*/React.createElement(it.icon, {
      s: 22
    }), /*#__PURE__*/React.createElement("span", null, it.label));
  }));
}

// -- Kiosk row card
function KioskRow({
  k,
  onPick
}) {
  return /*#__PURE__*/React.createElement("button", {
    onClick: () => onPick && onPick(k),
    style: {
      width: '100%',
      display: 'flex',
      gap: 12,
      alignItems: 'center',
      padding: '12px 14px',
      background: 'var(--bg-card)',
      border: '1px solid var(--border-1)',
      borderRadius: 'var(--radius-lg)',
      marginBottom: 10,
      cursor: 'pointer',
      textAlign: 'left'
    }
  }, /*#__PURE__*/React.createElement("div", {
    style: {
      width: 46,
      height: 46,
      borderRadius: 14,
      background: 'var(--coral-50)',
      display: 'grid',
      placeItems: 'center',
      color: 'var(--brand-primary)',
      fontWeight: 800,
      fontSize: 13
    }
  }, "D", k.id.slice(-2)), /*#__PURE__*/React.createElement("div", {
    style: {
      flex: 1,
      minWidth: 0
    }
  }, /*#__PURE__*/React.createElement("div", {
    style: {
      fontSize: 15,
      fontWeight: 700,
      color: 'var(--fg-1)',
      letterSpacing: '-0.01em'
    }
  }, k.name), /*#__PURE__*/React.createElement("div", {
    style: {
      fontSize: 12,
      color: 'var(--fg-3)',
      marginTop: 2,
      display: 'flex',
      alignItems: 'center',
      gap: 4
    }
  }, /*#__PURE__*/React.createElement(Icon.pin, {
    s: 12
  }), " ", k.distance, " - ", k.address)), /*#__PURE__*/React.createElement("div", {
    style: {
      textAlign: 'right',
      minWidth: 80
    }
  }, /*#__PURE__*/React.createElement("div", {
    style: {
      fontFamily: 'var(--font-mono)',
      fontSize: 13,
      fontWeight: 700,
      color: 'var(--brand-secondary)',
      whiteSpace: 'nowrap'
    }
  }, k.tds, " ppm"), /*#__PURE__*/React.createElement("div", {
    style: {
      fontSize: 11,
      color: 'var(--status-success)',
      fontWeight: 600,
      whiteSpace: 'nowrap'
    }
  }, " ", k.status)));
}

// -- TDS strip
function TDSStrip({
  ppm = 16
}) {
  const pct = Math.min(100, ppm / 500 * 100);
  return /*#__PURE__*/React.createElement("div", {
    style: {
      background: 'var(--bg-water)',
      borderRadius: 'var(--radius-md)',
      padding: '12px 14px'
    }
  }, /*#__PURE__*/React.createElement("div", {
    style: {
      display: 'flex',
      alignItems: 'center',
      justifyContent: 'space-between',
      marginBottom: 8
    }
  }, /*#__PURE__*/React.createElement("span", {
    style: {
      fontSize: 11,
      fontWeight: 700,
      letterSpacing: '.08em',
      textTransform: 'uppercase',
      color: 'var(--brand-secondary)'
    }
  }, "Live TDS"), /*#__PURE__*/React.createElement("span", {
    style: {
      fontFamily: 'var(--font-display)',
      fontWeight: 800,
      fontSize: 18,
      color: 'var(--brand-secondary)',
      fontVariantNumeric: 'tabular-nums'
    }
  }, ppm, " ", /*#__PURE__*/React.createElement("span", {
    style: {
      fontSize: 11,
      color: 'var(--fg-3)'
    }
  }, "ppm"))), /*#__PURE__*/React.createElement("div", {
    style: {
      height: 6,
      borderRadius: 99,
      background: 'rgba(15,92,92,.14)',
      position: 'relative'
    }
  }, /*#__PURE__*/React.createElement("div", {
    style: {
      position: 'absolute',
      top: -3,
      width: 12,
      height: 12,
      borderRadius: '50%',
      background: '#fff',
      border: '2.5px solid var(--brand-secondary)',
      left: `${pct}%`,
      transform: 'translateX(-50%)'
    }
  })), /*#__PURE__*/React.createElement("div", {
    style: {
      display: 'flex',
      justifyContent: 'space-between',
      marginTop: 6,
      fontFamily: 'var(--font-mono)',
      fontSize: 10,
      color: 'var(--fg-3)'
    }
  }, /*#__PURE__*/React.createElement("span", null, "0"), /*#__PURE__*/React.createElement("span", null, "Drovio limit - 50"), /*#__PURE__*/React.createElement("span", null, "Thai - 500")));
}

// -- Pricing tile
function VolumeTile({
  vol,
  price,
  sub,
  selected,
  onClick
}) {
  return /*#__PURE__*/React.createElement("button", {
    onClick: onClick,
    style: {
      flex: 1,
      padding: '14px 10px',
      background: selected ? 'var(--brand-primary)' : 'var(--bg-card)',
      color: selected ? '#fff' : 'var(--fg-1)',
      border: selected ? 'none' : '1.5px solid var(--border-2)',
      borderRadius: 'var(--radius-md)',
      cursor: 'pointer',
      textAlign: 'center',
      transition: 'all .2s'
    }
  }, /*#__PURE__*/React.createElement("div", {
    style: {
      fontSize: 22,
      fontWeight: 800,
      letterSpacing: '-0.02em'
    }
  }, vol), /*#__PURE__*/React.createElement("div", {
    style: {
      fontFamily: 'var(--font-display)',
      fontWeight: 700,
      fontSize: 15,
      marginTop: 2,
      fontVariantNumeric: 'tabular-nums'
    }
  }, price), /*#__PURE__*/React.createElement("div", {
    style: {
      fontSize: 10,
      opacity: .75,
      marginTop: 2
    }
  }, sub));
}

// -- Primary button (full width)
function PrimaryButton({
  children,
  onClick,
  disabled,
  tone = 'coral'
}) {
  const bg = disabled ? 'var(--ink-100)' : tone === 'teal' ? 'var(--brand-secondary)' : 'var(--brand-primary)';
  const sh = disabled ? 'none' : tone === 'teal' ? 'var(--shadow-teal)' : 'var(--shadow-coral)';
  return /*#__PURE__*/React.createElement("button", {
    onClick: onClick,
    disabled: disabled,
    style: {
      width: '100%',
      padding: '16px 18px',
      border: 'none',
      background: bg,
      color: disabled ? 'var(--fg-mute)' : '#fff',
      borderRadius: 'var(--radius-md)',
      fontSize: 16,
      fontWeight: 700,
      boxShadow: sh,
      cursor: disabled ? 'not-allowed' : 'pointer',
      letterSpacing: '-0.01em'
    }
  }, children);
}

// -- Brand pill (logo + word)
function BrandStamp({
  size = 28
}) {
  return /*#__PURE__*/React.createElement("div", {
    style: {
      display: 'flex',
      alignItems: 'center',
      gap: 6
    }
  }, /*#__PURE__*/React.createElement("div", {
    style: {
      width: size,
      height: size,
      borderRadius: '28%',
      background: 'var(--brand-primary)',
      display: 'grid',
      placeItems: 'center'
    }
  }, /*#__PURE__*/React.createElement("img", {
    src: "../../assets/icon.png",
    style: {
      width: '66%',
      height: '66%',
      filter: 'brightness(0) invert(1)'
    }
  })), /*#__PURE__*/React.createElement("span", {
    style: {
      fontSize: size * 0.6,
      fontWeight: 800,
      color: 'var(--fg-1)',
      letterSpacing: '-0.02em'
    }
  }, "Drovio"));
}
window.DrovioApp = window.DrovioApp || {};
Object.assign(window.DrovioApp, {
  Icon,
  AppHeader,
  BottomNav,
  KioskRow,
  TDSStrip,
  VolumeTile,
  PrimaryButton,
  BrandStamp
});
})(); } catch (e) { __ds_ns.__errors.push({ path: "ui_kits/customer_app/Components.jsx", error: String((e && e.message) || e) }); }

// ui_kits/customer_app/Screens.jsx
try { (() => {
// Drovio customer app -- screens
// Each screen is a function returning a div sized to fit IOSDevice's content area.

const {
  Icon,
  AppHeader,
  BottomNav,
  KioskRow,
  TDSStrip,
  VolumeTile,
  PrimaryButton,
  BrandStamp
} = window.DrovioApp;
const KIOSKS = [{
  id: 'DRV-0023',
  name: 'Sukhumvit 23 - Lobby',
  address: 'Park 24',
  distance: '120 m',
  tds: 16,
  status: 'Open - 24h'
}, {
  id: 'DRV-0019',
  name: 'WeWork T-One',
  address: 'Sukhumvit 40',
  distance: '380 m',
  tds: 18,
  status: 'Open'
}, {
  id: 'DRV-0031',
  name: 'Jetts Phrom Phong',
  address: 'EmQuartier',
  distance: '650 m',
  tds: 22,
  status: 'Open'
}, {
  id: 'DRV-0042',
  name: 'Lasalle Residences',
  address: 'Bang Na',
  distance: '2.1 km',
  tds: 20,
  status: 'Open'
}];
const HISTORY = [{
  date: 'Apr 24',
  kiosk: 'Sukhumvit 23',
  vol: '2 L',
  price: 'THB 3.30',
  tds: 16
}, {
  date: 'Apr 21',
  kiosk: 'WeWork T-One',
  vol: '5 L',
  price: 'THB 8.00',
  tds: 18
}, {
  date: 'Apr 18',
  kiosk: 'Sukhumvit 23',
  vol: '2 L',
  price: 'THB 3.30',
  tds: 14
}, {
  date: 'Apr 15',
  kiosk: 'Jetts Phrom Phong',
  vol: '1 L',
  price: 'THB 2.00',
  tds: 22
}];

// ----- Welcome
function WelcomeScreen({
  onLogin
}) {
  return /*#__PURE__*/React.createElement("div", {
    style: {
      height: '100%',
      display: 'flex',
      flexDirection: 'column',
      padding: '80px 24px 40px',
      background: 'linear-gradient(180deg,#FFF8F0 0%,#FCEFDF 100%)',
      position: 'relative'
    }
  }, /*#__PURE__*/React.createElement("div", {
    style: {
      position: 'absolute',
      top: 60,
      right: -40,
      width: 240,
      height: 240,
      borderRadius: '50%',
      background: 'rgba(255,90,54,.12)'
    }
  }), /*#__PURE__*/React.createElement("div", {
    style: {
      position: 'absolute',
      top: 240,
      left: -60,
      width: 200,
      height: 200,
      borderRadius: '50%',
      background: 'rgba(15,92,92,.10)'
    }
  }), /*#__PURE__*/React.createElement("div", {
    style: {
      position: 'relative',
      display: 'flex',
      flexDirection: 'column',
      alignItems: 'center',
      marginTop: '18%'
    }
  }, /*#__PURE__*/React.createElement("div", {
    style: {
      width: 96,
      height: 96,
      borderRadius: '28%',
      background: 'var(--brand-primary)',
      display: 'grid',
      placeItems: 'center',
      boxShadow: 'var(--shadow-coral)'
    }
  }, /*#__PURE__*/React.createElement("img", {
    src: "../../assets/icon.png",
    style: {
      width: '64%',
      height: '64%',
      filter: 'brightness(0) invert(1)'
    }
  })), /*#__PURE__*/React.createElement("h1", {
    style: {
      fontSize: 34,
      fontWeight: 800,
      letterSpacing: '-0.02em',
      margin: '24px 0 6px',
      textAlign: 'center'
    }
  }, "Good water,", /*#__PURE__*/React.createElement("br", null), "every day."), /*#__PURE__*/React.createElement("p", {
    style: {
      fontSize: 15,
      color: 'var(--fg-2)',
      textAlign: 'center',
      margin: '4px 0 0',
      lineHeight: 1.5,
      maxWidth: 280
    }
  }, "Tap. Scan. Drink. RO-purified water at branded kiosks across Bangkok.")), /*#__PURE__*/React.createElement("div", {
    style: {
      flex: 1
    }
  }), /*#__PURE__*/React.createElement(PrimaryButton, {
    onClick: onLogin
  }, "Continue with LINE"), /*#__PURE__*/React.createElement("button", {
    onClick: onLogin,
    style: {
      marginTop: 10,
      width: '100%',
      padding: '14px 18px',
      background: 'transparent',
      color: 'var(--fg-1)',
      border: '1.5px solid var(--border-2)',
      borderRadius: 'var(--radius-md)',
      fontWeight: 600,
      fontSize: 15,
      cursor: 'pointer'
    }
  }, "Use phone number"), /*#__PURE__*/React.createElement("p", {
    style: {
      fontSize: 11,
      color: 'var(--fg-3)',
      textAlign: 'center',
      margin: '14px 0 0',
      lineHeight: 1.5
    }
  }, "By continuing you agree to our ", /*#__PURE__*/React.createElement("span", {
    style: {
      color: 'var(--brand-primary)'
    }
  }, "Terms"), " and ", /*#__PURE__*/React.createElement("span", {
    style: {
      color: 'var(--brand-primary)'
    }
  }, "Privacy"), "."));
}

// ----- Home
function HomeScreen({
  onScan,
  onPickKiosk
}) {
  return /*#__PURE__*/React.createElement("div", {
    style: {
      height: '100%',
      display: 'flex',
      flexDirection: 'column',
      background: 'var(--bg-app)'
    }
  }, /*#__PURE__*/React.createElement(AppHeader, {
    title: "",
    leading: /*#__PURE__*/React.createElement(BrandStamp, {
      size: 26
    }),
    trailing: /*#__PURE__*/React.createElement("button", {
      style: {
        border: 'none',
        background: 'none',
        color: 'var(--fg-2)',
        cursor: 'pointer'
      }
    }, /*#__PURE__*/React.createElement(Icon.user, {
      s: 22
    }))
  }), /*#__PURE__*/React.createElement("div", {
    style: {
      padding: '4px 18px 100px',
      overflow: 'auto'
    }
  }, /*#__PURE__*/React.createElement("div", {
    style: {
      padding: '18px',
      borderRadius: 'var(--radius-xl)',
      background: 'linear-gradient(135deg,#FF5A36 0%,#E83F1B 100%)',
      color: '#fff',
      boxShadow: 'var(--shadow-coral)',
      marginBottom: 18,
      position: 'relative',
      overflow: 'hidden'
    }
  }, /*#__PURE__*/React.createElement("div", {
    style: {
      position: 'absolute',
      right: -30,
      top: -30,
      width: 140,
      height: 140,
      borderRadius: '50%',
      background: 'rgba(255,255,255,.10)'
    }
  }), /*#__PURE__*/React.createElement("div", {
    style: {
      fontSize: 11,
      fontWeight: 700,
      letterSpacing: '.08em',
      textTransform: 'uppercase',
      opacity: .85
    }
  }, "Today's nearest"), /*#__PURE__*/React.createElement("div", {
    style: {
      fontSize: 22,
      fontWeight: 800,
      marginTop: 6,
      letterSpacing: '-0.02em'
    }
  }, "Sukhumvit 23 - Lobby"), /*#__PURE__*/React.createElement("div", {
    style: {
      display: 'flex',
      alignItems: 'center',
      gap: 14,
      marginTop: 14
    }
  }, /*#__PURE__*/React.createElement("div", null, /*#__PURE__*/React.createElement("div", {
    style: {
      fontSize: 11,
      opacity: .85
    }
  }, "Distance"), /*#__PURE__*/React.createElement("div", {
    style: {
      fontWeight: 700,
      fontSize: 15
    }
  }, "120 m")), /*#__PURE__*/React.createElement("div", {
    style: {
      width: 1,
      height: 30,
      background: 'rgba(255,255,255,.25)'
    }
  }), /*#__PURE__*/React.createElement("div", null, /*#__PURE__*/React.createElement("div", {
    style: {
      fontSize: 11,
      opacity: .85
    }
  }, "Live TDS"), /*#__PURE__*/React.createElement("div", {
    style: {
      fontWeight: 700,
      fontSize: 15,
      fontVariantNumeric: 'tabular-nums'
    }
  }, "16 ppm")), /*#__PURE__*/React.createElement("div", {
    style: {
      flex: 1
    }
  }), /*#__PURE__*/React.createElement("button", {
    onClick: onScan,
    style: {
      background: '#fff',
      color: 'var(--brand-primary)',
      border: 'none',
      borderRadius: 99,
      padding: '8px 14px',
      fontWeight: 700,
      fontSize: 13,
      cursor: 'pointer'
    }
  }, "Scan ->"))), /*#__PURE__*/React.createElement("div", {
    style: {
      display: 'flex',
      justifyContent: 'space-between',
      alignItems: 'center',
      margin: '18px 2px 10px'
    }
  }, /*#__PURE__*/React.createElement("h3", {
    style: {
      margin: 0,
      fontSize: 17,
      fontWeight: 700,
      letterSpacing: '-0.01em'
    }
  }, "Nearby kiosks"), /*#__PURE__*/React.createElement("span", {
    style: {
      fontSize: 13,
      color: 'var(--brand-primary)',
      fontWeight: 600
    }
  }, "Map")), KIOSKS.map(k => /*#__PURE__*/React.createElement(KioskRow, {
    key: k.id,
    k: k,
    onPick: onPickKiosk
  }))));
}

// ----- Scan
function ScanScreen({
  onBack,
  onConfirm
}) {
  return /*#__PURE__*/React.createElement("div", {
    style: {
      height: '100%',
      display: 'flex',
      flexDirection: 'column',
      background: '#0A0A14',
      color: '#fff'
    }
  }, /*#__PURE__*/React.createElement(AppHeader, {
    title: /*#__PURE__*/React.createElement("span", {
      style: {
        color: '#fff'
      }
    }, "Scan kiosk QR"),
    leading: /*#__PURE__*/React.createElement("button", {
      onClick: onBack,
      style: {
        border: 'none',
        background: 'none',
        color: '#fff',
        cursor: 'pointer'
      }
    }, /*#__PURE__*/React.createElement(Icon.back, null))
  }), /*#__PURE__*/React.createElement("div", {
    style: {
      flex: 1,
      display: 'flex',
      flexDirection: 'column',
      alignItems: 'center',
      justifyContent: 'center',
      padding: '0 24px',
      gap: 18
    }
  }, /*#__PURE__*/React.createElement("div", {
    style: {
      width: 240,
      height: 240,
      borderRadius: 24,
      position: 'relative',
      background: 'linear-gradient(135deg,#1A1A2E,#0A0A14)',
      display: 'grid',
      placeItems: 'center',
      overflow: 'hidden'
    }
  }, [[0, 0, 'tl'], [240, 0, 'tr'], [0, 240, 'bl'], [240, 240, 'br']].map(([x, y, k]) => /*#__PURE__*/React.createElement("div", {
    key: k,
    style: {
      position: 'absolute',
      width: 36,
      height: 36,
      borderColor: 'var(--brand-primary)',
      borderStyle: 'solid',
      borderWidth: k === 'tl' ? '3px 0 0 3px' : k === 'tr' ? '3px 3px 0 0' : k === 'bl' ? '0 0 3px 3px' : '0 3px 3px 0',
      top: y === 0 ? 12 : undefined,
      bottom: y === 240 ? 12 : undefined,
      left: x === 0 ? 12 : undefined,
      right: x === 240 ? 12 : undefined,
      borderRadius: k === 'tl' ? '8px 0 0 0' : k === 'tr' ? '0 8px 0 0' : k === 'bl' ? '0 0 0 8px' : '0 0 8px 0'
    }
  })), /*#__PURE__*/React.createElement(Icon.qr, {
    s: 120
  }), /*#__PURE__*/React.createElement("div", {
    style: {
      position: 'absolute',
      top: 0,
      left: 0,
      right: 0,
      height: 3,
      background: 'linear-gradient(90deg,transparent,var(--brand-primary),transparent)',
      animation: 'scan 2s linear infinite'
    }
  })), /*#__PURE__*/React.createElement("p", {
    style: {
      margin: 0,
      fontSize: 14,
      color: 'rgba(255,255,255,.7)',
      textAlign: 'center'
    }
  }, "Align the QR code on the kiosk screen", /*#__PURE__*/React.createElement("br", null), "inside the frame."), /*#__PURE__*/React.createElement("button", {
    onClick: onConfirm,
    style: {
      padding: '10px 20px',
      borderRadius: 99,
      background: 'rgba(255,255,255,.12)',
      color: '#fff',
      border: '1px solid rgba(255,255,255,.2)',
      fontWeight: 600,
      fontSize: 14,
      cursor: 'pointer'
    }
  }, "Enter kiosk ID manually")), /*#__PURE__*/React.createElement("style", null, `@keyframes scan{0%{top:12px}50%{top:228px}100%{top:12px}}`));
}

// ----- Confirm
function ConfirmScreen({
  onBack,
  onPay,
  kiosk
}) {
  const [vol, setVol] = React.useState('2L');
  const k = kiosk || KIOSKS[0];
  const priceMap = {
    '1L': 'THB 2.00',
    '2L': 'THB 3.30',
    '5L': 'THB 8.00'
  };
  return /*#__PURE__*/React.createElement("div", {
    style: {
      height: '100%',
      display: 'flex',
      flexDirection: 'column',
      background: 'var(--bg-app)'
    }
  }, /*#__PURE__*/React.createElement(AppHeader, {
    title: "Confirm refill",
    leading: /*#__PURE__*/React.createElement("button", {
      onClick: onBack,
      style: {
        border: 'none',
        background: 'none',
        color: 'var(--fg-1)',
        cursor: 'pointer'
      }
    }, /*#__PURE__*/React.createElement(Icon.back, null))
  }), /*#__PURE__*/React.createElement("div", {
    style: {
      flex: 1,
      padding: '4px 18px',
      overflow: 'auto'
    }
  }, /*#__PURE__*/React.createElement("div", {
    style: {
      background: 'var(--bg-card)',
      borderRadius: 'var(--radius-lg)',
      padding: 14,
      border: '1px solid var(--border-1)',
      display: 'flex',
      gap: 12,
      alignItems: 'center',
      marginBottom: 14
    }
  }, /*#__PURE__*/React.createElement("div", {
    style: {
      width: 46,
      height: 46,
      borderRadius: 14,
      background: 'var(--coral-50)',
      display: 'grid',
      placeItems: 'center',
      color: 'var(--brand-primary)',
      fontWeight: 800,
      fontSize: 13
    }
  }, "D", k.id.slice(-2)), /*#__PURE__*/React.createElement("div", {
    style: {
      flex: 1
    }
  }, /*#__PURE__*/React.createElement("div", {
    style: {
      fontSize: 14,
      fontWeight: 700
    }
  }, k.name), /*#__PURE__*/React.createElement("div", {
    style: {
      fontSize: 12,
      color: 'var(--fg-3)',
      marginTop: 2,
      fontFamily: 'var(--font-mono)'
    }
  }, k.id)), /*#__PURE__*/React.createElement("span", {
    style: {
      fontSize: 11,
      fontWeight: 700,
      padding: '4px 8px',
      borderRadius: 99,
      background: 'var(--status-success-bg)',
      color: '#0E6A40'
    }
  }, " Open")), /*#__PURE__*/React.createElement(TDSStrip, {
    ppm: k.tds
  }), /*#__PURE__*/React.createElement("div", {
    style: {
      margin: '18px 0 8px',
      fontSize: 13,
      fontWeight: 700,
      color: 'var(--fg-2)',
      letterSpacing: '-0.01em'
    }
  }, "Choose volume"), /*#__PURE__*/React.createElement("div", {
    style: {
      display: 'flex',
      gap: 8
    }
  }, /*#__PURE__*/React.createElement(VolumeTile, {
    vol: "1 L",
    price: "THB 2.00",
    sub: "RO",
    selected: vol === '1L',
    onClick: () => setVol('1L')
  }), /*#__PURE__*/React.createElement(VolumeTile, {
    vol: "2 L",
    price: "THB 3.30",
    sub: "RO + minerals",
    selected: vol === '2L',
    onClick: () => setVol('2L')
  }), /*#__PURE__*/React.createElement(VolumeTile, {
    vol: "5 L",
    price: "THB 8.00",
    sub: "RO + minerals",
    selected: vol === '5L',
    onClick: () => setVol('5L')
  })), /*#__PURE__*/React.createElement("div", {
    style: {
      margin: '18px 0 8px',
      fontSize: 13,
      fontWeight: 700,
      color: 'var(--fg-2)'
    }
  }, "Pay with"), /*#__PURE__*/React.createElement("div", {
    style: {
      background: 'var(--bg-card)',
      border: '1px solid var(--border-1)',
      borderRadius: 'var(--radius-md)',
      padding: 12,
      display: 'flex',
      alignItems: 'center',
      gap: 10
    }
  }, /*#__PURE__*/React.createElement("div", {
    style: {
      width: 36,
      height: 36,
      borderRadius: 8,
      background: '#0066FF',
      color: '#fff',
      display: 'grid',
      placeItems: 'center',
      fontWeight: 800,
      fontSize: 11
    }
  }, "PP"), /*#__PURE__*/React.createElement("div", {
    style: {
      flex: 1
    }
  }, /*#__PURE__*/React.createElement("div", {
    style: {
      fontSize: 14,
      fontWeight: 700
    }
  }, "PromptPay"), /*#__PURE__*/React.createElement("div", {
    style: {
      fontSize: 11,
      color: 'var(--fg-3)'
    }
  }, "+66 81 --- 5678")), /*#__PURE__*/React.createElement("span", {
    style: {
      fontSize: 12,
      color: 'var(--brand-primary)',
      fontWeight: 600
    }
  }, "Change")), /*#__PURE__*/React.createElement("div", {
    style: {
      margin: '18px 0 0',
      padding: 14,
      background: 'var(--bg-card)',
      borderRadius: 'var(--radius-md)',
      border: '1px solid var(--border-1)'
    }
  }, /*#__PURE__*/React.createElement("div", {
    style: {
      display: 'flex',
      justifyContent: 'space-between',
      fontSize: 13,
      marginBottom: 6
    }
  }, /*#__PURE__*/React.createElement("span", {
    style: {
      color: 'var(--fg-3)'
    }
  }, vol, " - RO + minerals"), /*#__PURE__*/React.createElement("span", {
    style: {
      fontVariantNumeric: 'tabular-nums'
    }
  }, priceMap[vol])), /*#__PURE__*/React.createElement("div", {
    style: {
      display: 'flex',
      justifyContent: 'space-between',
      fontSize: 13,
      marginBottom: 6
    }
  }, /*#__PURE__*/React.createElement("span", {
    style: {
      color: 'var(--fg-3)'
    }
  }, "PromptPay fee"), /*#__PURE__*/React.createElement("span", {
    style: {
      color: 'var(--fg-3)'
    }
  }, "THB 0.00")), /*#__PURE__*/React.createElement("div", {
    style: {
      height: 1,
      background: 'var(--border-1)',
      margin: '8px 0'
    }
  }), /*#__PURE__*/React.createElement("div", {
    style: {
      display: 'flex',
      justifyContent: 'space-between',
      alignItems: 'baseline'
    }
  }, /*#__PURE__*/React.createElement("span", {
    style: {
      fontSize: 14,
      fontWeight: 700
    }
  }, "Total"), /*#__PURE__*/React.createElement("span", {
    style: {
      fontFamily: 'var(--font-display)',
      fontWeight: 800,
      fontSize: 22,
      fontVariantNumeric: 'tabular-nums',
      letterSpacing: '-0.02em'
    }
  }, priceMap[vol])))), /*#__PURE__*/React.createElement("div", {
    style: {
      padding: '14px 18px 18px',
      background: 'var(--bg-app)',
      borderTop: '1px solid var(--border-1)'
    }
  }, /*#__PURE__*/React.createElement(PrimaryButton, {
    onClick: () => onPay(priceMap[vol], vol)
  }, "Confirm and dispense")));
}

// ----- Dispensing
function DispensingScreen({
  onDone
}) {
  const [pct, setPct] = React.useState(0);
  React.useEffect(() => {
    let t = setInterval(() => setPct(p => p >= 100 ? (clearInterval(t), 100) : p + 2), 60);
    return () => clearInterval(t);
  }, []);
  React.useEffect(() => {
    if (pct >= 100) {
      const t = setTimeout(onDone, 500);
      return () => clearTimeout(t);
    }
  }, [pct, onDone]);
  return /*#__PURE__*/React.createElement("div", {
    style: {
      height: '100%',
      background: 'linear-gradient(180deg,#0F5C5C 0%,#073333 100%)',
      color: '#fff',
      display: 'flex',
      flexDirection: 'column',
      padding: '80px 24px 40px',
      position: 'relative',
      overflow: 'hidden'
    }
  }, /*#__PURE__*/React.createElement("div", {
    style: {
      position: 'absolute',
      inset: 0,
      opacity: .18
    }
  }, /*#__PURE__*/React.createElement("svg", {
    width: "100%",
    height: "100%",
    preserveAspectRatio: "none",
    viewBox: "0 0 400 800"
  }, /*#__PURE__*/React.createElement("path", {
    d: `M0,${600 - pct * 4} Q100,${580 - pct * 4} 200,${600 - pct * 4} T400,${600 - pct * 4} L400,800 L0,800 Z`,
    fill: "rgba(255,255,255,.4)"
  }))), /*#__PURE__*/React.createElement("div", {
    style: {
      textAlign: 'center',
      position: 'relative',
      zIndex: 2
    }
  }, /*#__PURE__*/React.createElement("div", {
    style: {
      fontSize: 11,
      fontWeight: 700,
      letterSpacing: '.12em',
      textTransform: 'uppercase',
      opacity: .7
    }
  }, "Dispensing"), /*#__PURE__*/React.createElement("div", {
    style: {
      fontSize: 18,
      marginTop: 6,
      opacity: .85
    }
  }, "2 L - RO + minerals")), /*#__PURE__*/React.createElement("div", {
    style: {
      flex: 1,
      display: 'flex',
      alignItems: 'center',
      justifyContent: 'center',
      position: 'relative',
      zIndex: 2
    }
  }, /*#__PURE__*/React.createElement("div", {
    style: {
      textAlign: 'center'
    }
  }, /*#__PURE__*/React.createElement("div", {
    style: {
      fontFamily: 'var(--font-display)',
      fontWeight: 800,
      fontSize: 96,
      letterSpacing: '-0.04em',
      fontVariantNumeric: 'tabular-nums',
      lineHeight: 1
    }
  }, pct, /*#__PURE__*/React.createElement("span", {
    style: {
      fontSize: 36,
      opacity: .7
    }
  }, "%")), /*#__PURE__*/React.createElement("div", {
    style: {
      fontSize: 14,
      marginTop: 8,
      opacity: .8,
      fontFamily: 'var(--font-mono)'
    }
  }, "Live TDS - 16 ppm - 2.1 L/min"))), /*#__PURE__*/React.createElement("p", {
    style: {
      textAlign: 'center',
      fontSize: 14,
      opacity: .85,
      position: 'relative',
      zIndex: 2
    }
  }, "Keep your bottle in place."));
}

// ----- Done
function DoneScreen({
  onHome
}) {
  return /*#__PURE__*/React.createElement("div", {
    style: {
      height: '100%',
      display: 'flex',
      flexDirection: 'column',
      background: 'var(--bg-app)',
      padding: '80px 24px 40px'
    }
  }, /*#__PURE__*/React.createElement("div", {
    style: {
      flex: 1,
      display: 'flex',
      flexDirection: 'column',
      alignItems: 'center',
      justifyContent: 'center'
    }
  }, /*#__PURE__*/React.createElement("div", {
    style: {
      width: 84,
      height: 84,
      borderRadius: '50%',
      background: 'var(--status-success-bg)',
      color: 'var(--status-success)',
      display: 'grid',
      placeItems: 'center',
      boxShadow: '0 10px 28px rgba(31,168,106,.25)'
    }
  }, /*#__PURE__*/React.createElement(Icon.check, {
    s: 42
  })), /*#__PURE__*/React.createElement("h2", {
    style: {
      margin: '22px 0 4px',
      fontSize: 26,
      fontWeight: 800,
      letterSpacing: '-0.02em'
    }
  }, "Bottle ready."), /*#__PURE__*/React.createElement("p", {
    style: {
      margin: '4px 0 24px',
      color: 'var(--fg-2)',
      fontSize: 15,
      textAlign: 'center'
    }
  }, "2 L dispensed at Sukhumvit 23."), /*#__PURE__*/React.createElement("div", {
    style: {
      width: '100%',
      background: 'var(--bg-card)',
      borderRadius: 'var(--radius-lg)',
      padding: 16,
      border: '1px solid var(--border-1)'
    }
  }, /*#__PURE__*/React.createElement("div", {
    style: {
      display: 'flex',
      justifyContent: 'space-between',
      fontSize: 13,
      marginBottom: 8
    }
  }, /*#__PURE__*/React.createElement("span", {
    style: {
      color: 'var(--fg-3)'
    }
  }, "Paid"), /*#__PURE__*/React.createElement("span", {
    style: {
      fontFamily: 'var(--font-mono)',
      fontWeight: 700
    }
  }, "THB 3.30")), /*#__PURE__*/React.createElement("div", {
    style: {
      display: 'flex',
      justifyContent: 'space-between',
      fontSize: 13,
      marginBottom: 8
    }
  }, /*#__PURE__*/React.createElement("span", {
    style: {
      color: 'var(--fg-3)'
    }
  }, "Method"), /*#__PURE__*/React.createElement("span", null, "PromptPay - --- 5678")), /*#__PURE__*/React.createElement("div", {
    style: {
      display: 'flex',
      justifyContent: 'space-between',
      fontSize: 13
    }
  }, /*#__PURE__*/React.createElement("span", {
    style: {
      color: 'var(--fg-3)'
    }
  }, "Receipt"), /*#__PURE__*/React.createElement("span", {
    style: {
      color: 'var(--brand-primary)',
      fontWeight: 600
    }
  }, "Sent to LINE")), /*#__PURE__*/React.createElement("div", {
    style: {
      height: 1,
      background: 'var(--border-1)',
      margin: '12px 0'
    }
  }), /*#__PURE__*/React.createElement("div", {
    style: {
      display: 'flex',
      gap: 10,
      alignItems: 'center',
      padding: '4px 0',
      color: 'var(--brand-secondary)'
    }
  }, /*#__PURE__*/React.createElement(Icon.leaf, {
    s: 20
  }), /*#__PURE__*/React.createElement("span", {
    style: {
      fontSize: 13
    }
  }, "Saved 4 plastic bottles this week.")))), /*#__PURE__*/React.createElement(PrimaryButton, {
    onClick: onHome
  }, "Done"));
}

// ----- History
function HistoryScreen() {
  return /*#__PURE__*/React.createElement("div", {
    style: {
      height: '100%',
      display: 'flex',
      flexDirection: 'column',
      background: 'var(--bg-app)'
    }
  }, /*#__PURE__*/React.createElement(AppHeader, {
    title: "History"
  }), /*#__PURE__*/React.createElement("div", {
    style: {
      padding: '4px 18px 100px',
      overflow: 'auto'
    }
  }, /*#__PURE__*/React.createElement("div", {
    style: {
      background: 'linear-gradient(135deg,var(--teal-400),var(--brand-secondary))',
      color: '#fff',
      borderRadius: 'var(--radius-xl)',
      padding: 18,
      marginBottom: 18,
      boxShadow: 'var(--shadow-teal)'
    }
  }, /*#__PURE__*/React.createElement("div", {
    style: {
      fontSize: 11,
      fontWeight: 700,
      letterSpacing: '.08em',
      textTransform: 'uppercase',
      opacity: .85
    }
  }, "This month"), /*#__PURE__*/React.createElement("div", {
    style: {
      display: 'flex',
      gap: 18,
      marginTop: 10,
      alignItems: 'baseline'
    }
  }, /*#__PURE__*/React.createElement("div", null, /*#__PURE__*/React.createElement("div", {
    style: {
      fontFamily: 'var(--font-display)',
      fontWeight: 800,
      fontSize: 36,
      letterSpacing: '-0.02em',
      fontVariantNumeric: 'tabular-nums'
    }
  }, "34 L"), /*#__PURE__*/React.createElement("div", {
    style: {
      fontSize: 11,
      opacity: .8,
      marginTop: 2
    }
  }, "refilled")), /*#__PURE__*/React.createElement("div", null, /*#__PURE__*/React.createElement("div", {
    style: {
      fontFamily: 'var(--font-display)',
      fontWeight: 800,
      fontSize: 36,
      letterSpacing: '-0.02em',
      fontVariantNumeric: 'tabular-nums'
    }
  }, "17"), /*#__PURE__*/React.createElement("div", {
    style: {
      fontSize: 11,
      opacity: .8,
      marginTop: 2
    }
  }, "bottles saved")), /*#__PURE__*/React.createElement("div", null, /*#__PURE__*/React.createElement("div", {
    style: {
      fontFamily: 'var(--font-display)',
      fontWeight: 800,
      fontSize: 36,
      letterSpacing: '-0.02em',
      fontVariantNumeric: 'tabular-nums'
    }
  }, "THB 56"), /*#__PURE__*/React.createElement("div", {
    style: {
      fontSize: 11,
      opacity: .8,
      marginTop: 2
    }
  }, "vs bottled")))), HISTORY.map((h, i) => /*#__PURE__*/React.createElement("div", {
    key: i,
    style: {
      display: 'flex',
      gap: 12,
      alignItems: 'center',
      padding: '14px 14px',
      background: 'var(--bg-card)',
      borderRadius: 'var(--radius-lg)',
      border: '1px solid var(--border-1)',
      marginBottom: 8
    }
  }, /*#__PURE__*/React.createElement("div", {
    style: {
      width: 42,
      height: 42,
      borderRadius: 12,
      background: 'var(--bg-water)',
      display: 'grid',
      placeItems: 'center',
      color: 'var(--brand-secondary)'
    }
  }, /*#__PURE__*/React.createElement(Icon.drop, {
    s: 22
  })), /*#__PURE__*/React.createElement("div", {
    style: {
      flex: 1
    }
  }, /*#__PURE__*/React.createElement("div", {
    style: {
      fontSize: 14,
      fontWeight: 700
    }
  }, h.kiosk), /*#__PURE__*/React.createElement("div", {
    style: {
      fontSize: 12,
      color: 'var(--fg-3)',
      marginTop: 2
    }
  }, h.date, " - ", h.vol, " - TDS ", h.tds, " ppm")), /*#__PURE__*/React.createElement("div", {
    style: {
      fontFamily: 'var(--font-display)',
      fontWeight: 700,
      fontSize: 15,
      fontVariantNumeric: 'tabular-nums'
    }
  }, h.price)))));
}

// ----- Profile
function ProfileScreen() {
  return /*#__PURE__*/React.createElement("div", {
    style: {
      height: '100%',
      display: 'flex',
      flexDirection: 'column',
      background: 'var(--bg-app)'
    }
  }, /*#__PURE__*/React.createElement(AppHeader, {
    title: "Me"
  }), /*#__PURE__*/React.createElement("div", {
    style: {
      padding: '4px 18px 100px',
      overflow: 'auto'
    }
  }, /*#__PURE__*/React.createElement("div", {
    style: {
      display: 'flex',
      alignItems: 'center',
      gap: 14,
      padding: '14px 0 18px'
    }
  }, /*#__PURE__*/React.createElement("div", {
    style: {
      width: 62,
      height: 62,
      borderRadius: '50%',
      background: 'var(--coral-100)',
      color: 'var(--brand-primary-ink)',
      display: 'grid',
      placeItems: 'center',
      fontWeight: 800,
      fontSize: 24
    }
  }, "K"), /*#__PURE__*/React.createElement("div", null, /*#__PURE__*/React.createElement("div", {
    style: {
      fontSize: 18,
      fontWeight: 700,
      letterSpacing: '-0.01em'
    }
  }, "Khun Anya"), /*#__PURE__*/React.createElement("div", {
    style: {
      fontSize: 13,
      color: 'var(--fg-3)'
    }
  }, "+66 81 --- 5678 - Member since Apr 2025"))), /*#__PURE__*/React.createElement("div", {
    style: {
      background: 'linear-gradient(135deg,var(--brand-primary),var(--coral-600))',
      color: '#fff',
      padding: 18,
      borderRadius: 'var(--radius-xl)',
      marginBottom: 14,
      boxShadow: 'var(--shadow-coral)'
    }
  }, /*#__PURE__*/React.createElement("div", {
    style: {
      fontSize: 11,
      fontWeight: 700,
      letterSpacing: '.08em',
      textTransform: 'uppercase',
      opacity: .85
    }
  }, "Drovio Plus - THB 129/mo"), /*#__PURE__*/React.createElement("div", {
    style: {
      fontSize: 18,
      fontWeight: 700,
      marginTop: 6
    }
  }, "Unlimited 1 L refills"), /*#__PURE__*/React.createElement("div", {
    style: {
      fontSize: 12,
      opacity: .85,
      marginTop: 4
    }
  }, "Renews May 24 - Cancel anytime")), [{
    l: 'Payment methods',
    v: 'PromptPay - +1'
  }, {
    l: 'Saved kiosks',
    v: '3'
  }, {
    l: 'Receipts',
    v: 'Email + LINE'
  }, {
    l: 'Notifications',
    v: 'On'
  }, {
    l: 'Language',
    v: 'English'
  }, {
    l: 'Help & support',
    v: ''
  }].map((r, i) => /*#__PURE__*/React.createElement("div", {
    key: i,
    style: {
      display: 'flex',
      justifyContent: 'space-between',
      alignItems: 'center',
      padding: '14px 4px',
      borderBottom: '1px solid var(--border-1)'
    }
  }, /*#__PURE__*/React.createElement("span", {
    style: {
      fontSize: 15,
      fontWeight: 600,
      color: 'var(--fg-1)'
    }
  }, r.l), /*#__PURE__*/React.createElement("span", {
    style: {
      fontSize: 13,
      color: 'var(--fg-3)'
    }
  }, r.v, " ")))));
}
window.DrovioApp = window.DrovioApp || {};
Object.assign(window.DrovioApp, {
  WelcomeScreen,
  HomeScreen,
  ScanScreen,
  ConfirmScreen,
  DispensingScreen,
  DoneScreen,
  HistoryScreen,
  ProfileScreen,
  KIOSKS
});
})(); } catch (e) { __ds_ns.__errors.push({ path: "ui_kits/customer_app/Screens.jsx", error: String((e && e.message) || e) }); }

// ui_kits/customer_app/ios-frame.jsx
try { (() => {
// iOS.jsx -- Simplified iOS 26 (Liquid Glass) device frame
// Based on the iOS 26 UI Kit + Figma status bar spec. No assets, no deps.
// Exports: IOSDevice, IOSStatusBar, IOSNavBar, IOSGlassPill, IOSList, IOSListRow, IOSKeyboard

// ─────────────────────────────────────────────────────────────
// Status bar
// ─────────────────────────────────────────────────────────────
function IOSStatusBar({
  dark = false,
  time = '9:41'
}) {
  const c = dark ? '#fff' : '#000';
  return /*#__PURE__*/React.createElement("div", {
    style: {
      display: 'flex',
      gap: 154,
      alignItems: 'center',
      justifyContent: 'center',
      padding: '21px 24px 19px',
      boxSizing: 'border-box',
      position: 'relative',
      zIndex: 20,
      width: '100%'
    }
  }, /*#__PURE__*/React.createElement("div", {
    style: {
      flex: 1,
      height: 22,
      display: 'flex',
      alignItems: 'center',
      justifyContent: 'center',
      paddingTop: 1.5
    }
  }, /*#__PURE__*/React.createElement("span", {
    style: {
      fontFamily: '-apple-system, "SF Pro", system-ui',
      fontWeight: 590,
      fontSize: 17,
      lineHeight: '22px',
      color: c
    }
  }, time)), /*#__PURE__*/React.createElement("div", {
    style: {
      flex: 1,
      height: 22,
      display: 'flex',
      alignItems: 'center',
      justifyContent: 'center',
      gap: 7,
      paddingTop: 1,
      paddingRight: 1
    }
  }, /*#__PURE__*/React.createElement("svg", {
    width: "19",
    height: "12",
    viewBox: "0 0 19 12"
  }, /*#__PURE__*/React.createElement("rect", {
    x: "0",
    y: "7.5",
    width: "3.2",
    height: "4.5",
    rx: "0.7",
    fill: c
  }), /*#__PURE__*/React.createElement("rect", {
    x: "4.8",
    y: "5",
    width: "3.2",
    height: "7",
    rx: "0.7",
    fill: c
  }), /*#__PURE__*/React.createElement("rect", {
    x: "9.6",
    y: "2.5",
    width: "3.2",
    height: "9.5",
    rx: "0.7",
    fill: c
  }), /*#__PURE__*/React.createElement("rect", {
    x: "14.4",
    y: "0",
    width: "3.2",
    height: "12",
    rx: "0.7",
    fill: c
  })), /*#__PURE__*/React.createElement("svg", {
    width: "17",
    height: "12",
    viewBox: "0 0 17 12"
  }, /*#__PURE__*/React.createElement("path", {
    d: "M8.5 3.2C10.8 3.2 12.9 4.1 14.4 5.6L15.5 4.5C13.7 2.7 11.2 1.5 8.5 1.5C5.8 1.5 3.3 2.7 1.5 4.5L2.6 5.6C4.1 4.1 6.2 3.2 8.5 3.2Z",
    fill: c
  }), /*#__PURE__*/React.createElement("path", {
    d: "M8.5 6.8C9.9 6.8 11.1 7.3 12 8.2L13.1 7.1C11.8 5.9 10.2 5.1 8.5 5.1C6.8 5.1 5.2 5.9 3.9 7.1L5 8.2C5.9 7.3 7.1 6.8 8.5 6.8Z",
    fill: c
  }), /*#__PURE__*/React.createElement("circle", {
    cx: "8.5",
    cy: "10.5",
    r: "1.5",
    fill: c
  })), /*#__PURE__*/React.createElement("svg", {
    width: "27",
    height: "13",
    viewBox: "0 0 27 13"
  }, /*#__PURE__*/React.createElement("rect", {
    x: "0.5",
    y: "0.5",
    width: "23",
    height: "12",
    rx: "3.5",
    stroke: c,
    strokeOpacity: "0.35",
    fill: "none"
  }), /*#__PURE__*/React.createElement("rect", {
    x: "2",
    y: "2",
    width: "20",
    height: "9",
    rx: "2",
    fill: c
  }), /*#__PURE__*/React.createElement("path", {
    d: "M25 4.5V8.5C25.8 8.2 26.5 7.2 26.5 6.5C26.5 5.8 25.8 4.8 25 4.5Z",
    fill: c,
    fillOpacity: "0.4"
  }))));
}

// ─────────────────────────────────────────────────────────────
// Liquid glass pill -- blur + tint + shine
// ─────────────────────────────────────────────────────────────
function IOSGlassPill({
  children,
  dark = false,
  style = {}
}) {
  return /*#__PURE__*/React.createElement("div", {
    style: {
      height: 44,
      minWidth: 44,
      borderRadius: 9999,
      position: 'relative',
      overflow: 'hidden',
      display: 'flex',
      alignItems: 'center',
      justifyContent: 'center',
      boxShadow: dark ? '0 2px 6px rgba(0,0,0,0.35), 0 6px 16px rgba(0,0,0,0.2)' : '0 1px 3px rgba(0,0,0,0.07), 0 3px 10px rgba(0,0,0,0.06)',
      ...style
    }
  }, /*#__PURE__*/React.createElement("div", {
    style: {
      position: 'absolute',
      inset: 0,
      borderRadius: 9999,
      backdropFilter: 'blur(12px) saturate(180%)',
      WebkitBackdropFilter: 'blur(12px) saturate(180%)',
      background: dark ? 'rgba(120,120,128,0.28)' : 'rgba(255,255,255,0.5)'
    }
  }), /*#__PURE__*/React.createElement("div", {
    style: {
      position: 'absolute',
      inset: 0,
      borderRadius: 9999,
      boxShadow: dark ? 'inset 1.5px 1.5px 1px rgba(255,255,255,0.15), inset -1px -1px 1px rgba(255,255,255,0.08)' : 'inset 1.5px 1.5px 1px rgba(255,255,255,0.7), inset -1px -1px 1px rgba(255,255,255,0.4)',
      border: dark ? '0.5px solid rgba(255,255,255,0.15)' : '0.5px solid rgba(0,0,0,0.06)'
    }
  }), /*#__PURE__*/React.createElement("div", {
    style: {
      position: 'relative',
      zIndex: 1,
      display: 'flex',
      alignItems: 'center',
      padding: '0 4px'
    }
  }, children));
}

// ─────────────────────────────────────────────────────────────
// Navigation bar -- glass pills + large title
// ─────────────────────────────────────────────────────────────
function IOSNavBar({
  title = 'Title',
  dark = false,
  trailingIcon = true
}) {
  const muted = dark ? 'rgba(255,255,255,0.6)' : '#404040';
  const text = dark ? '#fff' : '#000';
  const pillIcon = content => /*#__PURE__*/React.createElement(IOSGlassPill, {
    dark: dark
  }, /*#__PURE__*/React.createElement("div", {
    style: {
      width: 36,
      height: 36,
      display: 'flex',
      alignItems: 'center',
      justifyContent: 'center'
    }
  }, content));
  return /*#__PURE__*/React.createElement("div", {
    style: {
      display: 'flex',
      flexDirection: 'column',
      gap: 10,
      paddingTop: 62,
      paddingBottom: 10,
      position: 'relative',
      zIndex: 5
    }
  }, /*#__PURE__*/React.createElement("div", {
    style: {
      display: 'flex',
      alignItems: 'center',
      justifyContent: 'space-between',
      padding: '0 16px'
    }
  }, pillIcon(/*#__PURE__*/React.createElement("svg", {
    width: "12",
    height: "20",
    viewBox: "0 0 12 20",
    fill: "none",
    style: {
      marginLeft: -1
    }
  }, /*#__PURE__*/React.createElement("path", {
    d: "M10 2L2 10l8 8",
    stroke: muted,
    strokeWidth: "2.5",
    strokeLinecap: "round",
    strokeLinejoin: "round"
  }))), trailingIcon && pillIcon(/*#__PURE__*/React.createElement("svg", {
    width: "22",
    height: "6",
    viewBox: "0 0 22 6"
  }, /*#__PURE__*/React.createElement("circle", {
    cx: "3",
    cy: "3",
    r: "2.5",
    fill: muted
  }), /*#__PURE__*/React.createElement("circle", {
    cx: "11",
    cy: "3",
    r: "2.5",
    fill: muted
  }), /*#__PURE__*/React.createElement("circle", {
    cx: "19",
    cy: "3",
    r: "2.5",
    fill: muted
  })))), /*#__PURE__*/React.createElement("div", {
    style: {
      padding: '0 16px',
      fontFamily: '-apple-system, system-ui',
      fontSize: 34,
      fontWeight: 700,
      lineHeight: '41px',
      color: text,
      letterSpacing: 0.4
    }
  }, title));
}

// ─────────────────────────────────────────────────────────────
// Grouped list (inset card, r:26) + row (52px)
// ─────────────────────────────────────────────────────────────
function IOSListRow({
  title,
  detail,
  icon,
  chevron = true,
  isLast = false,
  dark = false
}) {
  const text = dark ? '#fff' : '#000';
  const sec = dark ? 'rgba(235,235,245,0.6)' : 'rgba(60,60,67,0.6)';
  const ter = dark ? 'rgba(235,235,245,0.3)' : 'rgba(60,60,67,0.3)';
  const sep = dark ? 'rgba(84,84,88,0.65)' : 'rgba(60,60,67,0.12)';
  return /*#__PURE__*/React.createElement("div", {
    style: {
      display: 'flex',
      alignItems: 'center',
      minHeight: 52,
      padding: '0 16px',
      position: 'relative',
      fontFamily: '-apple-system, system-ui',
      fontSize: 17,
      letterSpacing: -0.43
    }
  }, icon && /*#__PURE__*/React.createElement("div", {
    style: {
      width: 30,
      height: 30,
      borderRadius: 7,
      background: icon,
      marginRight: 12,
      flexShrink: 0
    }
  }), /*#__PURE__*/React.createElement("div", {
    style: {
      flex: 1,
      color: text
    }
  }, title), detail && /*#__PURE__*/React.createElement("span", {
    style: {
      color: sec,
      marginRight: 6
    }
  }, detail), chevron && /*#__PURE__*/React.createElement("svg", {
    width: "8",
    height: "14",
    viewBox: "0 0 8 14",
    style: {
      flexShrink: 0
    }
  }, /*#__PURE__*/React.createElement("path", {
    d: "M1 1l6 6-6 6",
    stroke: ter,
    strokeWidth: "2",
    fill: "none",
    strokeLinecap: "round",
    strokeLinejoin: "round"
  })), !isLast && /*#__PURE__*/React.createElement("div", {
    style: {
      position: 'absolute',
      bottom: 0,
      right: 0,
      left: icon ? 58 : 16,
      height: 0.5,
      background: sep
    }
  }));
}
function IOSList({
  header,
  children,
  dark = false
}) {
  const hc = dark ? 'rgba(235,235,245,0.6)' : 'rgba(60,60,67,0.6)';
  const bg = dark ? '#1C1C1E' : '#fff';
  return /*#__PURE__*/React.createElement("div", null, header && /*#__PURE__*/React.createElement("div", {
    style: {
      fontFamily: '-apple-system, system-ui',
      fontSize: 13,
      color: hc,
      textTransform: 'uppercase',
      padding: '8px 36px 6px',
      letterSpacing: -0.08
    }
  }, header), /*#__PURE__*/React.createElement("div", {
    style: {
      background: bg,
      borderRadius: 26,
      margin: '0 16px',
      overflow: 'hidden'
    }
  }, children));
}

// ─────────────────────────────────────────────────────────────
// Device frame
// ─────────────────────────────────────────────────────────────
function IOSDevice({
  children,
  width = 402,
  height = 874,
  dark = false,
  title,
  keyboard = false
}) {
  return /*#__PURE__*/React.createElement("div", {
    style: {
      width,
      height,
      borderRadius: 48,
      overflow: 'hidden',
      position: 'relative',
      background: dark ? '#000' : '#F2F2F7',
      boxShadow: '0 40px 80px rgba(0,0,0,0.18), 0 0 0 1px rgba(0,0,0,0.12)',
      fontFamily: '-apple-system, system-ui, sans-serif',
      WebkitFontSmoothing: 'antialiased'
    }
  }, /*#__PURE__*/React.createElement("div", {
    style: {
      position: 'absolute',
      top: 11,
      left: '50%',
      transform: 'translateX(-50%)',
      width: 126,
      height: 37,
      borderRadius: 24,
      background: '#000',
      zIndex: 50
    }
  }), /*#__PURE__*/React.createElement("div", {
    style: {
      position: 'absolute',
      top: 0,
      left: 0,
      right: 0,
      zIndex: 10
    }
  }, /*#__PURE__*/React.createElement(IOSStatusBar, {
    dark: dark
  })), /*#__PURE__*/React.createElement("div", {
    style: {
      height: '100%',
      display: 'flex',
      flexDirection: 'column'
    }
  }, title !== undefined && /*#__PURE__*/React.createElement(IOSNavBar, {
    title: title,
    dark: dark
  }), /*#__PURE__*/React.createElement("div", {
    style: {
      flex: 1,
      overflow: 'auto'
    }
  }, children), keyboard && /*#__PURE__*/React.createElement(IOSKeyboard, {
    dark: dark
  })), /*#__PURE__*/React.createElement("div", {
    style: {
      position: 'absolute',
      bottom: 0,
      left: 0,
      right: 0,
      zIndex: 60,
      height: 34,
      display: 'flex',
      justifyContent: 'center',
      alignItems: 'flex-end',
      paddingBottom: 8,
      pointerEvents: 'none'
    }
  }, /*#__PURE__*/React.createElement("div", {
    style: {
      width: 139,
      height: 5,
      borderRadius: 100,
      background: dark ? 'rgba(255,255,255,0.7)' : 'rgba(0,0,0,0.25)'
    }
  })));
}

// ─────────────────────────────────────────────────────────────
// Keyboard -- iOS 26 liquid glass
// ─────────────────────────────────────────────────────────────
function IOSKeyboard({
  dark = false
}) {
  const glyph = dark ? 'rgba(255,255,255,0.7)' : '#595959';
  const sugg = dark ? 'rgba(255,255,255,0.6)' : '#333';
  const keyBg = dark ? 'rgba(255,255,255,0.22)' : 'rgba(255,255,255,0.85)';

  // special-key icons
  const icons = {
    shift: /*#__PURE__*/React.createElement("svg", {
      width: "19",
      height: "17",
      viewBox: "0 0 19 17"
    }, /*#__PURE__*/React.createElement("path", {
      d: "M9.5 1L1 9.5h4.5V16h8V9.5H18L9.5 1z",
      fill: glyph
    })),
    del: /*#__PURE__*/React.createElement("svg", {
      width: "23",
      height: "17",
      viewBox: "0 0 23 17"
    }, /*#__PURE__*/React.createElement("path", {
      d: "M7 1h13a2 2 0 012 2v11a2 2 0 01-2 2H7l-6-7.5L7 1z",
      fill: "none",
      stroke: glyph,
      strokeWidth: "1.6",
      strokeLinejoin: "round"
    }), /*#__PURE__*/React.createElement("path", {
      d: "M10 5l7 7M17 5l-7 7",
      stroke: glyph,
      strokeWidth: "1.6",
      strokeLinecap: "round"
    })),
    ret: /*#__PURE__*/React.createElement("svg", {
      width: "20",
      height: "14",
      viewBox: "0 0 20 14"
    }, /*#__PURE__*/React.createElement("path", {
      d: "M18 1v6H4m0 0l4-4M4 7l4 4",
      fill: "none",
      stroke: "#fff",
      strokeWidth: "1.8",
      strokeLinecap: "round",
      strokeLinejoin: "round"
    }))
  };
  const key = (content, {
    w,
    flex,
    ret,
    fs = 25,
    k
  } = {}) => /*#__PURE__*/React.createElement("div", {
    key: k,
    style: {
      height: 42,
      borderRadius: 8.5,
      flex: flex ? 1 : undefined,
      width: w,
      minWidth: 0,
      background: ret ? '#08f' : keyBg,
      boxShadow: '0 1px 0 rgba(0,0,0,0.075)',
      display: 'flex',
      alignItems: 'center',
      justifyContent: 'center',
      fontFamily: '-apple-system, "SF Compact", system-ui',
      fontSize: fs,
      fontWeight: 458,
      color: ret ? '#fff' : glyph
    }
  }, content);
  const row = (keys, pad = 0) => /*#__PURE__*/React.createElement("div", {
    style: {
      display: 'flex',
      gap: 6.5,
      justifyContent: 'center',
      padding: `0 ${pad}px`
    }
  }, keys.map(l => key(l, {
    flex: true,
    k: l
  })));
  return /*#__PURE__*/React.createElement("div", {
    style: {
      position: 'relative',
      zIndex: 15,
      borderRadius: 27,
      overflow: 'hidden',
      padding: '11px 0 2px',
      display: 'flex',
      flexDirection: 'column',
      alignItems: 'center',
      boxShadow: dark ? '0 -2px 20px rgba(0,0,0,0.09)' : '0 -1px 6px rgba(0,0,0,0.018), 0 -3px 20px rgba(0,0,0,0.012)'
    }
  }, /*#__PURE__*/React.createElement("div", {
    style: {
      position: 'absolute',
      inset: 0,
      borderRadius: 27,
      backdropFilter: 'blur(12px) saturate(180%)',
      WebkitBackdropFilter: 'blur(12px) saturate(180%)',
      background: dark ? 'rgba(120,120,128,0.14)' : 'rgba(255,255,255,0.25)'
    }
  }), /*#__PURE__*/React.createElement("div", {
    style: {
      position: 'absolute',
      inset: 0,
      borderRadius: 27,
      boxShadow: dark ? 'inset 1.5px 1.5px 1px rgba(255,255,255,0.15)' : 'inset 1.5px 1.5px 1px rgba(255,255,255,0.7), inset -1px -1px 1px rgba(255,255,255,0.4)',
      border: dark ? '0.5px solid rgba(255,255,255,0.15)' : '0.5px solid rgba(0,0,0,0.06)',
      pointerEvents: 'none'
    }
  }), /*#__PURE__*/React.createElement("div", {
    style: {
      display: 'flex',
      gap: 20,
      alignItems: 'center',
      padding: '8px 22px 13px',
      width: '100%',
      boxSizing: 'border-box',
      position: 'relative'
    }
  }, ['"The"', 'the', 'to'].map((w, i) => /*#__PURE__*/React.createElement(React.Fragment, {
    key: i
  }, i > 0 && /*#__PURE__*/React.createElement("div", {
    style: {
      width: 1,
      height: 25,
      background: '#ccc',
      opacity: 0.3
    }
  }), /*#__PURE__*/React.createElement("div", {
    style: {
      flex: 1,
      textAlign: 'center',
      fontFamily: '-apple-system, system-ui',
      fontSize: 17,
      color: sugg,
      letterSpacing: -0.43,
      lineHeight: '22px'
    }
  }, w)))), /*#__PURE__*/React.createElement("div", {
    style: {
      display: 'flex',
      flexDirection: 'column',
      gap: 13,
      padding: '0 6.5px',
      width: '100%',
      boxSizing: 'border-box',
      position: 'relative'
    }
  }, row(['q', 'w', 'e', 'r', 't', 'y', 'u', 'i', 'o', 'p']), row(['a', 's', 'd', 'f', 'g', 'h', 'j', 'k', 'l'], 20), /*#__PURE__*/React.createElement("div", {
    style: {
      display: 'flex',
      gap: 14.25,
      alignItems: 'center'
    }
  }, key(icons.shift, {
    w: 45,
    k: 'shift'
  }), /*#__PURE__*/React.createElement("div", {
    style: {
      display: 'flex',
      gap: 6.5,
      flex: 1
    }
  }, ['z', 'x', 'c', 'v', 'b', 'n', 'm'].map(l => key(l, {
    flex: true,
    k: l
  }))), key(icons.del, {
    w: 45,
    k: 'del'
  })), /*#__PURE__*/React.createElement("div", {
    style: {
      display: 'flex',
      gap: 6,
      alignItems: 'center'
    }
  }, key('ABC', {
    w: 92.25,
    fs: 18,
    k: 'abc'
  }), key('', {
    flex: true,
    k: 'space'
  }), key(icons.ret, {
    w: 92.25,
    ret: true,
    k: 'ret'
  }))), /*#__PURE__*/React.createElement("div", {
    style: {
      height: 56,
      width: '100%',
      position: 'relative'
    }
  }));
}
Object.assign(window, {
  IOSDevice,
  IOSStatusBar,
  IOSNavBar,
  IOSGlassPill,
  IOSList,
  IOSListRow,
  IOSKeyboard
});
})(); } catch (e) { __ds_ns.__errors.push({ path: "ui_kits/customer_app/ios-frame.jsx", error: String((e && e.message) || e) }); }

// ui_kits/operator_dashboard/Components.jsx
try { (() => {
// Drovio operator dashboard -- components
const {
  useState
} = React;
const OpsIcon = {
  logo: /*#__PURE__*/React.createElement("svg", {
    width: "28",
    height: "28",
    viewBox: "0 0 24 24"
  }, /*#__PURE__*/React.createElement("rect", {
    x: "2",
    y: "2",
    width: "20",
    height: "20",
    rx: "6",
    fill: "#FF5A36"
  }), /*#__PURE__*/React.createElement("path", {
    d: "M7 13c1.5 2 3.5 3 5 3s3.5-1 5-3",
    stroke: "#fff",
    strokeWidth: "2.4",
    strokeLinecap: "round",
    fill: "none"
  })),
  grid: /*#__PURE__*/React.createElement("svg", {
    width: "20",
    height: "20",
    viewBox: "0 0 24 24",
    fill: "none",
    stroke: "currentColor",
    strokeWidth: "2"
  }, /*#__PURE__*/React.createElement("rect", {
    x: "3",
    y: "3",
    width: "7",
    height: "7",
    rx: "1.5"
  }), /*#__PURE__*/React.createElement("rect", {
    x: "14",
    y: "3",
    width: "7",
    height: "7",
    rx: "1.5"
  }), /*#__PURE__*/React.createElement("rect", {
    x: "3",
    y: "14",
    width: "7",
    height: "7",
    rx: "1.5"
  }), /*#__PURE__*/React.createElement("rect", {
    x: "14",
    y: "14",
    width: "7",
    height: "7",
    rx: "1.5"
  })),
  kiosk: /*#__PURE__*/React.createElement("svg", {
    width: "20",
    height: "20",
    viewBox: "0 0 24 24",
    fill: "none",
    stroke: "currentColor",
    strokeWidth: "2"
  }, /*#__PURE__*/React.createElement("rect", {
    x: "5",
    y: "3",
    width: "14",
    height: "18",
    rx: "2"
  }), /*#__PURE__*/React.createElement("rect", {
    x: "8",
    y: "6",
    width: "8",
    height: "6",
    rx: "1"
  }), /*#__PURE__*/React.createElement("circle", {
    cx: "12",
    cy: "17",
    r: "1.4"
  })),
  alert: /*#__PURE__*/React.createElement("svg", {
    width: "20",
    height: "20",
    viewBox: "0 0 24 24",
    fill: "none",
    stroke: "currentColor",
    strokeWidth: "2"
  }, /*#__PURE__*/React.createElement("path", {
    d: "M10.3 3.86l-8.06 13.95A2 2 0 0 0 4 21h16a2 2 0 0 0 1.7-3.19L13.7 3.86a2 2 0 0 0-3.4 0z"
  }), /*#__PURE__*/React.createElement("line", {
    x1: "12",
    y1: "9",
    x2: "12",
    y2: "13"
  }), /*#__PURE__*/React.createElement("line", {
    x1: "12",
    y1: "17",
    x2: "12",
    y2: "17"
  })),
  filter: /*#__PURE__*/React.createElement("svg", {
    width: "20",
    height: "20",
    viewBox: "0 0 24 24",
    fill: "none",
    stroke: "currentColor",
    strokeWidth: "2"
  }, /*#__PURE__*/React.createElement("polygon", {
    points: "22 3 2 3 10 12.46 10 19 14 21 14 12.46 22 3"
  })),
  cash: /*#__PURE__*/React.createElement("svg", {
    width: "20",
    height: "20",
    viewBox: "0 0 24 24",
    fill: "none",
    stroke: "currentColor",
    strokeWidth: "2"
  }, /*#__PURE__*/React.createElement("rect", {
    x: "2",
    y: "6",
    width: "20",
    height: "12",
    rx: "2"
  }), /*#__PURE__*/React.createElement("circle", {
    cx: "12",
    cy: "12",
    r: "3"
  })),
  user: /*#__PURE__*/React.createElement("svg", {
    width: "20",
    height: "20",
    viewBox: "0 0 24 24",
    fill: "none",
    stroke: "currentColor",
    strokeWidth: "2"
  }, /*#__PURE__*/React.createElement("path", {
    d: "M20 21v-2a4 4 0 0 0-4-4H8a4 4 0 0 0-4 4v2"
  }), /*#__PURE__*/React.createElement("circle", {
    cx: "12",
    cy: "7",
    r: "4"
  })),
  search: /*#__PURE__*/React.createElement("svg", {
    width: "16",
    height: "16",
    viewBox: "0 0 24 24",
    fill: "none",
    stroke: "currentColor",
    strokeWidth: "2"
  }, /*#__PURE__*/React.createElement("circle", {
    cx: "11",
    cy: "11",
    r: "7"
  }), /*#__PURE__*/React.createElement("line", {
    x1: "21",
    y1: "21",
    x2: "16.65",
    y2: "16.65"
  })),
  bell: /*#__PURE__*/React.createElement("svg", {
    width: "18",
    height: "18",
    viewBox: "0 0 24 24",
    fill: "none",
    stroke: "currentColor",
    strokeWidth: "2"
  }, /*#__PURE__*/React.createElement("path", {
    d: "M18 8a6 6 0 1 0-12 0c0 7-3 9-3 9h18s-3-2-3-9"
  }), /*#__PURE__*/React.createElement("path", {
    d: "M13.7 21a2 2 0 0 1-3.4 0"
  })),
  pin: /*#__PURE__*/React.createElement("svg", {
    width: "14",
    height: "14",
    viewBox: "0 0 24 24",
    fill: "currentColor"
  }, /*#__PURE__*/React.createElement("path", {
    d: "M12 2a7 7 0 0 1 7 7c0 5.25-7 13-7 13S5 14.25 5 9a7 7 0 0 1 7-7z"
  }))
};
function Sidebar({
  active = 'overview'
}) {
  const items = [{
    id: 'overview',
    label: 'Overview',
    icon: OpsIcon.grid
  }, {
    id: 'kiosks',
    label: 'Kiosks',
    icon: OpsIcon.kiosk,
    count: 23
  }, {
    id: 'alerts',
    label: 'Alerts',
    icon: OpsIcon.alert,
    count: 3,
    danger: true
  }, {
    id: 'filters',
    label: 'Filter cycles',
    icon: OpsIcon.filter
  }, {
    id: 'revenue',
    label: 'Revenue',
    icon: OpsIcon.cash
  }, {
    id: 'team',
    label: 'Team',
    icon: OpsIcon.user
  }];
  return /*#__PURE__*/React.createElement("aside", {
    style: {
      width: 240,
      background: '#fff',
      borderRight: '1px solid var(--border-cool)',
      height: '100%',
      display: 'flex',
      flexDirection: 'column',
      flexShrink: 0
    }
  }, /*#__PURE__*/React.createElement("div", {
    style: {
      padding: '18px 20px',
      display: 'flex',
      alignItems: 'center',
      gap: 10,
      borderBottom: '1px solid var(--border-cool)'
    }
  }, OpsIcon.logo, /*#__PURE__*/React.createElement("div", null, /*#__PURE__*/React.createElement("div", {
    style: {
      fontWeight: 800,
      fontSize: 15,
      letterSpacing: '-0.02em',
      lineHeight: 1
    }
  }, "Drovio"), /*#__PURE__*/React.createElement("div", {
    style: {
      fontSize: 10,
      color: 'var(--fg-3)',
      letterSpacing: '.08em',
      textTransform: 'uppercase',
      marginTop: 2
    }
  }, "Ops Console"))), /*#__PURE__*/React.createElement("nav", {
    style: {
      padding: '10px 8px',
      flex: 1,
      display: 'flex',
      flexDirection: 'column',
      gap: 2
    }
  }, items.map(it => {
    const a = it.id === active;
    return /*#__PURE__*/React.createElement("button", {
      key: it.id,
      style: {
        display: 'flex',
        alignItems: 'center',
        gap: 12,
        padding: '9px 12px',
        borderRadius: 10,
        border: 'none',
        cursor: 'pointer',
        background: a ? 'var(--coral-50)' : 'transparent',
        color: a ? 'var(--brand-primary-ink)' : 'var(--fg-2)',
        fontWeight: a ? 700 : 500,
        fontSize: 14,
        textAlign: 'left',
        width: '100%'
      }
    }, /*#__PURE__*/React.createElement("span", {
      style: {
        color: a ? 'var(--brand-primary)' : 'var(--fg-3)'
      }
    }, it.icon), /*#__PURE__*/React.createElement("span", {
      style: {
        flex: 1
      }
    }, it.label), it.count != null && /*#__PURE__*/React.createElement("span", {
      style: {
        fontSize: 11,
        fontWeight: 700,
        padding: '2px 7px',
        borderRadius: 99,
        background: it.danger ? 'var(--status-danger-bg)' : 'var(--ink-50)',
        color: it.danger ? 'var(--status-danger)' : 'var(--fg-3)'
      }
    }, it.count));
  })), /*#__PURE__*/React.createElement("div", {
    style: {
      padding: 14,
      borderTop: '1px solid var(--border-cool)',
      display: 'flex',
      alignItems: 'center',
      gap: 10
    }
  }, /*#__PURE__*/React.createElement("div", {
    style: {
      width: 34,
      height: 34,
      borderRadius: '50%',
      background: 'var(--teal-100)',
      color: 'var(--brand-secondary)',
      display: 'grid',
      placeItems: 'center',
      fontWeight: 800,
      fontSize: 13
    }
  }, "JT"), /*#__PURE__*/React.createElement("div", {
    style: {
      flex: 1,
      minWidth: 0
    }
  }, /*#__PURE__*/React.createElement("div", {
    style: {
      fontSize: 13,
      fontWeight: 700,
      whiteSpace: 'nowrap',
      overflow: 'hidden',
      textOverflow: 'ellipsis'
    }
  }, "Jirayu T."), /*#__PURE__*/React.createElement("div", {
    style: {
      fontSize: 11,
      color: 'var(--fg-3)'
    }
  }, "Ops - Bangkok"))));
}
function TopBar() {
  return /*#__PURE__*/React.createElement("header", {
    style: {
      height: 62,
      padding: '0 28px',
      display: 'flex',
      alignItems: 'center',
      gap: 18,
      borderBottom: '1px solid var(--border-cool)',
      background: '#fff'
    }
  }, /*#__PURE__*/React.createElement("div", null, /*#__PURE__*/React.createElement("div", {
    style: {
      fontSize: 11,
      color: 'var(--fg-3)',
      fontWeight: 600,
      letterSpacing: '.06em',
      textTransform: 'uppercase'
    }
  }, "Tuesday - Apr 26"), /*#__PURE__*/React.createElement("h1", {
    style: {
      margin: 0,
      fontSize: 20,
      fontWeight: 800,
      letterSpacing: '-0.02em'
    }
  }, "Fleet overview")), /*#__PURE__*/React.createElement("div", {
    style: {
      flex: 1
    }
  }), /*#__PURE__*/React.createElement("div", {
    style: {
      width: 280
    }
  }, /*#__PURE__*/React.createElement("div", {
    style: {
      display: 'flex',
      alignItems: 'center',
      gap: 10,
      padding: '9px 14px',
      background: 'var(--bg-app)',
      borderRadius: 10,
      color: 'var(--fg-3)',
      whiteSpace: 'nowrap'
    }
  }, OpsIcon.search, /*#__PURE__*/React.createElement("span", {
    style: {
      fontSize: 13
    }
  }, "Search kiosk, ID..."))), /*#__PURE__*/React.createElement("span", {
    style: {
      fontSize: 12,
      fontWeight: 600,
      color: 'var(--status-success)',
      display: 'flex',
      alignItems: 'center',
      gap: 6,
      whiteSpace: 'nowrap'
    }
  }, /*#__PURE__*/React.createElement("span", {
    style: {
      width: 7,
      height: 7,
      borderRadius: '50%',
      background: 'var(--status-success)'
    }
  }), "23 online"), /*#__PURE__*/React.createElement("button", {
    style: {
      border: 'none',
      background: 'var(--bg-app)',
      width: 36,
      height: 36,
      borderRadius: '50%',
      display: 'grid',
      placeItems: 'center',
      color: 'var(--fg-2)',
      cursor: 'pointer'
    }
  }, OpsIcon.bell));
}
function KPI({
  label,
  value,
  unit,
  delta,
  deltaTone = 'positive',
  spark
}) {
  const tone = deltaTone === 'positive' ? 'var(--status-success)' : deltaTone === 'warning' ? 'var(--status-warning)' : 'var(--status-danger)';
  return /*#__PURE__*/React.createElement("div", {
    style: {
      background: '#fff',
      border: '1px solid var(--border-cool)',
      borderRadius: 14,
      padding: '16px 18px',
      display: 'flex',
      flexDirection: 'column',
      gap: 10
    }
  }, /*#__PURE__*/React.createElement("div", {
    style: {
      fontSize: 11,
      fontWeight: 700,
      letterSpacing: '.08em',
      textTransform: 'uppercase',
      color: 'var(--fg-3)'
    }
  }, label), /*#__PURE__*/React.createElement("div", {
    style: {
      display: 'flex',
      alignItems: 'baseline',
      gap: 6
    }
  }, /*#__PURE__*/React.createElement("span", {
    style: {
      fontFamily: 'var(--font-display)',
      fontWeight: 800,
      fontSize: 32,
      letterSpacing: '-0.02em',
      fontVariantNumeric: 'tabular-nums'
    }
  }, value), unit && /*#__PURE__*/React.createElement("span", {
    style: {
      fontSize: 13,
      color: 'var(--fg-3)'
    }
  }, unit)), /*#__PURE__*/React.createElement("div", {
    style: {
      display: 'flex',
      alignItems: 'center',
      gap: 10,
      justifyContent: 'space-between'
    }
  }, /*#__PURE__*/React.createElement("span", {
    style: {
      fontSize: 12,
      color: tone,
      fontWeight: 600
    }
  }, delta), spark && /*#__PURE__*/React.createElement(Sparkline, {
    data: spark,
    color: tone
  })));
}
function Sparkline({
  data,
  color = 'var(--brand-primary)'
}) {
  const w = 72,
    h = 24;
  const max = Math.max(...data),
    min = Math.min(...data);
  const pts = data.map((v, i) => [i / (data.length - 1) * w, h - (v - min) / Math.max(1, max - min) * h]);
  const d = pts.map((p, i) => (i ? 'L' : 'M') + p[0].toFixed(1) + ',' + p[1].toFixed(1)).join(' ');
  return /*#__PURE__*/React.createElement("svg", {
    width: w,
    height: h
  }, /*#__PURE__*/React.createElement("path", {
    d: d,
    fill: "none",
    stroke: color,
    strokeWidth: "2",
    strokeLinecap: "round",
    strokeLinejoin: "round"
  }));
}
function FleetMap() {
  // schematic of a Bangkok-shaped area with kiosk pins
  const pins = [{
    x: 32,
    y: 38,
    s: 'ok'
  }, {
    x: 42,
    y: 30,
    s: 'ok'
  }, {
    x: 55,
    y: 25,
    s: 'ok'
  }, {
    x: 65,
    y: 32,
    s: 'warn'
  }, {
    x: 48,
    y: 48,
    s: 'ok'
  }, {
    x: 58,
    y: 55,
    s: 'ok'
  }, {
    x: 38,
    y: 60,
    s: 'ok'
  }, {
    x: 72,
    y: 50,
    s: 'alert'
  }, {
    x: 50,
    y: 38,
    s: 'ok'
  }, {
    x: 65,
    y: 42,
    s: 'ok'
  }, {
    x: 30,
    y: 50,
    s: 'ok'
  }, {
    x: 80,
    y: 28,
    s: 'ok'
  }, {
    x: 25,
    y: 25,
    s: 'ok'
  }, {
    x: 75,
    y: 65,
    s: 'warn'
  }, {
    x: 60,
    y: 70,
    s: 'ok'
  }];
  const color = s => s === 'alert' ? 'var(--status-danger)' : s === 'warn' ? 'var(--status-warning)' : 'var(--status-success)';
  return /*#__PURE__*/React.createElement("div", {
    style: {
      flex: 1,
      background: '#fff',
      border: '1px solid var(--border-cool)',
      borderRadius: 14,
      padding: 18,
      position: 'relative',
      overflow: 'hidden',
      minHeight: 0
    }
  }, /*#__PURE__*/React.createElement("div", {
    style: {
      display: 'flex',
      alignItems: 'baseline',
      justifyContent: 'space-between'
    }
  }, /*#__PURE__*/React.createElement("div", null, /*#__PURE__*/React.createElement("div", {
    style: {
      fontSize: 11,
      fontWeight: 700,
      letterSpacing: '.08em',
      textTransform: 'uppercase',
      color: 'var(--fg-3)'
    }
  }, "Fleet - Bangkok"), /*#__PURE__*/React.createElement("h3", {
    style: {
      margin: '4px 0 0',
      fontSize: 18,
      letterSpacing: '-0.01em'
    }
  }, "23 kiosks - 18 zones")), /*#__PURE__*/React.createElement("div", {
    style: {
      display: 'flex',
      gap: 10,
      fontSize: 12,
      color: 'var(--fg-3)'
    }
  }, /*#__PURE__*/React.createElement("span", null, /*#__PURE__*/React.createElement("span", {
    style: {
      display: 'inline-block',
      width: 8,
      height: 8,
      borderRadius: '50%',
      background: 'var(--status-success)',
      marginRight: 5
    }
  }), "OK 20"), /*#__PURE__*/React.createElement("span", null, /*#__PURE__*/React.createElement("span", {
    style: {
      display: 'inline-block',
      width: 8,
      height: 8,
      borderRadius: '50%',
      background: 'var(--status-warning)',
      marginRight: 5
    }
  }), "Warn 2"), /*#__PURE__*/React.createElement("span", null, /*#__PURE__*/React.createElement("span", {
    style: {
      display: 'inline-block',
      width: 8,
      height: 8,
      borderRadius: '50%',
      background: 'var(--status-danger)',
      marginRight: 5
    }
  }), "Alert 1"))), /*#__PURE__*/React.createElement("div", {
    style: {
      position: 'relative',
      marginTop: 14,
      height: 'calc(100% - 50px)',
      background: 'linear-gradient(180deg,var(--teal-50) 0%,#fff 100%)',
      borderRadius: 10,
      overflow: 'hidden'
    }
  }, /*#__PURE__*/React.createElement("svg", {
    width: "100%",
    height: "100%",
    viewBox: "0 0 100 80",
    preserveAspectRatio: "none",
    style: {
      position: 'absolute',
      inset: 0
    }
  }, /*#__PURE__*/React.createElement("path", {
    d: "M10,20 Q15,10 30,15 Q50,8 65,12 Q85,15 88,28 Q92,42 85,55 Q78,68 60,72 Q40,75 25,70 Q10,62 8,48 Q6,32 10,20 Z",
    fill: "#FFF8F0",
    stroke: "#ECE3D2",
    strokeWidth: ".5"
  }), /*#__PURE__*/React.createElement("path", {
    d: "M20,40 Q35,38 45,45 Q60,52 75,46",
    stroke: "var(--teal-200)",
    strokeWidth: ".6",
    fill: "none",
    strokeDasharray: "1.2 1.2"
  })), pins.map((p, i) => /*#__PURE__*/React.createElement("div", {
    key: i,
    style: {
      position: 'absolute',
      left: `${p.x}%`,
      top: `${p.y}%`,
      transform: 'translate(-50%,-100%)',
      color: color(p.s),
      filter: 'drop-shadow(0 2px 4px rgba(0,0,0,.15))'
    }
  }, OpsIcon.pin)), /*#__PURE__*/React.createElement("div", {
    style: {
      position: 'absolute',
      left: '72%',
      top: '50%',
      transform: 'translate(-110%,-100%)',
      background: '#fff',
      borderRadius: 10,
      boxShadow: 'var(--shadow-md)',
      padding: '8px 12px',
      border: '1px solid var(--status-danger-bg)'
    }
  }, /*#__PURE__*/React.createElement("div", {
    style: {
      fontSize: 11,
      fontWeight: 700,
      color: 'var(--status-danger)'
    }
  }, " P1 fault"), /*#__PURE__*/React.createElement("div", {
    style: {
      fontSize: 13,
      fontWeight: 700,
      marginTop: 1
    }
  }, "DRV-0014 - Asok"), /*#__PURE__*/React.createElement("div", {
    style: {
      fontSize: 11,
      color: 'var(--fg-3)'
    }
  }, "RO pump - 12 min ago"))));
}
function KioskTable() {
  const rows = [{
    id: 'DRV-0023',
    name: 'Sukhumvit 23 - Lobby',
    today: '142 L',
    filter: 87,
    status: 'ok',
    tds: 16,
    rev: 'THB 469'
  }, {
    id: 'DRV-0019',
    name: 'WeWork T-One',
    today: '118 L',
    filter: 64,
    status: 'ok',
    tds: 18,
    rev: 'THB 389'
  }, {
    id: 'DRV-0014',
    name: 'Asok BTS - Exit 3',
    today: '62 L',
    filter: 21,
    status: 'alert',
    tds: 24,
    rev: 'THB 204'
  }, {
    id: 'DRV-0031',
    name: 'Jetts Phrom Phong',
    today: '104 L',
    filter: 78,
    status: 'ok',
    tds: 22,
    rev: 'THB 343'
  }, {
    id: 'DRV-0042',
    name: 'Lasalle Residences',
    today: '88 L',
    filter: 42,
    status: 'warn',
    tds: 20,
    rev: 'THB 290'
  }];
  const dot = s => s === 'alert' ? 'var(--status-danger)' : s === 'warn' ? 'var(--status-warning)' : 'var(--status-success)';
  const filterTone = f => f < 25 ? 'var(--status-danger)' : f < 50 ? 'var(--status-warning)' : 'var(--status-success)';
  return /*#__PURE__*/React.createElement("div", {
    style: {
      background: '#fff',
      border: '1px solid var(--border-cool)',
      borderRadius: 14,
      overflow: 'hidden'
    }
  }, /*#__PURE__*/React.createElement("div", {
    style: {
      padding: '14px 18px',
      display: 'flex',
      alignItems: 'center',
      justifyContent: 'space-between',
      borderBottom: '1px solid var(--border-cool)'
    }
  }, /*#__PURE__*/React.createElement("h3", {
    style: {
      margin: 0,
      fontSize: 15,
      fontWeight: 700,
      letterSpacing: '-0.01em'
    }
  }, "Top kiosks today"), /*#__PURE__*/React.createElement("span", {
    style: {
      fontSize: 12,
      color: 'var(--brand-primary)',
      fontWeight: 600
    }
  }, "View all 23 ->")), /*#__PURE__*/React.createElement("table", {
    style: {
      width: '100%',
      borderCollapse: 'collapse',
      fontSize: 13
    }
  }, /*#__PURE__*/React.createElement("thead", null, /*#__PURE__*/React.createElement("tr", {
    style: {
      color: 'var(--fg-3)',
      fontSize: 11,
      letterSpacing: '.06em',
      textTransform: 'uppercase'
    }
  }, ['Kiosk', 'Today', 'Filter', 'TDS', 'Revenue', ''].map(h => /*#__PURE__*/React.createElement("th", {
    key: h,
    style: {
      textAlign: 'left',
      padding: '10px 18px',
      fontWeight: 700,
      borderBottom: '1px solid var(--border-cool)'
    }
  }, h)))), /*#__PURE__*/React.createElement("tbody", null, rows.map(r => /*#__PURE__*/React.createElement("tr", {
    key: r.id,
    style: {
      borderBottom: '1px solid var(--border-cool)'
    }
  }, /*#__PURE__*/React.createElement("td", {
    style: {
      padding: '12px 18px'
    }
  }, /*#__PURE__*/React.createElement("div", {
    style: {
      display: 'flex',
      alignItems: 'center',
      gap: 10
    }
  }, /*#__PURE__*/React.createElement("span", {
    style: {
      width: 8,
      height: 8,
      borderRadius: '50%',
      background: dot(r.status),
      flexShrink: 0
    }
  }), /*#__PURE__*/React.createElement("div", {
    style: {
      lineHeight: 1.3
    }
  }, /*#__PURE__*/React.createElement("div", {
    style: {
      fontWeight: 700,
      color: 'var(--fg-1)'
    }
  }, r.name), /*#__PURE__*/React.createElement("div", {
    style: {
      fontFamily: 'var(--font-mono)',
      fontSize: 11,
      color: 'var(--fg-3)',
      marginTop: 2
    }
  }, r.id)))), /*#__PURE__*/React.createElement("td", {
    style: {
      padding: '12px 18px',
      fontFamily: 'var(--font-display)',
      fontWeight: 700,
      fontVariantNumeric: 'tabular-nums'
    }
  }, r.today), /*#__PURE__*/React.createElement("td", {
    style: {
      padding: '12px 18px',
      minWidth: 130
    }
  }, /*#__PURE__*/React.createElement("div", {
    style: {
      display: 'flex',
      alignItems: 'center',
      gap: 8
    }
  }, /*#__PURE__*/React.createElement("div", {
    style: {
      flex: 1,
      height: 6,
      borderRadius: 99,
      background: 'var(--ink-50)',
      overflow: 'hidden'
    }
  }, /*#__PURE__*/React.createElement("div", {
    style: {
      width: `${r.filter}%`,
      height: '100%',
      background: filterTone(r.filter)
    }
  })), /*#__PURE__*/React.createElement("span", {
    style: {
      fontFamily: 'var(--font-mono)',
      fontSize: 12,
      color: filterTone(r.filter),
      fontWeight: 600,
      minWidth: 32,
      textAlign: 'right'
    }
  }, r.filter, "%"))), /*#__PURE__*/React.createElement("td", {
    style: {
      padding: '12px 18px',
      fontFamily: 'var(--font-mono)',
      color: 'var(--brand-secondary)',
      fontWeight: 600
    }
  }, r.tds, " ppm"), /*#__PURE__*/React.createElement("td", {
    style: {
      padding: '12px 18px',
      fontFamily: 'var(--font-display)',
      fontWeight: 700,
      fontVariantNumeric: 'tabular-nums'
    }
  }, r.rev), /*#__PURE__*/React.createElement("td", {
    style: {
      padding: '12px 18px',
      color: 'var(--fg-3)'
    }
  }))))));
}
function AlertList() {
  const items = [{
    sev: 'P1',
    title: 'RO pump fault',
    kiosk: 'DRV-0014 - Asok',
    time: '12 min ago',
    tone: 'danger',
    eta: '30 min response'
  }, {
    sev: 'P2',
    title: 'Filter at 21% - replace',
    kiosk: 'DRV-0014 - Asok',
    time: '1 h ago',
    tone: 'warning',
    eta: 'Schedule next visit'
  }, {
    sev: 'P2',
    title: 'Filter at 42% - plan',
    kiosk: 'DRV-0042 - Lasalle',
    time: 'today',
    tone: 'warning',
    eta: 'Within 7 days'
  }];
  const tone = t => t === 'danger' ? {
    bg: 'var(--status-danger-bg)',
    c: 'var(--status-danger)'
  } : {
    bg: 'var(--status-warning-bg)',
    c: '#7A5310'
  };
  return /*#__PURE__*/React.createElement("div", {
    style: {
      background: '#fff',
      border: '1px solid var(--border-cool)',
      borderRadius: 14,
      overflow: 'hidden'
    }
  }, /*#__PURE__*/React.createElement("div", {
    style: {
      padding: '14px 18px',
      display: 'flex',
      alignItems: 'center',
      justifyContent: 'space-between',
      borderBottom: '1px solid var(--border-cool)'
    }
  }, /*#__PURE__*/React.createElement("h3", {
    style: {
      margin: 0,
      fontSize: 15,
      fontWeight: 700,
      letterSpacing: '-0.01em'
    }
  }, "Active alerts - 3"), /*#__PURE__*/React.createElement("span", {
    style: {
      fontSize: 12,
      color: 'var(--brand-primary)',
      fontWeight: 600
    }
  }, "All ->")), items.map((a, i) => {
    const t = tone(a.tone);
    return /*#__PURE__*/React.createElement("div", {
      key: i,
      style: {
        padding: '12px 18px',
        borderBottom: i < items.length - 1 ? '1px solid var(--border-cool)' : 'none',
        display: 'flex',
        gap: 12,
        alignItems: 'flex-start'
      }
    }, /*#__PURE__*/React.createElement("span", {
      style: {
        fontSize: 11,
        fontWeight: 800,
        padding: '3px 7px',
        borderRadius: 6,
        background: t.bg,
        color: t.c,
        fontFamily: 'var(--font-mono)'
      }
    }, a.sev), /*#__PURE__*/React.createElement("div", {
      style: {
        flex: 1,
        minWidth: 0
      }
    }, /*#__PURE__*/React.createElement("div", {
      style: {
        fontSize: 14,
        fontWeight: 700,
        color: 'var(--fg-1)'
      }
    }, a.title), /*#__PURE__*/React.createElement("div", {
      style: {
        fontSize: 12,
        color: 'var(--fg-3)',
        marginTop: 2
      }
    }, a.kiosk, " - ", a.time), /*#__PURE__*/React.createElement("div", {
      style: {
        fontSize: 11,
        color: t.c,
        marginTop: 6,
        fontWeight: 600
      }
    }, "-> ", a.eta)));
  }));
}
window.DrovioOps = {
  Sidebar,
  TopBar,
  KPI,
  Sparkline,
  FleetMap,
  KioskTable,
  AlertList
};
})(); } catch (e) { __ds_ns.__errors.push({ path: "ui_kits/operator_dashboard/Components.jsx", error: String((e && e.message) || e) }); }

// ui_kits/operator_dashboard/Dashboard.jsx
try { (() => {
// Drovio operator dashboard -- layout
const {
  Sidebar,
  TopBar,
  KPI,
  FleetMap,
  KioskTable,
  AlertList
} = window.DrovioOps;
function Dashboard() {
  return /*#__PURE__*/React.createElement("div", {
    style: {
      display: 'flex',
      height: '100%',
      background: 'var(--bg-app)',
      color: 'var(--fg-1)',
      fontFamily: 'var(--font-sans)'
    }
  }, /*#__PURE__*/React.createElement(Sidebar, {
    active: "overview"
  }), /*#__PURE__*/React.createElement("main", {
    style: {
      flex: 1,
      display: 'flex',
      flexDirection: 'column',
      minWidth: 0
    }
  }, /*#__PURE__*/React.createElement(TopBar, null), /*#__PURE__*/React.createElement("div", {
    style: {
      flex: 1,
      padding: 24,
      display: 'grid',
      gridTemplateColumns: '1fr 1fr 1fr 1fr',
      gridTemplateRows: 'auto 1fr auto',
      gap: 16,
      minHeight: 0,
      overflow: 'hidden'
    }
  }, /*#__PURE__*/React.createElement(KPI, {
    label: "Active kiosks",
    value: "23",
    unit: "/ 23",
    delta: "^ 2 this week",
    spark: [18, 18, 19, 20, 20, 22, 23]
  }), /*#__PURE__*/React.createElement(KPI, {
    label: "Litres dispensed - today",
    value: "2,843",
    unit: "L",
    delta: "^ 8.4% vs yesterday",
    spark: [2400, 2510, 2620, 2580, 2710, 2780, 2843]
  }), /*#__PURE__*/React.createElement(KPI, {
    label: "Revenue - today",
    value: "THB 9,420",
    delta: "^ 6.1% vs yesterday",
    spark: [8400, 8600, 8500, 8800, 9100, 9300, 9420]
  }), /*#__PURE__*/React.createElement(KPI, {
    label: "P1 response time",
    value: "22",
    unit: "min - target 30",
    delta: "Within SLA",
    deltaTone: "positive",
    spark: [28, 24, 25, 22, 21, 23, 22]
  }), /*#__PURE__*/React.createElement("div", {
    style: {
      gridColumn: 'span 3',
      gridRow: 'span 2',
      display: 'flex',
      minHeight: 0
    }
  }, /*#__PURE__*/React.createElement(FleetMap, null)), /*#__PURE__*/React.createElement("div", {
    style: {
      gridColumn: 'span 1',
      gridRow: 'span 2',
      minHeight: 0,
      overflow: 'auto'
    }
  }, /*#__PURE__*/React.createElement(AlertList, null)), /*#__PURE__*/React.createElement("div", {
    style: {
      gridColumn: 'span 4'
    }
  }, /*#__PURE__*/React.createElement(KioskTable, null)))));
}
window.DrovioDashboard = Dashboard;
})(); } catch (e) { __ds_ns.__errors.push({ path: "ui_kits/operator_dashboard/Dashboard.jsx", error: String((e && e.message) || e) }); }

})();
