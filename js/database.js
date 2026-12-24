/* 产品资料库：分类筛选 + 搜索 */
(function () {
  'use strict';
  var data = window.PRODUCT_DATA || [];
  var grid = document.getElementById('libGrid');
  var countEl = document.getElementById('libCount');
  var emptyEl = document.getElementById('libEmpty');
  var searchEl = document.getElementById('libSearch');
  var filtersEl = document.getElementById('libFilters');

  var cats = ['全部', '整体浴室', '系统厨房', '洗面柜'];

  var state = { cat: '全部', q: '' };

  // 渲染筛选按钮
  cats.forEach(function (c) {
    var b = document.createElement('button');
    b.type = 'button';
    b.textContent = c;
    b.setAttribute('aria-controls', 'libGrid');
    b.setAttribute('aria-pressed', String(c === state.cat));
    if (c === state.cat) b.classList.add('active');
    b.addEventListener('click', function () {
      state.cat = c;
      Array.prototype.forEach.call(filtersEl.children, function (x) {
        x.classList.toggle('active', x === b);
        x.setAttribute('aria-pressed', String(x === b));
      });
      render();
    });
    filtersEl.appendChild(b);
  });

  function match(p) {
    if (state.cat !== '全部' && p.cat !== state.cat) return false;
    if (state.q) {
      var q = state.q.toLowerCase();
      var hay = (p.cat + ' ' + p.name + ' ' + (p.brand || '') + ' ' + (p.note || '')).toLowerCase();
      if (hay.indexOf(q) < 0) return false;
    }
    return true;
  }

  // 保留卡片和已加载的封面，筛选时只更新可见性。
  var cards = data.map(function (p, i) {
    var card = document.createElement('article');
    card.className = 'product-card';
    card.innerHTML =
      '<div class="product-thumb">' +
        '<img src="' + (p.cover || window.PH.image(i + 1, p.hue || 25, 'PRODUCT')) + '" alt="' + esc(p.name) + '">' +
        '<span class="thumb-tag">' + esc(p.cat) + '</span>' +
      '</div>' +
      '<div class="product-body">' +
        '<div class="cat">' + esc(p.cat) + ' · ' + esc(p.brand || '') + '</div>' +
        '<h3>' + esc(p.name.replace(/（20\d{2}\.\d{1,2}[^（）]*版）$/, '')) + '</h3>' +
        '<div class="price">' + (p.file ? '<a class="download-link" href="' + esc(p.file) + '" download>下载 PDF</a>' : p.link ? '<a class="download-link" href="' + esc(p.link) + '" target="_blank" rel="noopener">下载 PDF（网盘）</a>' + (p.linkNote ? '<span style="font-size:12px;color:var(--ink-3);margin-left:6px;">' + esc(p.linkNote) + '</span>' : '') : '<small>参考价</small>') + '</div>' +
      '</div>';
    grid.appendChild(card);
    return card;
  });

  function render() {
    var count = 0;
    cards.forEach(function (card, i) {
      card.hidden = !match(data[i]);
      if (!card.hidden) count++;
    });
    countEl.textContent = '共 ' + count + ' 项';
    emptyEl.style.display = count ? 'none' : '';
  }

  if (searchEl) {
    var timer = null;
    searchEl.addEventListener('input', function () {
      clearTimeout(timer);
      var v = searchEl.value.trim();
      timer = setTimeout(function () { state.q = v; render(); }, 150);
    });
  }

  function esc(s) {
    return String(s == null ? '' : s).replace(/&/g, '&amp;').replace(/</g, '&lt;').replace(/>/g, '&gt;').replace(/"/g, '&quot;');
  }

  render();
})();
