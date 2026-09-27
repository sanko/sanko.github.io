(function() {
  function init() {
    const FONTS = [
      { name: 'Inter', family: 'Inter, sans-serif' },
      { name: 'IBM Plex Serif', family: "'IBM Plex Serif', serif" },
      { name: 'IBM Plex Mono', family: "'IBM Plex Mono', monospace" },
      { name: 'Space Grotesk', family: "'Space Grotesk', sans-serif" },
      { name: 'Playfair Display', family: "'Playfair Display', serif" },
      { name: 'DM Sans', family: "'DM Sans', sans-serif" },
      { name: 'Fraunces', family: "'Fraunces', serif" },
      { name: 'Outfit', family: "'Outfit', sans-serif" },
      { name: 'Anton', family: "'Anton', sans-serif" },
      { name: 'Bebas Neue', family: "'Bebas Neue', sans-serif" },
      { name: 'Sora', family: "'Sora', sans-serif" },
      { name: 'Epilogue', family: "'Epilogue', sans-serif" },
      { name: 'Josefin Sans', family: "'Josefin Sans', sans-serif" },
      { name: 'Oswald', family: "'Oswald', sans-serif" },
      { name: 'Raleway', family: "'Raleway', sans-serif" },
      { name: 'Montserrat', family: "'Montserrat', sans-serif" },
      { name: 'Open Sans', family: "'Open Sans', sans-serif" },
      { name: 'Lato', family: "'Lato', sans-serif" },
      { name: 'Roboto', family: "'Roboto', sans-serif" },
      { name: 'Nunito', family: "'Nunito', sans-serif" },
      { name: 'Poppins', family: "'Poppins', sans-serif" },
      { name: 'Quicksand', family: "'Quicksand', sans-serif" },
      { name: 'Work Sans', family: "'Work Sans', sans-serif" },
      { name: 'Manrope', family: "'Manrope', sans-serif" },
      { name: 'Figtree', family: "'Figtree', sans-serif" },
      { name: 'Cardo', family: "'Cardo', serif" },
      { name: 'Cormorant Garamond', family: "'Cormorant Garamond', serif" },
      { name: 'EB Garamond', family: "'EB Garamond', serif" },
      { name: 'Spectral', family: "'Spectral', serif" },
      { name: 'Source Serif 4', family: "'Source Serif 4', serif" },
      { name: 'Literata', family: "'Literata', serif" },
      { name: 'Newsreader', family: "'Newsreader', serif" },
      { name: 'Red Hat Display', family: "'Red Hat Display', sans-serif" },
      { name: 'Be Vietnam Pro', family: "'Be Vietnam Pro', sans-serif" },
      { name: 'Archivo', family: "'Archivo', sans-serif" },
      { name: 'Barlow', family: "'Barlow', sans-serif" },
      { name: 'Karla', family: "'Karla', sans-serif" },
      { name: 'Public Sans', family: "'Public Sans', sans-serif" },
      { name: 'Chivo', family: "'Chivo', sans-serif" },
      { name: 'Hepta Slab', family: "'Hepta Slab', serif" },
      { name: 'Rosario', family: "'Rosario', sans-serif" },
      { name: 'Domine', family: "'Domine', serif" },
      { name: 'Zilla Slab', family: "'Zilla Slab', serif" },
      { name: 'Cabin', family: "'Cabin', sans-serif" },
      { name: 'Asap', family: "'Asap', sans-serif" },
      { name: 'Maven Pro', family: "'Maven Pro', sans-serif" },
      { name: 'Libre Franklin', family: "'Libre Franklin', sans-serif" },
      { name: 'Rubik', family: "'Rubik', sans-serif" },
      { name: 'Plus Jakarta Sans', family: "'Plus Jakarta Sans', sans-serif" },
      { name: 'DM Serif Display', family: "'DM Serif Display', serif" }
    ];

    const PRELOADED = new Set(['Inter', 'IBM Plex Serif', 'IBM Plex Mono', 'Space Grotesk', 'Playfair Display', 'DM Sans', 'Fraunces', 'Outfit', 'Anton', 'Bebas Neue']);
    const loadedFonts = new Set(PRELOADED);

    const select = document.getElementById('fontSelect');
    const colorPicker = document.getElementById('colorPicker');
    const colorHex = document.getElementById('colorHex');
    const toggle = document.getElementById('settingsToggle');
    const panel = document.getElementById('settingsPanel');
    const root = document.documentElement;
    const mainForm = document.getElementById('mainForm');

    //
    function updateThemeColorMeta(color) {
      // Update the CSS variable on <html>
      root.style.setProperty('--primary', color);

      // Update inline background-color on <html> (overrides the Anti-FOUC head style in real-time)
      root.style.backgroundColor = color;

      // Update top fixed nav bar for mobile WebKit status bar sampling.
      // Keep it nearly opaque (matching the CSS color-mix) so content scrolling
      // underneath can't shift the bar to a different shade of the accent.
      const nav = document.querySelector('.swiss-nav');
      if (nav) {
        const [r, g, b] = parseHex(color);
        nav.style.backgroundColor = 'rgba(' + r + ', ' + g + ', ' + b + ', 0.9)';
      }

      // Force Mobile Chrome / Android theme-color meta tag refresh
      let meta = document.getElementById('metaThemeColor');
      if (meta) meta.remove();
      meta = document.createElement('meta');
      meta.id = 'metaThemeColor';
      meta.name = 'theme-color';
      meta.content = color;
      document.head.appendChild(meta);

      giscusAccent = color;
      pushGiscusTheme();

      updateFavicon(color);
    }

    // Choose a readable foreground for the favicon mark: dark on light
    // backgrounds, light on dark — mirroring the page's contrast treatment.
    function computeContrastHex(hex) {
      const [r, g, b] = parseHex(hex);
      const luminance = (0.299 * r + 0.587 * g + 0.114 * b) / 255;
      return luminance > 0.5 ? '#111111' : '#FAFAFA';
    }

    function faviconUrl(color) {
      const fg = computeContrastHex(color);
      const svg =
        '<svg xmlns="http://www.w3.org/2000/svg" viewBox="0 0 64 64">' +
        '<rect width="64" height="64" fill="' + color + '"/>' +
        '<text x="32" y="45" font-family="Arial,Helvetica,sans-serif" font-size="34" font-weight="900" text-anchor="middle" fill="' + fg + '">SR</text>' +
        '</svg>';
      return 'data:image/svg+xml,' + encodeURIComponent(svg);
    }

    // Style the favicon with the same background as the page theme.
    function updateFavicon(color) {
      // Replacing (not just re-setting href) the favicon link is what reliably
      // forces Chrome/Firefox to re-render a data:-URL SVG favicon on the fly.
      document.querySelectorAll('link[rel~="icon"]').forEach(l => l.remove());
      const link = document.createElement('link');
      link.rel = 'icon';
      link.type = 'image/svg+xml';
      link.href = faviconUrl(color);
      document.head.appendChild(link);
    }

    // Live giscus theming: the widget iframe can't read our --primary, so we
    // push an accent-tinted theme (data URL) into it via postMessage setConfig.
    const GISCUS_THEME_URL = 'https://sankorobinson.com/giscus-theme.css';
    let giscusAccent = null;
    let giscusFrame = null;

    function parseHex(hex) {
      const m = String(hex || '').replace('#', '').trim();
      if (m.length === 3) return [parseInt(m[0] + m[0], 16), parseInt(m[1] + m[1], 16), parseInt(m[2] + m[2], 16)];
      if (m.length === 6) return [parseInt(m.slice(0, 2), 16), parseInt(m.slice(2, 4), 16), parseInt(m.slice(4, 6), 16)];
      return [218, 41, 28];
    }

    function giscusThemeUrl(accent) {
      const [r, g, b] = parseHex(accent);
      const css =
        '@import url("' + GISCUS_THEME_URL + '");' +
        'main{' +
        '--color-accent-fg:' + accent + ';' +
        '--color-accent-emphasis:' + accent + ';' +
        '--color-accent-muted:rgba(' + r + ',' + g + ',' + b + ',0.4);' +
        '--color-accent-subtle:rgba(' + r + ',' + g + ',' + b + ',0.1);' +
        '--color-btn-primary-bg:' + accent + ';' +
        '--color-btn-primary-hover-bg:color-mix(in srgb,' + accent + ' 85%,#000);' +
        '--color-btn-primary-selected-bg:' + accent + '}';
      return 'data:text/css;charset=utf-8,' + encodeURIComponent(css);
    }

    function pushGiscusTheme() {
      if (!giscusFrame || !giscusAccent) return;
      try {
        giscusFrame.contentWindow.postMessage(
          { giscus: { setConfig: { theme: giscusThemeUrl(giscusAccent) } } },
          '*'
        );
      } catch (e) {}
    }

    function watchGiscus() {
      let observer = null;
      const find = () => {
        const frame = document.querySelector('iframe.giscus-frame');
        if (!frame) return false;
        if (frame !== giscusFrame) {
          giscusFrame = frame;
          frame.addEventListener('load', pushGiscusTheme);
          pushGiscusTheme();
          setTimeout(pushGiscusTheme, 1000);
          setTimeout(pushGiscusTheme, 3000);
        }
        if (observer) observer.disconnect();
        return true;
      };
      if (find()) return;
      if (typeof MutationObserver === 'undefined') return;
      observer = new MutationObserver(find);
      observer.observe(document.body, { childList: true, subtree: true });
    }

    // URL Linkability & State Management (Index.html only)
    function syncUrlState() {
      if (!mainForm) return;
      const params = new URLSearchParams(window.location.search);
      const urlTags = params.get('tags');
      if (urlTags) {
        urlTags.split(',').forEach(tag => {
          const cb = document.getElementById('tag-' + tag);
          if (cb) cb.checked = true;
        });
      }
      const view = params.get('view');
      if (view === 'articles') {
        const viewArticlesBtn = document.getElementById('view-articles');
        if (viewArticlesBtn) viewArticlesBtn.checked = true;
      } else {
        const viewProjBtn = document.getElementById('view-projects');
        if (viewProjBtn) viewProjBtn.checked = true;
      }
    }

    // Restore a shared scroll/anchored position (?...#scroll=48% or ?...#proj-name=48%).
    // Anchors win when the target element exists; the trailing percentage is the
    // fallback for when it doesn't (e.g. hidden by filters, or no element at all).
    // Legacy pixel form (?...#scroll=1234) is still honored.
    function restoreScroll() {
      const h = window.location.hash;
      const elMatch = h.match(/^#([\w.-]+)=(\d+(?:\.\d+)?)%$/);
      const sMatch = h.match(/^#scroll=(\d+(?:\.\d+)?)%?$/);
      if (!elMatch && !sMatch) return;
      let targetEl = null;
      let pct = null;
      let legacyPx = null;
      if (elMatch) {
        // Element anchor, e.g. #proj-foo-pm=48%: jump to the element when it
        // exists, otherwise fall back to the trapped percentage.
        pct = parseFloat(elMatch[2]) / 100;
        targetEl = document.getElementById(elMatch[1]) || null;
      } else if (sMatch) {
        pct = sMatch[1].indexOf('%') === -1 ? null : parseFloat(sMatch[1]) / 100;
        if (pct === null) legacyPx = parseInt(sMatch[1], 10);
      }
      const max = () => Math.max(0, document.documentElement.scrollHeight - window.innerHeight);
      const clamp = (y) => Math.min(y, Math.max(0, document.documentElement.scrollHeight - window.innerHeight));
      const jump = () => {
        if (targetEl && targetEl.getClientRects().length && targetEl.getBoundingClientRect().height > 0) {
          targetEl.scrollIntoView({ block: 'start' });
          return;
        }
        const y = legacyPx !== null ? clamp(legacyPx) : Math.round((pct || 0) * max());
        window.scrollTo(0, clamp(y));
      };
      requestAnimationFrame(jump);
      window.addEventListener('load', jump);
      setTimeout(jump, 300);
      setTimeout(jump, 1200);
    }

    if (mainForm) {
      mainForm.addEventListener('change', () => {
        const activeTags = Array.from(document.querySelectorAll('.filter-cb:checked')).map(cb => cb.value);
        const activeViewEl = document.querySelector('.view-cb:checked');
        const activeView = activeViewEl ? activeViewEl.value : null;

        const newParams = new URLSearchParams();
        if (activeTags.length) newParams.set('tags', activeTags.join(','));
        if (activeView === 'articles') newParams.set('view', 'articles');

        const urlParams = new URLSearchParams(window.location.search);
        const colorParam = urlParams.get('color');
        if (colorParam) newParams.set('color', colorParam);
        const fontParam = urlParams.get('font');
        if (fontParam) newParams.set('font', fontParam);

        const newUrl = window.location.pathname + (newParams.toString() ? '?' + newParams.toString() : '') + (window.location.hash || '');
        window.history.replaceState({}, '', newUrl);
      });

      const clearBtn = document.getElementById('clearFiltersBtn');
      if (clearBtn) {
        clearBtn.addEventListener('click', (e) => {
          e.preventDefault();
          document.querySelectorAll('.filter-cb').forEach(cb => cb.checked = false);
          mainForm.dispatchEvent(new Event('change'));
        });
      }

      document.querySelectorAll('.view-label').forEach(lbl => {
        lbl.addEventListener('keydown', (e) => {
          if(e.key === 'Enter' || e.key === ' ') {
            e.preventDefault();
            const inputId = lbl.getAttribute('for');
            if (inputId) document.getElementById(inputId).checked = true;
            mainForm.dispatchEvent(new Event('change'));
          }
        });
      });

      // #repo tags on article rows act as filters. They are spans (not real
      // labels), so toggle the tag's checkbox manually.
      document.addEventListener('click', (e) => {
        const span = e.target.closest('.repo-filter[data-tag^="tag-"]');
        if (!span || !mainForm) return;
        e.preventDefault();
        e.stopPropagation();
        const cb = document.getElementById(span.getAttribute('data-tag'));
        if (cb) {
          cb.checked = !cb.checked;
          mainForm.dispatchEvent(new Event('change'));
        }
      });

      // "More articles…" on a project flips to the Article view with that
      // project's repo filter applied, without a full page reload.
      document.addEventListener('click', (e) => {
        const link = e.target.closest('.proj-articles-more');
        if (!link || !mainForm) return;
        e.preventDefault();
        const view = document.getElementById('view-articles');
        const cb = document.getElementById(link.getAttribute('data-tag'));
        if (view) view.checked = true;
        if (cb) cb.checked = true;
        mainForm.dispatchEvent(new Event('change'));
        const archive = document.querySelector('.archive-wrap');
        if (archive) archive.scrollIntoView({ behavior: 'smooth', block: 'start' });
      });

      syncUrlState();
    }

    restoreScroll();

    // Settings Panel Initialization
    if (select) {
      FONTS.forEach(f => {
        const opt = document.createElement('option');
        opt.value = f.family;
        opt.textContent = f.name;
        select.appendChild(opt);
      });
    }

    function ensureFontLoaded(family) {
      const font = FONTS.find(f => f.family === family);
      if (!font || loadedFonts.has(font.name)) return;
      loadedFonts.add(font.name);
      const link = document.createElement('link');
      link.rel = 'stylesheet';
      link.href = `https://fonts.googleapis.com/css2?family=${font.name.replace(/ /g,'+')}:wght@400;700;900&display=swap`;
      document.head.appendChild(link);
    }

    const savedFont = localStorage.getItem('swiss-font');
    const savedColor = localStorage.getItem('swiss-color');

    // Default accents used only while the visitor has not chosen a color.
    // Must match --primary-light / --primary-dark in sanko.css.
    const DEFAULT_LIGHT = '#FAFAFA';
    const DEFAULT_DARK = '#111111';

    if (savedFont && select) {
      select.value = savedFont;
      const fontObj = FONTS.find(f => f.family === savedFont);
      if (fontObj) loadedFonts.add(fontObj.name);
    }
    if (savedColor && colorPicker && colorHex) {
      colorPicker.value = savedColor;
      colorHex.textContent = savedColor.toUpperCase();
      updateThemeColorMeta(savedColor); // Ensures real-time sync on load
    }

    // With no saved accent, CSS --primary tracks the browser light/dark scheme
    // automatically; keep the mobile chrome meta tag in step.
    if (window.matchMedia) {
      const scheme = window.matchMedia('(prefers-color-scheme: dark)');
      const syncThemeMeta = () => {
        if (localStorage.getItem('swiss-color')) return;
        const meta = document.getElementById('metaThemeColor');
        const color = scheme.matches ? DEFAULT_DARK : DEFAULT_LIGHT;
        if (meta) meta.setAttribute('content', color);
        updateFavicon(color);
      };
      if (scheme.addEventListener) scheme.addEventListener('change', syncThemeMeta);
      else if (scheme.addListener) scheme.addListener(syncThemeMeta);
      syncThemeMeta();
    }

    // Event Listeners for Live Theme Changes
    const presets = document.querySelectorAll('.preset-btn');
    presets.forEach(btn => {
      btn.addEventListener('click', () => {
        const color = btn.getAttribute('data-color');
        if (colorPicker) colorPicker.value = color;
        if (colorHex) colorHex.textContent = color.toUpperCase();
        updateThemeColorMeta(color); // Real-time background & status bar update
        localStorage.setItem('swiss-color', color);
      });
    });

    if (select) {
      select.addEventListener('change', () => {
        const val = select.value;
        ensureFontLoaded(val);
        root.style.setProperty('--font', val);
        localStorage.setItem('swiss-font', val);
      });
    }

    if (colorPicker) {
      colorPicker.addEventListener('input', () => {
        const val = colorPicker.value;
        if (colorHex) colorHex.textContent = val.toUpperCase();
        updateThemeColorMeta(val); // Real-time scrubbing update
        localStorage.setItem('swiss-color', val);
      });
    }

    // Accessibility Panel Toggling
    function openPanel() {
      if (!panel || !toggle) return;
      panel.hidden = false;
      toggle.setAttribute('aria-expanded', 'true');
      requestAnimationFrame(() => panel.classList.add('open'));
    }

    function closePanel() {
      if (!panel || !toggle) return;
      panel.classList.remove('open');
      toggle.setAttribute('aria-expanded', 'false');
      panel.addEventListener('transitionend', () => { panel.hidden = true; }, { once: true });
    }

    if (toggle) {
      toggle.addEventListener('click', e => {
        e.stopPropagation();
        if (panel.hidden) openPanel();
        else closePanel();
      });
    }

    document.addEventListener('click', e => {
      if (panel && !panel.hidden && !panel.contains(e.target) && e.target !== toggle) {
        closePanel();
      }
    });

    document.addEventListener('keydown', e => {
      if (e.key === 'Escape' && panel && !panel.hidden) {
        closePanel();
      }
    });

    // Share / Copy-Link: builds a URL encoding the current theme + filters,
    // copies it to the clipboard, and lets the visitor pick what to include.
    const shareBtnEl = document.getElementById('shareLinkBtn');
    const sharePanelEl = document.getElementById('sharePanel');
    if (shareBtnEl && sharePanelEl) {
      const shareColorCb = document.getElementById('shareColor');
      const shareFontCb = document.getElementById('shareFont');
      const shareScrollCb = document.getElementById('shareScroll');
      const shareFiltersCb = document.getElementById('shareFilters');
      const shareFiltersRow = document.getElementById('shareFiltersRow');
      const shareUrlInput = document.getElementById('shareUrl');
      const shareCopyBtn = document.getElementById('shareCopyBtn');

      if (shareFiltersRow && !mainForm) shareFiltersRow.style.display = 'none';

      // Percentage through the scrollable document (0–100), 1 decimal place.
      function scrollPct() {
        const max = Math.max(0, document.documentElement.scrollHeight - window.innerHeight);
        const y = window.scrollY || window.pageYOffset || 0;
        if (max <= 0) return 0;
        return Math.round((y / max) * 1000) / 10;
      }

      // Best anchor-worthy element at the top of the viewport: an article header
      // on article pages, a project/article row on the homepage. Hidden rows
      // (zero height) are skipped so we never link to something out of view.
      function findAnchor() {
        const onArticle = !!document.querySelector('.post-content');
        const sel = onArticle
          ? '.post-content h2, .post-content h3'
          : '.article-row, .proj-row';
        const targetLine = (document.querySelector('.swiss-nav') ?
          document.querySelector('.swiss-nav').offsetHeight : 0) + 24;
        let best = null;
        let bestDist = Infinity;
        document.querySelectorAll(sel).forEach(el => {
          const r = el.getBoundingClientRect();
          if (r.height < 4) return;
          const dist = Math.abs(r.top - targetLine);
          if (dist < bestDist) { bestDist = dist; best = el; }
        });
        return best;
      }

      function composeShareUrl() {
        const params = new URLSearchParams();
        if (shareColorCb && shareColorCb.checked) {
          const c = localStorage.getItem('swiss-color');
          if (c) params.set('color', c.replace(/^#/, ''));
        }
        if (shareFontCb && shareFontCb.checked) {
          const f = localStorage.getItem('swiss-font');
          if (f) params.set('font', f.split(',')[0].replace(/['"]/g, '').trim());
        }
        if (shareFiltersCb && shareFiltersCb.checked && mainForm) {
          const tags = Array.from(document.querySelectorAll('.filter-cb:checked')).map(cb => cb.value);
          const viewEl = document.querySelector('.view-cb:checked');
          if (tags.length) params.set('tags', tags.join(','));
          if (viewEl && viewEl.value === 'articles') params.set('view', 'articles');
        }
        const qs = params.toString();
        let shareUrl = location.origin + location.pathname + (qs ? '?' + qs : '');
        if (shareScrollCb && shareScrollCb.checked) {
          const y = window.scrollY || window.pageYOffset || 0;
          if (y >= 8) {
            const pct = scrollPct();
            const anchor = findAnchor();
            shareUrl += (anchor && anchor.id)
              ? '#' + anchor.id + '=' + pct + '%'
              : '#scroll=' + pct + '%';
          }
        }
        return shareUrl;
      }

      // URL shared on a simple tap: no theme/scroll params, only active filters/view
      function composeSimpleShareUrl() {
        const params = new URLSearchParams();
        if (mainForm) {
          const tags = Array.from(document.querySelectorAll('.filter-cb:checked')).map(cb => cb.value);
          const viewEl = document.querySelector('.view-cb:checked');
          if (tags.length) params.set('tags', tags.join(','));
          if (viewEl && viewEl.value === 'articles') params.set('view', 'articles');
        }
        const qs = params.toString();
        return location.origin + location.pathname + (qs ? '?' + qs : '');
      }

      function scrollShareUrlToEnd() {
        if (!shareUrlInput) return;
        const len = shareUrlInput.value.length;
        if (shareUrlInput.setSelectionRange) shareUrlInput.setSelectionRange(len, len);
        shareUrlInput.scrollLeft = shareUrlInput.scrollWidth;
      }

      function updateShareUrl() {
        if (!shareUrlInput) return;
        shareUrlInput.value = composeShareUrl();
        scrollShareUrlToEnd();
        requestAnimationFrame(scrollShareUrlToEnd);
      }

      function copyShareUrl(url) {
        const text = url || (shareUrlInput ? shareUrlInput.value : '');
        if (!text) return;
        const feedback = () => {
          if (!sharePanelEl.hidden && shareCopyBtn) {
            const label = shareCopyBtn.textContent;
            shareCopyBtn.textContent = 'Copied!';
            setTimeout(() => { shareCopyBtn.textContent = label; }, 1400);
          } else {
            showCopyToast();
          }
        };
        const fallbackCopy = () => {
          shareUrlInput.focus();
          shareUrlInput.select();
          try { document.execCommand('copy'); } catch (e) {}
          feedback();
        };
        if (navigator.clipboard && navigator.clipboard.writeText) {
          navigator.clipboard.writeText(text).then(feedback).catch(fallbackCopy);
        } else {
          fallbackCopy();
        }
      }

      function syncShareOptions() {
        if (shareColorCb) shareColorCb.checked = !!localStorage.getItem('swiss-color');
        if (shareFontCb) shareFontCb.checked = !!localStorage.getItem('swiss-font');
        if (shareFiltersCb && mainForm) {
          const hasTags = document.querySelectorAll('.filter-cb:checked').length > 0;
          const viewEl = document.querySelector('.view-cb:checked');
          shareFiltersCb.checked = hasTags || (viewEl && viewEl.value === 'articles');
        }
      }

      function openSharePanel() {
        syncShareOptions();
        updateShareUrl();
        sharePanelEl.hidden = false;
        if (shareUrlInput) shareUrlInput.focus();
      }

      function closeSharePanel() {
        sharePanelEl.hidden = true;
      }

      // Transient "Link copied" toast shown when copying without opening the dialog
      const shareToast = document.createElement('span');
      shareToast.className = 'share-toast';
      shareToast.setAttribute('role', 'status');
      shareToast.textContent = 'Link copied';
      shareToast.hidden = true;
      if (shareBtnEl.parentNode) shareBtnEl.parentNode.appendChild(shareToast);

      function showCopyToast() {
        if (!shareToast) return;
        shareToast.hidden = false;
        clearTimeout(showCopyToast.__t);
        showCopyToast.__t = setTimeout(() => { shareToast.hidden = true; }, 1400);
      }

      // Tap = copy the link; press-and-hold = open the share dialog
      let suppressClick = false;
      let longPressTimer = null;
      let longPressCoords = null;
      const cancelLongPress = () => { clearTimeout(longPressTimer); longPressTimer = null; };

      shareBtnEl.addEventListener('pointerdown', e => {
        e.stopPropagation();
        cancelLongPress();
        longPressCoords = { x: e.clientX, y: e.clientY };
        longPressTimer = setTimeout(() => {
          longPressTimer = null;
          suppressClick = true;
          if (sharePanelEl.hidden) openSharePanel();
          else closeSharePanel();
        }, 700);
      });
      shareBtnEl.addEventListener('pointerup', cancelLongPress);
      shareBtnEl.addEventListener('pointercancel', cancelLongPress);
      shareBtnEl.addEventListener('pointermove', e => {
        if (!longPressTimer || !longPressCoords) return;
        const dx = e.clientX - longPressCoords.x;
        const dy = e.clientY - longPressCoords.y;
        if (dx * dx + dy * dy > 100) cancelLongPress();
      });
      shareBtnEl.addEventListener('contextmenu', e => { if (suppressClick) e.preventDefault(); });
      shareBtnEl.addEventListener('click', () => {
        if (suppressClick) { suppressClick = false; return; }
        copyShareUrl(composeSimpleShareUrl());
      });

      [shareColorCb, shareFontCb, shareScrollCb, shareFiltersCb].forEach(cb => {
        if (cb) cb.addEventListener('change', updateShareUrl);
      });
      if (shareCopyBtn) shareCopyBtn.addEventListener('click', e => {
        e.stopPropagation();
        copyShareUrl();
      });
      sharePanelEl.addEventListener('pointerdown', e => e.stopPropagation());
      sharePanelEl.addEventListener('click', e => e.stopPropagation());
      document.addEventListener('mousedown', e => {
        if (sharePanelEl.hidden) return;
        if (!sharePanelEl.contains(e.target) && !shareBtnEl.contains(e.target)) closeSharePanel();
      }, true);
      document.addEventListener('keydown', e => {
        if (e.key === 'Escape' && !sharePanelEl.hidden) closeSharePanel();
      });

      // While the dialog is open with scroll enabled, keep the position value live
      let scrollRAF = null;
      window.addEventListener('scroll', () => {
        if (sharePanelEl.hidden) return;
        if (!shareScrollCb || !shareScrollCb.checked) return;
        if (scrollRAF) return;
        scrollRAF = requestAnimationFrame(() => {
          scrollRAF = null;
          updateShareUrl();
        });
      }, { passive: true });
    }

    initCopyButtons();
    watchGiscus();
  }

  function initCopyButtons() {
    const pres = document.querySelectorAll('.post-content pre');
    pres.forEach(pre => {
      if (pre.querySelector('.copy-btn')) return;
      const code = pre.querySelector('code');
      if (!code) return;

      const wrap = document.createElement('div');
      wrap.className = 'code-block';
      pre.parentNode.insertBefore(wrap, pre);
      wrap.appendChild(pre);

      const btn = document.createElement('button');
      btn.type = 'button';
      btn.className = 'copy-btn';
      btn.textContent = 'Copy';
      btn.setAttribute('aria-label', 'Copy code block');
      wrap.appendChild(btn);

      btn.addEventListener('click', () => {
        const text = code.textContent;
        const done = () => {
          btn.textContent = 'Copied';
          btn.setAttribute('aria-label', 'Code block copied');
          setTimeout(() => {
            btn.textContent = 'Copy';
            btn.setAttribute('aria-label', 'Copy code block');
          }, 2000);
        };
        if (navigator.clipboard && navigator.clipboard.writeText) {
          navigator.clipboard.writeText(text).then(done).catch(() => {
            fallbackCopy(text);
            done();
          });
        } else {
          fallbackCopy(text);
          done();
        }
      });
    });
  }

  function fallbackCopy(text) {
    const ta = document.createElement('textarea');
    ta.value = text;
    ta.setAttribute('readonly', '');
    ta.style.position = 'fixed';
    ta.style.opacity = '0';
    document.body.appendChild(ta);
    ta.select();
    try { document.execCommand('copy'); } catch (e) {}
    document.body.removeChild(ta);
  }

  // Waits for DOM to finish parsing before attaching listeners
  if (document.readyState === 'loading') {
    document.addEventListener('DOMContentLoaded', init);
  } else {
    init();
  }
})();
