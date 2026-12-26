/* nineweb-skill · glass.js
   Refractive Liquid Glass for the web — progressive enhancement.
   1. Generates squircle displacement maps (canvas → Blob URL).
   2. Injects SVG filters for:
        #nw-glass-edge-refract   — bevel refraction along the rim only;
        #nw-glass-lens-refract   — whole-surface lens with chromatic dispersion;
        #nw-glass-ripple-refract — organic ripple across the glass.
   3. Adds pointer-following specular glare (--gx / --gy / --glare).
   Without JS or SVG-filter support, glass.css shows its CSS-only variants. */
(function () {
  'use strict';
  if (window.__ninewebGlass || typeof document === 'undefined') return;
  window.__ninewebGlass = true;

  var root = document.documentElement;

  /* ---------- 1. Squircle displacement map ---------- */
  function createGlassMap(kind) {
    var W = 256, H = 128;
    var canvas = document.createElement('canvas');
    canvas.width = W;
    canvas.height = H;
    var ctx = canvas.getContext && canvas.getContext('2d');
    if (!ctx) return null;
    var img = ctx.createImageData(W, H);
    var d = img.data;
    // edge: bends light only at the rounded rim (flat core); full: curves the whole glass surface
    var bevel = kind === 'edge' ? 0.36 : 1.0;
    var p = 4.4;
    for (var y = 0; y < H; y++) {
      for (var x = 0; x < W; x++) {
        var nx = ((x + 0.5) / W) * 2 - 1;
        var ny = ((y + 0.5) / H) * 2 - 1;
        var ax = Math.abs(nx), ay = Math.abs(ny);
        var r = Math.pow(Math.pow(ax, p) + Math.pow(ay, p), 1 / p);
        var i = (y * W + x) * 4;
        if (r >= 1) {
          d[i] = 128; d[i + 1] = 128; d[i + 2] = 0; d[i + 3] = 0;
          continue;
        }
        var edgeDist = 1 - r;                    // 0 at rim → 1 in the centre
        var t = Math.min(1, edgeDist / bevel);   // 0 at rim → 1 in the flat core
        var inv = 1 - t;
        var denom = Math.pow(Math.max(1e-4, 1 - Math.pow(inv, 4)), 0.75);
        var slope = (Math.pow(inv, 3) / denom) * 2.4;
        var defl = Math.min(1, slope * 0.62);
        if (kind === 'full') defl = Math.min(1, defl * 0.86 + 0.1 * (1 - edgeDist));
        var gx = Math.pow(ax + 1e-6, p - 1) * (nx < 0 ? -1 : 1);
        var gy = Math.pow(ay + 1e-6, p - 1) * (ny < 0 ? -1 : 1);
        var gl = Math.sqrt(gx * gx + gy * gy) || 1;
        gx /= gl;
        gy /= gl;
        d[i] = Math.round(128 + gx * defl * 127);
        d[i + 1] = Math.round(128 + gy * defl * 127);
        d[i + 2] = Math.round(Math.min(1, defl * 1.5) * 255); // specular mask
        d[i + 3] = 255;
      }
    }
    ctx.putImageData(img, 0, 0);
    return canvas;
  }

  function canvasToBlobUrl(canvas) {
    return new Promise(function (resolve) {
      if (!canvas) return resolve('');
      if (canvas.toBlob) {
        canvas.toBlob(function (blob) {
          resolve(blob ? URL.createObjectURL(blob) : '');
        }, 'image/png');
      } else {
        resolve(canvas.toDataURL('image/png'));
      }
    });
  }

  /* ---------- 2. SVG filters ---------- */
  function filterMarkup(edgeUrl, lensUrl) {
    return [
      '<defs>',
      /* Edge-only refraction: bevel displacement along the rim, crystal flat centre */
      '<filter id="nw-glass-edge-refract" x="-10%" y="-10%" width="120%" height="120%" color-interpolation-filters="sRGB">',
        '<feImage href="' + edgeUrl + '" x="0" y="0" width="100%" height="100%" preserveAspectRatio="none" result="map"/>',
        '<feDisplacementMap in="SourceGraphic" in2="map" scale="24" xChannelSelector="R" yChannelSelector="G" result="disp"/>',
        '<feGaussianBlur in="disp" stdDeviation="0.3"/>',
      '</filter>',
      /* Whole-surface lens with chromatic dispersion: R/G/B displaced by different amounts */
      '<filter id="nw-glass-lens-refract" x="-10%" y="-10%" width="120%" height="120%" color-interpolation-filters="sRGB">',
        '<feImage href="' + lensUrl + '" x="0" y="0" width="100%" height="100%" preserveAspectRatio="none" result="map"/>',
        '<feDisplacementMap in="SourceGraphic" in2="map" scale="36" xChannelSelector="R" yChannelSelector="G" result="dR"/>',
        '<feDisplacementMap in="SourceGraphic" in2="map" scale="29" xChannelSelector="R" yChannelSelector="G" result="dG"/>',
        '<feDisplacementMap in="SourceGraphic" in2="map" scale="22" xChannelSelector="R" yChannelSelector="G" result="dB"/>',
        '<feColorMatrix in="dR" type="matrix" values="1 0 0 0 0  0 0 0 0 0  0 0 0 0 0  0 0 0 1 0" result="cR"/>',
        '<feColorMatrix in="dG" type="matrix" values="0 0 0 0 0  0 1 0 0 0  0 0 0 0 0  0 0 0 1 0" result="cG"/>',
        '<feColorMatrix in="dB" type="matrix" values="0 0 0 0 0  0 0 0 0 0  0 0 1 0 0  0 0 0 1 0" result="cB"/>',
        '<feBlend in="cR" in2="cG" mode="screen" result="rg"/>',
        '<feBlend in="rg" in2="cB" mode="screen" result="rgb"/>',
        '<feGaussianBlur in="rgb" stdDeviation="0.35"/>',
      '</filter>',
      /* Ripple: organic waviness across the whole glass */
      '<filter id="nw-glass-ripple-refract" x="-10%" y="-10%" width="120%" height="120%" color-interpolation-filters="sRGB">',
        '<feTurbulence type="fractalNoise" baseFrequency="0.013 0.021" numOctaves="2" seed="11" result="noise"/>',
        '<feGaussianBlur in="noise" stdDeviation="1.1" result="soft"/>',
        '<feDisplacementMap in="SourceGraphic" in2="soft" scale="21" xChannelSelector="R" yChannelSelector="G" result="disp"/>',
        '<feGaussianBlur in="disp" stdDeviation="0.4"/>',
      '</filter>',
      '</defs>'
    ].join('');
  }

  function supportsSvgBackdrop() {
    try {
      var probe = document.createElement('div');
      probe.style.cssText = 'position:absolute;left:-9999px;top:-9999px;width:1px;height:1px;';
      probe.style.backdropFilter = 'url(#nw-glass-lens-refract)';
      document.body.appendChild(probe);
      var cs = getComputedStyle(probe);
      var val = cs.backdropFilter || cs.webkitBackdropFilter || '';
      probe.remove();
      return /url\(/i.test(val);
    } catch (e) {
      return false;
    }
  }

  function initFilters() {
    if (!document.body) return;
    var edgeCanvas = createGlassMap('edge');
    var fullCanvas = createGlassMap('full');
    if (!edgeCanvas || !fullCanvas) return;
    Promise.all([canvasToBlobUrl(edgeCanvas), canvasToBlobUrl(fullCanvas)]).then(function (urls) {
      if (!urls[0] || !urls[1]) return;
      var svg = document.createElementNS('http://www.w3.org/2000/svg', 'svg');
      svg.setAttribute('class', 'nw-glass-defs');
      svg.setAttribute('aria-hidden', 'true');
      svg.setAttribute('focusable', 'false');
      svg.setAttribute('width', '0');
      svg.setAttribute('height', '0');
      svg.style.cssText = 'position:absolute;width:0;height:0;overflow:hidden;pointer-events:none;';
      svg.innerHTML = filterMarkup(urls[0], urls[1]);
      document.body.appendChild(svg);
      if (supportsSvgBackdrop()) root.classList.add('nw-svg-ready');
    }).catch(function () { /* CSS-only glass remains */ });
  }

  /* ---------- 3. Pointer-following specular glare ---------- */
  function initGlare() {
    if (!window.matchMedia || !window.matchMedia('(hover: hover) and (pointer: fine)').matches) return;
    var selector = '.glass--interactive, .glass-btn, .glass--caustic';
    document.addEventListener('pointermove', function (event) {
      var el = event.target && event.target.closest ? event.target.closest(selector) : null;
      if (!el) return;
      var rect = el.getBoundingClientRect();
      if (!rect.width || !rect.height) return;
      el.style.setProperty('--gx', (((event.clientX - rect.left) / rect.width) * 100).toFixed(1) + '%');
      el.style.setProperty('--gy', (((event.clientY - rect.top) / rect.height) * 100).toFixed(1) + '%');
      el.style.setProperty('--glare', '1');
    }, { passive: true });
    document.addEventListener('pointerout', function (event) {
      var el = event.target && event.target.closest ? event.target.closest(selector) : null;
      if (el && (!event.relatedTarget || !el.contains(event.relatedTarget))) el.style.setProperty('--glare', '0');
    }, { passive: true });
  }

  function init() {
    initGlare();
    initFilters();
  }

  if (document.readyState === 'loading') document.addEventListener('DOMContentLoaded', init);
  else init();
})();
