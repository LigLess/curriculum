(function(){
  var root = document.documentElement;
  function esc(s){ return s.replace(/&/g,'&amp;').replace(/</g,'&lt;').replace(/>/g,'&gt;'); }

  /* ---- 코드 색칠 ---- */
  var C_KW = /^(auto|break|case|const|continue|default|do|else|enum|extern|for|goto|if|inline|register|return|sizeof|static|struct|switch|typedef|union|volatile|while|NULL)$/;
  var C_TY = /^(int|char|float|double|long|short|signed|unsigned|void|bool|size_t|FILE)$/;
  var C_FN = /^(printf|scanf|scanf_s|puts|putchar|getchar|fgets|fputs|strlen|strcpy|strncpy|strcat|strcmp|malloc|calloc|realloc|free|fopen|fclose|fprintf|fscanf|fgetc|fputc|feof|sprintf|rand|srand|time|abs|sqrt|pow|exit|memset|memcpy|atoi|toupper|tolower|isdigit|isalpha)$/;
  var C_TOK = /(\/\/[^\n]*|\/\*[\s\S]*?\*\/)|(^[ \t]*#[^\n]*)|("(?:\\.|[^"\\\n])*"|'(?:\\.|[^'\\\n])*')|(\b0x[0-9a-fA-F]+\b|\b\d+(?:\.\d+)?[fFuUlL]?\b)|([A-Za-z_]\w*)/gm;
  function hlC(src){
    var o = '', last = 0, m; C_TOK.lastIndex = 0;
    while ((m = C_TOK.exec(src))){
      o += esc(src.slice(last, m.index));
      if (m[1]) o += '<span class="t-c">' + esc(m[1]) + '</span>';
      else if (m[2]) o += '<span class="t-p">' + esc(m[2]) + '</span>';
      else if (m[3]) o += '<span class="t-s">' + esc(m[3]) + '</span>';
      else if (m[4]) o += '<span class="t-n">' + m[4] + '</span>';
      else {
        var w = m[5];
        if (C_TY.test(w)) o += '<span class="t-t">' + w + '</span>';
        else if (C_KW.test(w)) o += '<span class="t-k">' + w + '</span>';
        else if (C_FN.test(w) && src.charAt(C_TOK.lastIndex) === '(') o += '<span class="t-f">' + w + '</span>';
        else o += esc(w);
      }
      last = C_TOK.lastIndex;
    }
    return o + esc(src.slice(last));
  }
  var SH_KW = /^(if|then|else|elif|fi|for|in|do|done|while|until|case|esac|function|return|exit|echo|read|local|export|break|continue)$/;
  var SH_TOK = /(#[^\n]*)|("(?:\\.|[^"\\])*"|'[^']*')|(\$\{?[A-Za-z_0-9#@?*]+\}?|\$\()|(\b\d+\b)|([A-Za-z_][\w-]*)/g;
  function hlSh(src){
    var o = '', last = 0, m; SH_TOK.lastIndex = 0;
    while ((m = SH_TOK.exec(src))){
      var pre = src.slice(last, m.index);
      // '#'이 단어 중간이면 주석 아님
      if (m[1] && m.index > 0 && !/\s/.test(src.charAt(m.index - 1))) { o += esc(pre) + esc(m[1].charAt(0)); last = m.index + 1; SH_TOK.lastIndex = last; continue; }
      o += esc(pre);
      if (m[1]) o += '<span class="t-c">' + esc(m[1]) + '</span>';
      else if (m[2]) o += '<span class="t-s">' + esc(m[2]) + '</span>';
      else if (m[3]) o += '<span class="t-p">' + esc(m[3]) + '</span>';
      else if (m[4]) o += '<span class="t-n">' + m[4] + '</span>';
      else o += SH_KW.test(m[5]) ? '<span class="t-k">' + m[5] + '</span>' : esc(m[5]);
      last = SH_TOK.lastIndex;
    }
    return o + esc(src.slice(last));
  }
  function hlTerm(src){
    return src.split('\n').map(function(line){
      var ps = line.match(/^(PS [^>]*>) (.*)$/);
      if (ps) return '<span class="pr">' + esc(ps[1]) + ' </span><span class="cm">' + esc(ps[2]) + '</span>';
      var m = line.match(/^((?:[\w.@~:\/\-\[\] ]*?)?)([$#]) (.*)$/);
      if (m && (m[1] === '' || /[@\]]/.test(m[1]) || /[~\/]$/.test(m[1]))) {
        var cmd = m[3], cmt = '';
        var ci = cmd.search(/\s#\s/);
        if (ci > -1) { cmt = cmd.slice(ci); cmd = cmd.slice(0, ci); }
        return '<span class="pr' + (m[2] === '#' ? ' root' : '') + '">' + esc(m[1] + m[2]) + ' </span><span class="cm">' + esc(cmd) + '</span>' + (cmt ? '<span class="tc">' + esc(cmt) + '</span>' : '');
      }
      return esc(line);
    }).join('\n');
  }
  document.querySelectorAll('pre.code, pre.term').forEach(function(pre){
    var raw = pre.textContent, lang = pre.getAttribute('data-lang');
    if (lang === 'c') pre.innerHTML = hlC(raw);
    else if (lang === 'sh') pre.innerHTML = hlSh(raw);
    else if (pre.classList.contains('term')) pre.innerHTML = hlTerm(raw);
    var copyText = pre.classList.contains('term')
      ? raw.split('\n').filter(function(l){ return /^[^\s]*[$#] /.test(l) || /^PS [^>]*> /.test(l); }).map(function(l){ return l.replace(/^PS [^>]*> /, '').replace(/^[^\s]*?[$#] /, '').replace(/\s+#\s.*$/, ''); }).join('\n')
      : raw;
    if (!copyText.trim()) return;
    var b = document.createElement('button');
    b.className = 'copy'; b.type = 'button'; b.textContent = '복사';
    b.addEventListener('click', function(){
      var done = function(){ b.textContent = '복사됨'; setTimeout(function(){ b.textContent = '복사'; }, 1200); };
      if (navigator.clipboard && navigator.clipboard.writeText) navigator.clipboard.writeText(copyText).then(done, function(){});
      else { var t = document.createElement('textarea'); t.value = copyText; document.body.appendChild(t); t.select(); try { document.execCommand('copy'); done(); } catch(e){} document.body.removeChild(t); }
    });
    pre.appendChild(b);
  });

  /* ---- 버튼 ---- */
  var KEY = 'kb-theme-' + (document.body.getAttribute('data-book') || '');
  try { var st = localStorage.getItem(KEY); if (st) root.setAttribute('data-theme', st); } catch(e){}
  function on(id, f){ var e = document.getElementById(id); if (e) e.addEventListener('click', f); }
  on('openAll', function(){ document.querySelectorAll('details.ans').forEach(function(d){ d.open = true; }); });
  on('closeAll', function(){ document.querySelectorAll('details.ans').forEach(function(d){ d.open = false; }); });
  on('themeBtn', function(){
    var cur = root.getAttribute('data-theme');
    var dark = cur ? cur === 'dark' : matchMedia('(prefers-color-scheme: dark)').matches;
    var next = dark ? 'light' : 'dark';
    root.setAttribute('data-theme', next);
    try { localStorage.setItem(KEY, next); } catch(e){}
  });

  /* ---- 목차 현재 위치 · 진행 바 ---- */
  var links = Array.prototype.slice.call(document.querySelectorAll('#toc a.l'));
  var secs = links.map(function(a){ return document.getElementById(a.getAttribute('href').slice(1)); });
  var prog = document.createElement('div'); prog.className = 'kb-prog'; document.body.appendChild(prog);
  var ticking = false;
  function onScroll(){
    ticking = false;
    var y = scrollY + 140, idx = 0;
    secs.forEach(function(s, i){ if (s && s.offsetTop <= y) idx = i; });
    links.forEach(function(a, i){
      var was = a.classList.contains('on');
      a.classList.toggle('on', i === idx);
      if (i === idx && !was) { var t = document.getElementById('toc'); var r = a.getBoundingClientRect(); if (r.top < 60 || r.bottom > innerHeight - 40) a.scrollIntoView({block:'nearest'}); }
    });
    var h = document.documentElement.scrollHeight - innerHeight;
    prog.style.transform = 'scaleX(' + (h > 0 ? Math.min(1, scrollY / h) : 0) + ')';
  }
  addEventListener('scroll', function(){ if (!ticking) { ticking = true; requestAnimationFrame(onScroll); } }, {passive:true});
  addEventListener('resize', onScroll);
  onScroll();
})();
