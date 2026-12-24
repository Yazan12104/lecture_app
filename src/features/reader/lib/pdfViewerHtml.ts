/**
 * HTML shell that renders a PDF inside the in-app WebView with PDF.js.
 *
 * Everything runs from local files: `pdf.min.js`, `pdf.worker.min.js` and a
 * `<doc>.js` file containing the document bytes as base64. The page never
 * reaches the network, so a cached file also opens offline.
 *
 * The document payload is passed through the URL hash (`#doc-name`) because
 * Android WebView strips query strings from `file://` URLs.
 */
export const PDF_VIEWER_HTML = `<!doctype html>
<html lang="ar" dir="rtl">
<head>
<meta charset="utf-8" />
<meta name="viewport" content="width=device-width, initial-scale=1, minimum-scale=1, maximum-scale=4, user-scalable=yes" />
<title>PDF</title>
<style>
  html, body { margin: 0; padding: 0; background: #eef0f5; }
  body { -webkit-tap-highlight-color: transparent; }
  #pages { display: flex; flex-direction: column; align-items: center; gap: 12px; padding: 12px 12px 76px; }
  .page { position: relative; background: #ffffff; box-shadow: 0 2px 10px rgba(16, 26, 48, 0.18); }
  .page canvas { display: block; width: 100%; height: 100%; }
  #scrollbar {
    position: fixed;
    top: 0;
    right: 0;
    bottom: 0;
    width: 22px;
    z-index: 10;
    opacity: 0;
    pointer-events: none;
    touch-action: none;
    -webkit-user-select: none;
    user-select: none;
    transition: opacity 0.15s ease;
  }
  #scrollbar.visible { opacity: 1; pointer-events: auto; }
  #scrollbarTrack {
    position: absolute;
    top: 10px;
    right: 8px;
    bottom: 10px;
    width: 4px;
    border-radius: 999px;
    background: rgba(16, 26, 48, 0.12);
  }
  #scrollbarThumb {
    position: absolute;
    top: 10px;
    right: 7px;
    width: 6px;
    border-radius: 999px;
    background: rgba(16, 26, 48, 0.42);
    box-shadow: 0 1px 3px rgba(16, 26, 48, 0.18);
    will-change: transform, height;
  }
  #scrollbar.dragging #scrollbarThumb { background: rgba(91, 96, 192, 0.8); }
  #status {
    position: fixed;
    inset: 0;
    z-index: 20;
    display: flex;
    flex-direction: column;
    align-items: center;
    justify-content: center;
    gap: 14px;
    padding: 24px;
    background: #eef0f5;
    color: #334155;
    font-family: -apple-system, "Segoe UI", Roboto, sans-serif;
    font-size: 15px;
    font-weight: 600;
    line-height: 1.6;
    text-align: center;
  }
  #spinner {
    width: 36px;
    height: 36px;
    border-radius: 50%;
    border: 3px solid #cbd5e1;
    border-top-color: #5b60c0;
    animation: spin 0.9s linear infinite;
  }
  #status.error #spinner { display: none; }
  @keyframes spin { to { transform: rotate(360deg); } }
</style>
</head>
<body>
<div id="status"><div id="spinner"></div><div id="statusText">جارٍ تجهيز الملف…</div></div>
<div id="pages"></div>
<div id="scrollbar" role="scrollbar" aria-orientation="vertical" aria-label="شريط التمرير">
  <div id="scrollbarTrack"></div>
  <div id="scrollbarThumb"></div>
</div>
<script src="pdf.min.js"></script>
<script src="pdf.worker.min.js"></script>
<script>
(function () {
  'use strict';

  var MAX_CANVAS_PIXELS = 8000000;
  var PAGE_GAP = 12;
  var SCROLLBAR_INSET = 10;

  var statusEl = document.getElementById('status');
  var statusTextEl = document.getElementById('statusText');
  var pagesEl = document.getElementById('pages');
  var scrollbarEl = document.getElementById('scrollbar');
  var scrollbarThumbEl = document.getElementById('scrollbarThumb');
  var scrollbarMetrics = { top: SCROLLBAR_INSET, trackHeight: 0, thumbHeight: 0 };
  var scrollbarDrag = null;

  var pageProxies = [];
  var entries = [];
  var observer = null;
  var rotation = 0;
  var layoutWidth = 0;
  var resizeTimer = null;
  var currentPageIndex = 0;
  var pageTimer = null;

  function post(payload) {
    try {
      if (window.ReactNativeWebView) {
        window.ReactNativeWebView.postMessage(JSON.stringify(payload));
      }
    } catch (error) {
      // The React Native screen may already be unmounted.
    }
  }

  function fail(message) {
    scrollbarEl.classList.remove('visible');
    statusEl.className = 'error';
    statusEl.style.display = 'flex';
    statusTextEl.textContent = message;
    post({ type: 'error', message: message });
  }

  function contentWidth() {
    return Math.max(180, document.documentElement.clientWidth - PAGE_GAP * 2);
  }

  function pixelRatio() {
    return Math.min(Math.max(window.devicePixelRatio || 1, 1), 3.5);
  }

  function zoomFactor() {
    var scale = (window.visualViewport && window.visualViewport.scale) || 1;
    return Math.min(Math.max(scale, 1), 2.5);
  }

  function scrollRatio() {
    var max = document.documentElement.scrollHeight - window.innerHeight;
    if (max <= 0) return 0;
    var top = window.scrollY || document.documentElement.scrollTop || 0;
    return top / max;
  }

  function restoreScroll(ratio) {
    var max = Math.max(0, document.documentElement.scrollHeight - window.innerHeight);
    window.scrollTo(0, Math.round(max * ratio));
    updateCurrentPage(true);
    updateScrollbar();
  }

  function updateScrollbar() {
    if (entries.length === 0) {
      scrollbarEl.classList.remove('visible');
      return;
    }

    var viewportHeight = window.innerHeight || document.documentElement.clientHeight || 0;
    var scrollHeight = document.documentElement.scrollHeight;
    var scrollTop = window.scrollY || document.documentElement.scrollTop || 0;
    var maxScroll = Math.max(0, scrollHeight - viewportHeight);
    var trackHeight = Math.max(0, viewportHeight - SCROLLBAR_INSET * 2);
    if (trackHeight <= 0) return;

    var thumbHeight = Math.max(
      36,
      Math.min(trackHeight, trackHeight * (scrollHeight > 0 ? viewportHeight / scrollHeight : 1))
    );
    var travel = Math.max(1, trackHeight - thumbHeight);
    var progress = maxScroll > 0 ? Math.min(Math.max(scrollTop / maxScroll, 0), 1) : 0;

    scrollbarMetrics = { top: SCROLLBAR_INSET, trackHeight: trackHeight, thumbHeight: thumbHeight };
    scrollbarThumbEl.style.height = Math.round(thumbHeight) + 'px';
    scrollbarThumbEl.style.transform = 'translateY(' + Math.round(progress * travel) + 'px)';
    scrollbarEl.setAttribute('aria-valuemin', '0');
    scrollbarEl.setAttribute('aria-valuemax', '100');
    scrollbarEl.setAttribute('aria-valuenow', String(Math.round(progress * 100)));
    scrollbarEl.classList.add('visible');
  }

  function scrollFromScrollbar(clientY) {
    if (!scrollbarDrag || entries.length === 0) return;

    var viewportHeight = window.innerHeight || document.documentElement.clientHeight || 0;
    var maxScroll = Math.max(0, document.documentElement.scrollHeight - viewportHeight);
    var travel = Math.max(1, scrollbarMetrics.trackHeight - scrollbarMetrics.thumbHeight);
    var relative = clientY - scrollbarMetrics.top - scrollbarDrag.offsetY;
    var ratio = Math.min(Math.max(relative / travel, 0), 1);
    window.scrollTo(0, Math.round(maxScroll * ratio));
    updateScrollbar();
  }

  function startScrollbarDrag(clientY) {
    updateScrollbar();
    if (scrollbarMetrics.trackHeight <= 0) return;

    var thumbRect = scrollbarThumbEl.getBoundingClientRect();
    var grabbedThumb = clientY >= thumbRect.top && clientY <= thumbRect.bottom;
    scrollbarDrag = {
      offsetY: grabbedThumb ? clientY - thumbRect.top : scrollbarMetrics.thumbHeight / 2,
    };
    scrollbarEl.classList.add('dragging');
    scrollFromScrollbar(clientY);
  }

  function endScrollbarDrag() {
    scrollbarDrag = null;
    scrollbarEl.classList.remove('dragging');
  }

  scrollbarEl.addEventListener('touchstart', function (event) {
    if (!event.touches || event.touches.length === 0) return;
    event.preventDefault();
    startScrollbarDrag(event.touches[0].clientY);
  }, { passive: false });
  scrollbarEl.addEventListener('touchmove', function (event) {
    if (!scrollbarDrag || !event.touches || event.touches.length === 0) return;
    event.preventDefault();
    scrollFromScrollbar(event.touches[0].clientY);
  }, { passive: false });
  scrollbarEl.addEventListener('touchend', endScrollbarDrag);
  scrollbarEl.addEventListener('touchcancel', endScrollbarDrag);

  scrollbarEl.addEventListener('mousedown', function (event) {
    if (event.button !== 0) return;
    event.preventDefault();
    startScrollbarDrag(event.clientY);
  });
  window.addEventListener('mousemove', function (event) {
    if (!scrollbarDrag) return;
    event.preventDefault();
    scrollFromScrollbar(event.clientY);
  });
  window.addEventListener('mouseup', function () {
    if (!scrollbarDrag) return;
    endScrollbarDrag();
  });

  // The React Native screen injects the saved position once the document is
  // ready, so a reopened file continues where the student stopped.
  window.__pdfRestore = function (ratio) {
    if (typeof ratio !== 'number' || ratio <= 0) return;
    restoreScroll(Math.min(Math.max(ratio, 0), 1));
  };

  // The current page is the one crossing a reading line near the top of the
  // screen (or the nearest one when that line falls in a gap). The first and
  // last pages win at the edges so short pages can still become current.
  function updateCurrentPage(force) {
    if (entries.length === 0) return;

    var viewportHeight = window.innerHeight || document.documentElement.clientHeight || 0;
    var scrollTop = window.scrollY || document.documentElement.scrollTop || 0;
    var maxScroll = Math.max(0, document.documentElement.scrollHeight - viewportHeight);
    var bestIndex = currentPageIndex;

    if (scrollTop <= 2) {
      bestIndex = 0;
    } else if (maxScroll > 0 && scrollTop >= maxScroll - 2) {
      bestIndex = entries.length - 1;
    } else {
      var line = viewportHeight * 0.25;
      var bestDistance = Infinity;
      for (var i = 0; i < entries.length; i++) {
        var rect = entries[i].canvas.parentNode.getBoundingClientRect();
        if (rect.top <= line && rect.bottom > line) {
          bestIndex = i;
          bestDistance = -1;
          break;
        }
        var distance = rect.top > line ? rect.top - line : line - rect.bottom;
        if (distance < bestDistance) {
          bestDistance = distance;
          bestIndex = i;
        }
      }
    }

    if (!force && bestIndex === currentPageIndex) return;
    currentPageIndex = bestIndex;
    post({ type: 'page', page: bestIndex + 1, pages: entries.length });
  }

  window.__pdfGoToPage = function (pageNumber) {
    if (entries.length === 0) return;
    var numeric = Number(pageNumber);
    if (!isFinite(numeric)) return;

    var index = Math.min(Math.max(Math.floor(numeric), 1), entries.length) - 1;
    var holder = entries[index].canvas.parentNode;
    var scrollTop = window.scrollY || document.documentElement.scrollTop || 0;
    var top = holder.getBoundingClientRect().top + scrollTop - PAGE_GAP;
    window.scrollTo(0, Math.max(0, Math.round(top)));
    currentPageIndex = index;
    updateCurrentPage(true);
    updateScrollbar();
  };

  function renderEntry(entry) {
    if (!entry || entry.rendering) return;

    var targetRatio = pixelRatio() * zoomFactor();
    if (entry.renderedAt >= targetRatio - 0.05) return;

    var renderScale = entry.scale * targetRatio;
    var viewport = entry.page.getViewport({ scale: renderScale, rotation: rotation });
    var pixels = viewport.width * viewport.height;

    if (pixels > MAX_CANVAS_PIXELS) {
      renderScale = renderScale * Math.sqrt(MAX_CANVAS_PIXELS / pixels);
      viewport = entry.page.getViewport({ scale: renderScale, rotation: rotation });
    }

    entry.rendering = true;
    entry.canvas.width = Math.floor(viewport.width);
    entry.canvas.height = Math.floor(viewport.height);
    entry.renderedAt = 0;

    var task = entry.page.render({
      canvasContext: entry.canvas.getContext('2d'),
      viewport: viewport,
    });

    task.promise.then(function () {
      entry.rendering = false;
      entry.renderedAt = targetRatio;
      if (zoomFactor() > targetRatio + 0.25) renderEntry(entry);
    }).catch(function () {
      entry.rendering = false;
    });
  }

  function observePages() {
    if (typeof IntersectionObserver === 'undefined') {
      entries.forEach(renderEntry);
      return;
    }

    observer = new IntersectionObserver(function (records) {
      records.forEach(function (record) {
        var index = Number(record.target.getAttribute('data-index'));
        var entry = entries[index];
        if (!entry) return;

        if (record.isIntersecting) {
          renderEntry(entry);
          return;
        }

        // Free the bitmap of pages that scrolled far away; a long document
        // would otherwise keep every page in memory.
        if (!entry.rendering && entry.renderedAt > 0) {
          entry.renderedAt = 0;
          entry.canvas.width = 1;
          entry.canvas.height = 1;
        }
      });
    }, { rootMargin: '800px 0px 800px 0px' });

    entries.forEach(function (entry) {
      observer.observe(entry.canvas.parentNode);
    });
  }

  function layoutPages() {
    if (observer) {
      observer.disconnect();
      observer = null;
    }

    pagesEl.innerHTML = '';
    entries = [];
    layoutWidth = contentWidth();

    pageProxies.forEach(function (page) {
      var base = page.getViewport({ scale: 1, rotation: rotation });
      var scale = layoutWidth / base.width;
      var holder = document.createElement('div');
      holder.className = 'page';
      holder.setAttribute('data-index', String(entries.length));
      holder.style.width = Math.round(base.width * scale) + 'px';
      holder.style.height = Math.round(base.height * scale) + 'px';

      var canvas = document.createElement('canvas');
      holder.appendChild(canvas);
      pagesEl.appendChild(holder);

      entries.push({
        page: page,
        canvas: canvas,
        scale: scale,
        renderedAt: 0,
        rendering: false,
      });
    });

    observePages();
    updateScrollbar();
  }

  function rotate() {
    if (pageProxies.length === 0) return;
    var ratio = scrollRatio();
    rotation = (rotation + 90) % 360;
    layoutPages();
    restoreScroll(ratio);
    post({ type: 'rotated', rotation: rotation });
  }
  window.__pdfRotate = rotate;

  function onViewportChange() {
    if (resizeTimer) clearTimeout(resizeTimer);
    resizeTimer = setTimeout(function () {
      if (pageProxies.length === 0) return;

      if (Math.abs(contentWidth() - layoutWidth) > 2) {
        var ratio = scrollRatio();
        layoutPages();
        restoreScroll(ratio);
        return;
      }

      entries.forEach(function (entry) {
        if (entry.renderedAt > 0) renderEntry(entry);
      });
      updateCurrentPage(false);
      updateScrollbar();
    }, 250);
  }

  window.addEventListener('resize', onViewportChange);
  if (window.visualViewport) {
    window.visualViewport.addEventListener('resize', onViewportChange);
  }

  // Report the reading position at most every 400 ms; the native screen
  // throttles disk writes further.
  var progressTimer = null;
  var lastPostedProgress = -1;
  window.addEventListener('scroll', function () {
    updateScrollbar();
    if (!pageTimer) {
      pageTimer = setTimeout(function () {
        pageTimer = null;
        updateCurrentPage(false);
      }, 120);
    }
    if (progressTimer) return;
    progressTimer = setTimeout(function () {
      progressTimer = null;
      var ratio = scrollRatio();
      if (Math.abs(ratio - lastPostedProgress) < 0.01) return;
      lastPostedProgress = ratio;
      post({ type: 'progress', ratio: ratio });
    }, 400);
  }, { passive: true });

  // Path rendering (disableFontFace) still needs glyph data for fonts that
  // are not embedded in the PDF: the standard Helvetica/Times/Courier/Symbol
  // families (plus the Arial/Calibri aliases PDF.js maps onto them). Those
  // fonts ship with the app and are read through local XHR, which works on
  // file:// pages in Android WebView where fetch() can be blocked by CORS.
  // No network is used.
  function readLocalBinary(relativePath) {
    return new Promise(function (resolve, reject) {
      var xhr = new XMLHttpRequest();
      xhr.open('GET', relativePath, true);
      xhr.responseType = 'arraybuffer';
      xhr.onload = function () {
        var ok = (xhr.status >= 200 && xhr.status < 300) || xhr.status === 0;
        var data = xhr.response;
        if (!ok || !data || data.byteLength === 0) {
          reject(new Error('Unable to load ' + relativePath));
          return;
        }
        resolve(data);
      };
      xhr.onerror = function () {
        reject(new Error('Unable to load ' + relativePath));
      };
      xhr.send();
    });
  }

  function LocalStandardFontDataFactory() {}

  LocalStandardFontDataFactory.prototype.fetch = function (request) {
    var filename = request && request.filename;
    if (!filename || !/^[A-Za-z0-9._-]+$/.test(filename)) {
      return Promise.reject(new Error('Invalid standard font name'));
    }
    return readLocalBinary('standard_fonts/' + filename);
  };

  function start() {
    var docName = (window.location.hash || '').replace(/^#/, '');
    if (!docName) {
      fail('تعذر تجهيز الملف.');
      return;
    }

    var script = document.createElement('script');
    script.src = docName + '.js';
    script.onerror = function () {
      fail('تعذر تجهيز الملف.');
    };
    script.onload = function () {
      var encoded = window.__PDF_BASE64__;
      window.__PDF_BASE64__ = null;

      if (!encoded) {
        fail('تعذر تجهيز الملف.');
        return;
      }

      var bytes;
      try {
        var binary = atob(encoded);
        bytes = new Uint8Array(binary.length);
        for (var i = 0; i < binary.length; i++) {
          bytes[i] = binary.charCodeAt(i);
        }
      } catch (error) {
        fail('تعذر قراءة ملف PDF.');
        return;
      }
      encoded = null;
      binary = null;

      if (!window.pdfjsLib) {
        fail('تعذر تشغيل عارض الملفات.');
        return;
      }

      window.pdfjsLib.getDocument({
        data: bytes,
        isEvalSupported: false,
        // Draw the PDF's own glyph outlines instead of asking the browser to
        // shape Unicode text with @font-face fonts. Several Arabic PDFs ship
        // broken ToUnicode maps, and some WebViews reject the embedded font
        // faces, which turns the page into fallback text with wrong glyphs and
        // spacing. Path rendering follows the PDF's glyph ids and advances, so
        // it is identical on every device and stays sharp at any zoom.
        disableFontFace: true,
        // Supply the bundled standard fonts; PDF.js requests them through this
        // main-thread factory instead of fetch(), keeping non-embedded text
        // readable offline inside Android WebView.
        StandardFontDataFactory: LocalStandardFontDataFactory,
      }).promise.then(function (doc) {
        var requests = [];
        for (var pageNumber = 1; pageNumber <= doc.numPages; pageNumber++) {
          requests.push(doc.getPage(pageNumber));
        }
        return Promise.all(requests);
      }).then(function (pages) {
        pageProxies = pages;
        layoutPages();
        statusEl.style.display = 'none';
        post({ type: 'ready', pages: pages.length, page: 1 });
      }).catch(function () {
        fail('تعذر قراءة ملف PDF.');
      });
    };

    document.head.appendChild(script);
  }

  start();
})();
</script>
</body>
</html>
`;
