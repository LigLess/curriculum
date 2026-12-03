(function(){
  var C = window.__KB__ || {};
  var ICON = '<svg viewBox="0 0 16 16" aria-hidden="true"><path d="M8 2v8M4.5 6.5 8 10l3.5-3.5M3 13h10"/></svg>';
  var toc = document.querySelector(C.toc);
  if (!toc) return;

  /* 1. 목차에서 단원 목록 만들기 */
  var groups = [], cur = null;
  Array.prototype.forEach.call(toc.querySelectorAll(C.groupSel + ',' + C.linkSel), function(el){
    if (el.matches(C.groupSel)) { cur = {name: el.textContent.trim(), units: []}; groups.push(cur); return; }
    var id = (el.getAttribute('href') || '').replace(/^#/, '');
    var t = id && document.getElementById(id);
    if (!t) return;
    if (!cur) { cur = {name: '', units: []}; groups.push(cur); }
    var name = el.textContent.replace(/\s+/g, ' ').trim();
    var tn = el.querySelector('.tn');
    if (tn) name = tn.textContent.trim() + '. ' + name.replace(tn.textContent.trim(), '').trim();
    cur.units.push({id: id, el: t, name: name});
  });
  groups = groups.filter(function(g){ return g.units.length; });
  var units = [];
  groups.forEach(function(g){ units = units.concat(g.units); });
  var parts = C.partSel ? Array.prototype.slice.call(document.querySelectorAll(C.partSel)) : [];

  /* 2. 상단 'PDF로 저장' 버튼과 장마다 '이 장만 PDF' 버튼 */
  var host = document.querySelector(C.btnHost);
  if (host) {
    var b = document.createElement('button');
    b.type = 'button'; b.className = (C.btnClass || '') + ' kb-pdfbtn';
    b.innerHTML = ICON + '<span class="kb-lbl">PDF로 저장</span>'; b.setAttribute('aria-label', 'PDF로 저장');
    b.addEventListener('click', function(){ openModal(); });
    if (C.btnBefore && host.querySelector(C.btnBefore)) host.insertBefore(b, host.querySelector(C.btnBefore));
    else host.appendChild(b);
  }
  units.forEach(function(u){
    var h = C.headSel ? u.el.querySelector(C.headSel) : null;
    if (!h) return;
    var b = document.createElement('button');
    b.type = 'button'; b.className = 'kb-chpdf';
    b.innerHTML = ICON + '이 장만 PDF';
    b.addEventListener('click', function(){ openModal([u.id]); });
    var row = document.createElement('div'); row.className = 'kb-chpdf-row'; row.appendChild(b);
    h.parentNode.insertBefore(row, h);
  });

  /* 3. 선택 창 */
  var m = document.createElement('div');
  m.className = 'kb-modal'; m.hidden = true;
  m.setAttribute('role', 'dialog'); m.setAttribute('aria-modal', 'true'); m.setAttribute('aria-labelledby', 'kbT');
  var list = groups.map(function(g, gi){
    return '<div class="kb-grp">' + (g.name ? '<label><input type="checkbox" data-g="' + gi + '">' + g.name + '</label>' : '') +
      g.units.map(function(u){
        return '<label class="kb-it"><input type="checkbox" value="' + u.id + '" data-gi="' + gi + '" checked><span>' + u.name + '</span></label>';
      }).join('') + '</div>';
  }).join('');
  m.innerHTML =
    '<div class="kb-back" data-x></div><div class="kb-box">' +
    '<div class="kb-head"><h2 id="kbT">PDF로 저장할 단원</h2><button type="button" class="kb-x" data-x aria-label="닫기"><svg viewBox="0 0 16 16"><path d="M3 3l10 10M13 3 3 13"/></svg></button></div>' +
    '<div class="kb-tools"><button type="button" class="kb-link" data-all="1">전체 선택</button><button type="button" class="kb-link" data-all="0">전체 해제</button>' +
    (C.hasAns ? '<label class="kb-sw"><input type="checkbox" class="kb-swi" id="kbAns" checked> 정답·해설 함께 넣기</label>' : '') + '</div>' +
    '<div class="kb-list">' + list + '</div>' +
    '<div class="kb-foot"><p class="hint kb-hint">인쇄 창에서 <b>대상: PDF로 저장</b>, 용지 <b>A4</b>를 고르세요. 단원마다 새 페이지에서 시작합니다.</p>' +
    '<button type="button" class="kb-go"><span class="kb-count"></span>개 단원 PDF로 저장</button></div></div>';
  document.body.appendChild(m);
  var boxes = Array.prototype.slice.call(m.querySelectorAll('input[value]'));
  var gboxes = Array.prototype.slice.call(m.querySelectorAll('input[data-g]'));
  var go = m.querySelector('.kb-go'), cnt = m.querySelector('.kb-count');
  function sync(){
    var n = boxes.filter(function(x){ return x.checked; }).length;
    cnt.textContent = n; go.disabled = !n;
    gboxes.forEach(function(g){
      var mine = boxes.filter(function(x){ return x.dataset.gi === g.dataset.g; });
      var on = mine.filter(function(x){ return x.checked; }).length;
      g.checked = on === mine.length; g.indeterminate = on > 0 && on < mine.length;
    });
  }
  m.addEventListener('change', function(e){
    var t = e.target;
    if (t.dataset.g !== undefined) boxes.forEach(function(x){ if (x.dataset.gi === t.dataset.g) x.checked = t.checked; });
    sync();
  });
  m.addEventListener('click', function(e){
    if (e.target.closest('[data-x]')) closeModal();
    var a = e.target.closest('[data-all]');
    if (a) { boxes.forEach(function(x){ x.checked = a.dataset.all === '1'; }); sync(); }
  });
  document.addEventListener('keydown', function(e){ if (e.key === 'Escape' && !m.hidden) closeModal(); });
  var lastFocus = null;
  function openModal(only){
    lastFocus = document.activeElement;
    boxes.forEach(function(x){ x.checked = only ? only.indexOf(x.value) > -1 : true; });
    sync(); m.hidden = false; go.focus();
  }
  function closeModal(){ m.hidden = true; if (lastFocus && lastFocus.focus) lastFocus.focus(); }

  /* 4. 인쇄 */
  var saved = null;
  go.addEventListener('click', function(){
    var pick = {};
    boxes.forEach(function(x){ if (x.checked) pick[x.value] = 1; });
    closeModal();
    prepare(pick, !C.hasAns || m.querySelector('#kbAns').checked);
    setTimeout(function(){ window.print(); }, 60);
  });
  function prepare(pick, withAns){
    var root = document.documentElement;
    saved = {theme: root.getAttribute('data-theme'), open: []};
    root.setAttribute('data-theme', 'light');
    var first = true, picked = [];
    function brk(el){ if (first) { first = false; el.classList.remove('kb-brk'); } else el.classList.add('kb-brk'); }
    // 파트 표지는 그 파트에 고른 단원이 있을 때만
    var partOf = new Map();
    parts.forEach(function(p){
      var mine = units.filter(function(u){
        if (p.contains(u.el)) return true;
        if (C.partSibling) { // 파트 표지 뒤에 이어지는 단원들
          for (var n = p.nextElementSibling; n && !n.matches(C.partSel); n = n.nextElementSibling) if (n === u.el) return true;
        }
        return false;
      });
      partOf.set(p, mine);
    });
    var order = Array.prototype.slice.call(document.querySelectorAll(C.partSel ? C.partSel + ',' + units.map(function(u){ return '#' + CSS.escape(u.id); }).join(',') : units.map(function(u){ return '#' + CSS.escape(u.id); }).join(',')));
    var pending = false;
    order.forEach(function(el){
      if (partOf.has(el)) {
        var any = partOf.get(el).some(function(u){ return pick[u.id]; });
        el.classList.toggle('kb-off', !any);
        var head = C.partHead ? el.querySelector(C.partHead) : el;
        if (any && head) { brk(head); pending = true; }
        return;
      }
      var u = units.filter(function(x){ return x.el === el; })[0];
      var on = !!pick[u.id];
      el.classList.toggle('kb-off', !on);
      if (on) {
        picked.push(u.name);
        if (pending && C.keepWithPart) { el.classList.remove('kb-brk'); first = false; } else brk(el);
        pending = false;
      }
    });
    (C.hide || []).forEach(function(s){ document.querySelectorAll(s).forEach(function(e){ e.classList.add('kb-off', 'kb-tmp'); }); });
    document.body.classList.toggle('kb-noans', !withAns);
    if (withAns) document.querySelectorAll(C.ansSel || 'details').forEach(function(d){ if (!d.open) { saved.open.push(d); d.open = true; } });
    var cv = document.getElementById('kbCover');
    if (!cv) { cv = document.createElement('section'); cv.id = 'kbCover'; document.body.insertBefore(cv, document.body.firstChild); }
    cv.innerHTML = '<p class="k1">' + (C.kicker || '교본') + '</p><h1>' + (C.title || document.title) + '</h1>' +
      (C.sub ? '<p class="k2">' + C.sub + '</p>' : '') +
      '<ol>' + picked.map(function(n){ return '<li>' + n + '</li>'; }).join('') + '</ol>' +
      '<p class="k3">' + (withAns ? '정답·해설 포함' : '정답·해설 제외') + ' · ' + new Date().toLocaleDateString('ko-KR') + ' 저장</p>';
  }
  function restore(){
    if (!saved) return;
    var root = document.documentElement;
    if (saved.theme) root.setAttribute('data-theme', saved.theme); else root.removeAttribute('data-theme');
    saved.open.forEach(function(d){ d.open = false; });
    document.querySelectorAll('.kb-off,.kb-brk').forEach(function(e){ e.classList.remove('kb-off', 'kb-brk', 'kb-tmp'); });
    document.body.classList.remove('kb-noans');
    saved = null;
  }
  window.addEventListener('beforeprint', function(){
    if (saved) return;
    var all = {}; units.forEach(function(u){ all[u.id] = 1; });
    prepare(all, true);
  });
  window.addEventListener('afterprint', restore);
  window.__kbPrepare = prepare; window.__kbRestore = restore;
})();
