# -*- coding: utf-8 -*-
"""わけを はなそう ── index.html と offline.appcache を組み立てる唯一の道具。

src/template.html の <!--CORE_JS--> に src/core.js、<!--BENCH_JS--> に src/bench.js（本番基準表）、<!--GEN_JS--> に src/gen.js、<!--UI_JS--> に src/ui.js を埋め込み、
index.html に書く。あわせて version.txt と core.js の APP_VERSION が一致するかを見て、
offline.appcache（端末にしまうファイルの一覧）を md5 入りで書き直す
（中身が変わるたびに一覧も変わる＝古い版が端末に残り続けない）。

使い方＝ python3 tools/build_app.py        終了コード 0=できた / 1=できなかった
"""
import hashlib
import io
import os
import re
import sys

HERE = os.path.dirname(os.path.abspath(__file__))
ROOT = os.path.dirname(HERE)
PARTS = [('<!--ZLINK_JS-->', 'zlink.js'), ('<!--CORE_JS-->', 'core.js'), ('<!--BENCH_JS-->', 'bench.js'), ('<!--GEN_JS-->', 'gen.js'), ('<!--UI_JS-->', 'ui.js')]


def read(p):
    return io.open(p, encoding='utf-8').read()


def md5(p):
    return hashlib.md5(open(p, 'rb').read()).hexdigest()


def main():
    srcs = dict((name, read(os.path.join(ROOT, 'src', name))) for _, name in PARTS)
    tpl = read(os.path.join(ROOT, 'src', 'template.html'))
    m = re.search(r'^\s*WH\.APP_VERSION = (\d+);', srcs['core.js'], re.M)
    if not m:
        sys.exit('✕ src/core.js に APP_VERSION の行がありません')
    ver = int(m.group(1))
    vp = os.path.join(ROOT, 'version.txt')
    if not os.path.exists(vp):
        sys.exit('✕ version.txt がありません')
    raw = read(vp).strip()
    if not re.match(r'^\d+$', raw) or int(raw) != ver:
        sys.exit('✕ version.txt（%s）と APP_VERSION（%d）が一致しません' % (raw, ver))
    # 共通の 見た目（KIDUI・v10）＝正本 vault 30_generated/governance/cc_harness/kid_app/ui_kit/ を そのまま 写した もの（md5 の 照合は check_all）
    kcss = read(os.path.join(ROOT, 'src', 'kidui.css'))
    kjs = read(os.path.join(ROOT, 'src', 'kidui.js')) + read(os.path.join(ROOT, 'src', 'again.js'))   # again.js＝まちがえたとき の 共通部品（12/26）
    if tpl.count('/*KIDUI_CSS*/') != 1 or tpl.count('<!--KIDUI_JS-->') != 1:
        sys.exit('✕ template.html の KIDUI の 埋め込み印が1つずつではありません')
    if '</style' in kcss or '</script' in kjs:
        sys.exit('✕ KIDUI の中に </style か </script が含まれています（埋め込むと壊れる）')
    if tpl.find('<!--KIDUI_JS-->') > tpl.find('<!--UI_JS-->'):
        sys.exit('✕ kidui.js は ui.js より前に置く')
    tpl = tpl.replace('/*KIDUI_CSS*/', kcss.rstrip('\n')).replace('<!--KIDUI_JS-->', kjs.rstrip('\n'))
    # こえ（KVOICE・v11）＝正本 vault kid_app/voice_kit/kvoice.js の 写し（md5 の 照合は check_all）と、make_voice.py が 作る 表 src/voice_map.js
    kv = read(os.path.join(ROOT, 'src', 'kvoice.js'))
    vmp = os.path.join(ROOT, 'src', 'voice_map.js')
    if not os.path.exists(vmp):
        sys.exit('✕ src/voice_map.js が ありません（python3 <vault>/30_generated/governance/cc_harness/kid_app/voice_kit/make_voice.py <アプリ> で 作る）')
    vm = read(vmp)
    if tpl.count('<!--KVOICE_JS-->') != 1 or tpl.count('<!--VOICE_MAP_JS-->') != 1:
        sys.exit('✕ template.html の こえの 埋め込み印が 1つずつでは ありません')
    if '</script' in kv or '</script' in vm:
        sys.exit('✕ こえの JS の 中に </script が 含まれています')
    if tpl.find('<!--KVOICE_JS-->') > tpl.find('<!--CORE_JS-->') or tpl.find('<!--VOICE_MAP_JS-->') > tpl.find('<!--CORE_JS-->'):
        sys.exit('✕ kvoice.js と voice_map.js は core.js より 前に 置く（core.js が 読みこみ時に KV.attach する）')
    vfiles = sorted(set(re.findall(r'"(a/v_[0-9a-f]{10}\.m4a)"', vm)))
    vmiss = [f for f in vfiles if not os.path.exists(os.path.join(ROOT, f))]
    if not vfiles or vmiss:
        sys.exit('✕ こえの ファイルが ありません（%d 本中 %d 本 なし・例 %s）' % (len(vfiles), len(vmiss), vmiss[:3]))
    tpl = tpl.replace('<!--KVOICE_JS-->', kv.rstrip('\n')).replace('<!--VOICE_MAP_JS-->', vm.rstrip('\n'))
    html = tpl
    for mark, name in PARTS:
        if '</script' in srcs[name]:
            sys.exit('✕ %s の中に </script が含まれています（埋め込むと壊れる）' % name)
        if tpl.count(mark) != 1:
            sys.exit('✕ template.html の埋め込み印 %s が1つではありません' % mark)
        html = html.replace(mark, srcs[name].rstrip('\n'))
    # ずかんの 絵が あるのに 大人の画面から 見る入口が 無ければ 止める（K20）
    if 'img/zukan/' in srcs['core.js'] and 'grown-zukan-all' not in tpl:
        sys.exit('✕ ずかんの絵があるのに、おとなのひと の画面に「ずかんの絵を全部見る」の入口がありません（K20）')
    out = os.path.join(ROOT, 'index.html')
    with io.open(out, 'w', encoding='utf-8', newline='\n') as fp:
        fp.write(html)
    icon = os.path.join(ROOT, 'icon.png')
    if not os.path.exists(icon):
        sys.exit('✕ icon.png がありません（python3 tools/make_icon.py で作る）')
    imgdir = os.path.join(ROOT, 'img')
    imgs = sorted(f for f in os.listdir(imgdir) if f.endswith('.png')) if os.path.isdir(imgdir) else []
    # 絵は 66枚（core.js の ITEMS と同じ数）
    n_items = srcs['core.js'].split('var ITEMS = [')[1].split('];')[0].count("{ id: '") if 'var ITEMS = [' in srcs['core.js'] else 0
    if len(imgs) != 66 or n_items != 66:
        sys.exit('✕ img/ の絵が 66枚ではありません（絵 %d枚・一覧 %d件）' % (len(imgs), n_items))
    zdir = os.path.join(ROOT, 'img', 'zukan')
    zimgs = sorted('zukan/' + f for f in os.listdir(zdir) if f.endswith('.png')) if os.path.isdir(zdir) else []
    n_z = len(re.findall(r"\['[a-z_]+', '[^']+'\]", srcs['core.js'].split('var ZUKAN_IMGS')[1].split('];')[0])) if 'var ZUKAN_IMGS' in srcs['core.js'] else 0
    if len(zimgs) != n_z:
        sys.exit('✕ img/zukan/ の絵（%d枚）と core.js の ZUKAN_IMGS（%d）が合いません' % (len(zimgs), n_z))
    # ずかんの「そのほか」（img/zo/<記号>.png・v6）は 共通の 部品 zlink.js の Z.OTHER と 同じ 名前・同じ 数
    # v9（zlink.js 版4）＝Z.OTHER は Z.OTHER_OLD（前の 10）＋Z.ADD（足した 54）＝64
    zoids = []
    for key, want in (('OTHER_OLD', 10), ('ADD', 54)):
        zo = re.search(r"Z\." + key + r" = \[([^\]]*)\]", srcs['zlink.js'])
        part = re.findall(r"'([a-z_]+)'", zo.group(1)) if zo else []
        if len(part) != want:
            sys.exit('✕ zlink.js の Z.%s が %d こ ではありません（%d）' % (key, want, len(part)))
        zoids += part
    if 'Z.OTHER = Z.OTHER_OLD.concat(Z.ADD);' not in srcs['zlink.js']:
        sys.exit('✕ zlink.js の Z.OTHER の 作り方が 変わっています（Z.OTHER_OLD.concat(Z.ADD) で ない）')
    zodir = os.path.join(ROOT, 'img', 'zo')
    zoimgs = sorted(f for f in os.listdir(zodir) if f.endswith('.png')) if os.path.isdir(zodir) else []
    if len(zoids) != 64 or len(set(zoids)) != 64 or zoimgs != sorted(z + '.png' for z in zoids):
        sys.exit('✕ img/zo/ のそのほか（%d枚）と zlink.js の Z.OTHER（%d）が合いません' % (len(zoimgs), len(zoids)))
    imgs = imgs + zimgs + ['zo/' + f for f in zoimgs]
    manifest = (
        'CACHE MANIFEST\n'
        '# わけを はなそう はんすう %d\n'
        '# index.html md5 %s\n'
        '# icon.png md5 %s\n'
        '# img %d files md5 %s\n'
        '# voice %d files md5 %s\n'
        '\nCACHE:\n./\nindex.html\nicon.png\n%s\n%s\n\nNETWORK:\n*\n'
    ) % (ver, md5(out), md5(icon), len(imgs), hashlib.md5(''.join(md5(os.path.join(imgdir, f)) for f in imgs).encode('utf-8')).hexdigest(),
         len(vfiles), hashlib.md5(''.join(md5(os.path.join(ROOT, f)) for f in vfiles).encode('utf-8')).hexdigest(),
         '\n'.join('img/' + f for f in imgs), '\n'.join(vfiles))
    with io.open(os.path.join(ROOT, 'offline.appcache'), 'w', encoding='utf-8', newline='\n') as fp:
        fp.write(manifest)
    print('できました ＝ index.html（%d バイト・はんすう %d・md5 %s）・offline.appcache' % (os.path.getsize(out), ver, md5(out)))


if __name__ == '__main__':
    main()
