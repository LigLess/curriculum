#!/usr/bin/env python3
"""원고(.md) → 교본 HTML 한 파일.  사용: python3 build.py c|linux"""
import re, sys, json, html, glob, os, subprocess, tempfile, datetime
import markdown

HERE = os.path.dirname(os.path.abspath(__file__))
SKIN = os.path.join(HERE, 'skin') + '/'
FONT = '<link rel="stylesheet" href="https://cdn.jsdelivr.net/gh/orioncactus/pretendard@v1.3.9/dist/web/variable/pretendardvariable-dynamic-subset.min.css">\n<link rel="preconnect" href="https://fonts.googleapis.com"><link href="https://fonts.googleapis.com/css2?family=JetBrains+Mono:wght@400;600&display=swap" rel="stylesheet">'

def md(text):
    return markdown.markdown(text, extensions=['tables', 'sane_lists'], output_format='html')

def render(body, ctx):
    blocks = []
    # 1) 코드 펜스
    def fence(m):
        info, code = m.group(1).strip(), m.group(2)
        code = code.rstrip('\n')
        parts = info.split(None, 1)
        lang = parts[0] if parts else ''
        opts = parts[1] if len(parts) > 1 else ''
        attrs = dict(re.findall(r'(\w+)="([^"]*)"', opts))
        flags = re.sub(r'\w+="[^"]*"', '', opts).split()
        if lang == 'out':
            h = '<pre class="out">' + html.escape(code, quote=False) + '</pre>'
        elif lang == 'term':
            h = '<pre class="term">' + html.escape(code, quote=False) + '</pre>'
        else:
            dl = {'c': 'c', 'sh': 'sh', 'bash': 'sh'}.get(lang, '')
            fa = ' data-file="%s"' % html.escape(attrs['file']) if 'file' in attrs else ''
            h = '<pre class="code"%s%s>' % (' data-lang="%s"' % dl if dl else '', fa) + html.escape(code, quote=False) + '</pre>'
            if 'run' in flags:
                ctx['runs'].append({'code': code, 'in': attrs.get('in', '').replace('\\n', '\n'), 'idx': len(blocks), 'ch': ctx['ch']})
        if lang == 'out' and ctx['runs'] and 'out' not in ctx['runs'][-1]:
            ctx['runs'][-1]['out'] = code
        blocks.append(h)
        return '\n\n@@B%d@@\n\n' % (len(blocks) - 1)
    body = re.sub(r'^```([^\n]*)\n(.*?)^```[ \t]*$', fence, body, flags=re.S | re.M)

    # 2) ::: 블록 (한 단계 중첩 허용: q 안에 ans 같은 건 따로 씀)
    out, stack = [], []
    lines = body.split('\n')
    def close(kind, head, inner):
        inner_h = md('\n'.join(inner))
        if kind in ('tip', 'warn', 'exam', 'note'):
            cls = {'tip': 'box', 'note': 'box', 'warn': 'box warn', 'exam': 'box exam'}[kind]
            t = '<span class="t">%s</span>' % md(head)[3:-4] if head else ''
            return '<div class="%s">%s%s</div>' % (cls, t, inner_h)
        if kind == 'q':
            no, title, lv = (head.split('|') + ['', '', ''])[:3]
            ctx['nq'] += 1
            return ('<div class="q"><div class="qt"><span class="qn">문제 %s</span><span>%s</span>%s</div>%s</div>'
                    % (no.strip(), md(title.strip())[3:-4], ('<span class="lv">난이도 %s</span>' % lv.strip()) if lv.strip() else '', inner_h))
        if kind == 'ans':
            return '<details class="ans"><summary>정답 · 해설 보기</summary>%s</details>' % inner_h
        if kind == 'think':
            return '<div class="think">%s</div>' % inner_h
        if kind == 'fig':
            return '<figure class="fig">%s<figcaption>%s</figcaption></figure>' % ('\n'.join(inner), md(head)[3:-4])
        raise ValueError(kind)
    for ln in lines:
        m = re.match(r'^:::(\w+)\s*(.*)$', ln)
        if m:
            stack.append((m.group(1), m.group(2), []))
            continue
        if ln.strip() == ':::' and stack:
            k, hd, inner = stack.pop()
            res = close(k, hd, inner)
            (stack[-1][2] if stack else out).append('\n' + res + '\n')
            continue
        (stack[-1][2] if stack else out).append(ln)
    assert not stack, 'unclosed ::: in ' + ctx['ch']
    h = md('\n'.join(out))
    # 3) 블록 되돌리기
    for _ in range(3):
        h = re.sub(r'<p>@@B(\d+)@@</p>', lambda m: blocks[int(m.group(1))], h)
        h = re.sub(r'@@B(\d+)@@', lambda m: blocks[int(m.group(1))], h)
    h = h.replace('\\|', '|')
    h = h.replace('<li>[ ] ', '<li class="chk">')
    h = re.sub(r'<ul>\n<li class="chk">', '<ul class="chk">\n<li class="chk">', h)
    h = re.sub(r'<table>', '<div class="tw"><table>', h).replace('</table>', '</table></div>')
    h = h.replace('<h3>', '<h4>').replace('</h3>', '</h4>').replace('<h2>', '<h3>').replace('</h2>', '</h3>')
    return h

def build(book):
    cfg = json.load(open(os.path.join(HERE, book, 'book.json')))
    src = ''.join(open(f).read() + '\n' for f in sorted(glob.glob(os.path.join(HERE, book, '[0-9]*.md'))))
    chunks = re.split(r'^# ([\w-]+ \| [^|\n]* \| [^|\n]+ \| [^|\n]+)$', src, flags=re.M)
    ctx = {'runs': [], 'nq': 0, 'ch': ''}
    sections, toc, group = [], [], None
    for i in range(1, len(chunks), 2):
        hid, no, title, grp = [x.strip() for x in chunks[i].split('|')]
        body = chunks[i + 1].strip('\n')
        lead = ''
        m = re.match(r'^> (.+)\n', body)
        if m: lead, body = m.group(1), body[m.end():]
        ctx['ch'] = hid
        inner = render(body, ctx)
        inner = inner.replace('<h4>', '<h4>')
        if grp != group:
            toc.append('<b>%s</b>' % html.escape(grp)); group = grp
        label = (no + '. ' if no and no not in ('-',) else '') + title
        toc.append('<a class="l" href="#%s">%s</a>' % (hid, html.escape(label)))
        badge = '<span class="no">%s</span>' % html.escape(no) if no and no != '-' else ''
        sections.append('<section id="%s">\n<h2>%s%s</h2>\n%s\n%s\n</section>' % (
            hid, badge, md(title)[3:-4], ('<p class="lead">%s</p>' % md(lead)[3:-4]) if lead else '', inner))
    nch = sum(1 for i in range(1, len(chunks), 2) if chunks[i].split('|')[1].strip() not in ('-', ''))
    hero = open(os.path.join(HERE, book, 'hero.svg')).read() if os.path.exists(os.path.join(HERE, book, 'hero.svg')) else ''
    css = open(os.path.join(HERE, 'style.css')).read().replace('/*BOOK*/', cfg.get('css', ''))
    common = open(SKIN + 'common.css').read()
    kb = {'toc': '#toc', 'groupSel': 'b', 'linkSel': 'a.l', 'headSel': 'h2', 'btnHost': '.toolbar', 'btnClass': '',
          'hasAns': True, 'ansSel': 'details.ans', 'title': cfg['title'], 'kicker': cfg['kicker'], 'sub': cfg.get('sub', '')}
    today = datetime.date.today()
    page = f'''<!DOCTYPE html>
<html lang="ko">
<head>
<meta charset="UTF-8">
<meta name="viewport" content="width=device-width, initial-scale=1.0">
<title>{html.escape(cfg['doc_title'])}</title>
<meta name="description" content="{html.escape(cfg['desc'])}">
<meta property="og:title" content="{html.escape(cfg['doc_title'])}">
<meta property="og:description" content="{html.escape(cfg['desc'])}">
{FONT}
<style>
{common}
{css}
:root{{--kb-bg:var(--paper);--kb-ink:var(--ink);--kb-sub:var(--sub);--kb-line:var(--line);--kb-line2:var(--line2);--kb-accent:var(--accent);--kb-soft:var(--accent-soft);--kb-on-accent:var(--on-accent);--kb-font:var(--font)}}
</style>
</head>
<body data-book="{book}">
<div class="wrap">
<nav class="toc" id="toc" aria-label="목차">
<a class="brand" href="#top">{html.escape(cfg['kicker'])}</a>
{chr(10).join(toc)}
</nav>
<main id="top">
<header class="cover">
  <div>
    <div class="kicker">{html.escape(cfg['kicker'])}</div>
    <h1>{cfg['title_html']}</h1>
    <p class="desc">{cfg['desc']}</p>
    <ul class="stats"><li><b>{nch}</b><span>개 장과 부록</span></li><li><b>{ctx['nq']}</b><span>개 연습 문제</span></li><li><b>{html.escape(cfg['stat3'][0])}</b><span>{html.escape(cfg['stat3'][1])}</span></li></ul>
    <div class="toolbar">
      <button type="button" id="openAll">해설 전부 펼치기</button>
      <button type="button" id="closeAll">해설 전부 접기</button>
      <button type="button" id="themeBtn">다크/라이트 전환</button>
    </div>
  </div>
  <div class="hero-fig" aria-hidden="true">{hero}</div>
</header>
{chr(10).join(sections)}
<footer>{html.escape(cfg['kicker'])} · {today.year}년 {today.month}월 기준으로 정리. 프로그램 버전이나 시험 규정은 바뀔 수 있으니 공식 사이트에서 다시 확인하세요.</footer>
</main>
</div>
<script>
{open(os.path.join(HERE, 'app.js')).read()}
</script>
<script>
window.__KB__={json.dumps(kb, ensure_ascii=False)};
{open(SKIN + 'pdf.js').read()}
</script>
</body>
</html>
'''
    outp = os.path.join(HERE, 'dist', cfg['file'])
    os.makedirs(os.path.dirname(outp), exist_ok=True)
    open(outp, 'w').write(page)
    print(book, '→', outp, 'chapters', nch, 'questions', ctx['nq'], 'runs', len(ctx['runs']), 'bytes', len(page.encode()))
    return ctx['runs']

def verify_c(runs):
    bad = 0
    with tempfile.TemporaryDirectory() as d:
        for k, r in enumerate(runs):
            src = os.path.join(d, 'a%d.c' % k); exe = os.path.join(d, 'a%d' % k)
            open(src, 'w').write(r['code'])
            cp = subprocess.run(['gcc', '-std=c11', '-Wall', '-Wno-unused-variable', '-Wno-unused-result', '-o', exe, src, '-lm'], capture_output=True, text=True, cwd=d)
            if cp.returncode:
                print('[컴파일 실패]', r['ch'], cp.stderr[:600]); bad += 1; continue
            if cp.stderr.strip():
                print('[경고]', r['ch'], cp.stderr.strip()[:400])
            rp = subprocess.run([exe], input=r['in'], capture_output=True, text=True, cwd=d, timeout=10)
            got = rp.stdout.rstrip('\n')
            if 'out' not in r:
                print('[결과 블록 없음]', r['ch'], repr(got[:120])); bad += 1; continue
            exp = r['out']
            if r['in']:
                pos = 0
                for line in r['in'].split('\n'):
                    if not line: continue
                    j = exp.find(line + '\n', pos)
                    if j < 0 and exp.endswith(line): j = len(exp) - len(line)
                    if j >= 0:
                        exp = exp[:j] + exp[j + len(line) + 1:]; pos = j
            if got.rstrip() != exp.rstrip():
                bad += 1
                print('[출력 다름]', r['ch'], '\n--기대--\n' + exp + '\n--실제--\n' + got)
    print('C 실행 검증:', len(runs), '개 중 문제', bad)
    return bad

if __name__ == '__main__':
    b = sys.argv[1]
    runs = build(b)
    if b == 'c': verify_c(runs)
