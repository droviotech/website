#!/usr/bin/env python3
# -*- coding: utf-8 -*-
"""用混元翻译模型把 site/legal/zh/ 的法律文档翻译成其它语种

简体中文版是唯一正本，其它语种一律由本脚本生成，不要手工改译文。

用法：
  ./scripts/translate-legal.py --lang th              # 重生成泰文版
  ./scripts/translate-legal.py --lang en,th           # 多个语种
  ./scripts/translate-legal.py                        # site/legal/ 下已有的全部语种
  ./scripts/translate-legal.py --lang ja              # 新增语种，连页面一起建
  ./scripts/translate-legal.py --lang en --dry-run    # 只统计，不调用 API
  ./scripts/translate-legal.py --lang en --doc privacy-policy

配置读仓库根目录的 env 文件（不入库），见 env.example。
接口与 prompt 写法依据混元调用指南 https://cloud.tencent.com/document/product/1823/132252：
TokenHub 的 OpenAI 兼容 chat completions，指令与术语表放在单条 user 消息里，
批量片段用 <SEP> 分隔，模型按等量分隔符返回，便于按下标对齐。

已有语种只替换页面的 <article>，head、页眉与页脚保持原样；
新增语种以中文页为模板生成整页，并给所有语种的页面补上语言切换入口。
"""

import argparse
import hashlib
import json
import os
import re
import sys
import time
import urllib.error
import urllib.request
from concurrent.futures import ThreadPoolExecutor

REPO_ROOT = os.path.dirname(os.path.dirname(os.path.abspath(__file__)))
DOC_DIR = os.path.join(REPO_ROOT, 'site', 'legal')
CACHE_PATH = os.path.join(REPO_ROOT, '.translate-cache.json')
DOCS = ('privacy-policy', 'user-service-agreement', 'mobile-privacy-policy')
SOURCE_LANG = 'zh'
SEP = '<SEP>'
SITE_BASE = 'https://drovio.ai/legal'
# 官方「风格翻译」用法：描述目标风格，模型据此调整用词与句式，法律合同是其列举的风格之一
DEFAULT_STYLE = '法律合同：用词严谨、句式完整的正式书面语，不加译注、不解释、不改写条款含义'

# 需要逐片段翻译的块级标签，文档由 Markdown 渲染而来，结构规整
BLOCK_RE = re.compile(r'<(h1|h2|h3|h4|p|th|td)(\s[^>]*)?>(.*?)</\1>', re.S)
# 直接放文本、内部没有 <p> 的列表项
BARE_LI_RE = re.compile(r'<li(\s[^>]*)?>(?!\s*<p[\s>])(.*?)</li>', re.S)

# 所有语种共用：品牌、产品专名与第三方服务名，一律保持原文
COMMON_GLOSSARY = [
    ('Drovio', 'Drovio'),
    ('LINE', 'LINE'),
    ('PDPA', 'PDPA'),
    ('LY Corporation', 'LY Corporation'),
    ('Rabbit LINE Pay', 'Rabbit LINE Pay'),
    ('微信支付', 'WeChat Pay'),
    ('支付宝', 'Alipay'),
    ('User ID', 'User ID'),
    ('LIFF', 'LIFF'),
]

# 各目标语种：name 给模型看，label 是语言切换里的自称，glossary 与既有译本对齐
LANGS = {
    'en': {
        'name': '英语',
        'label': 'English',
        'glossary': [
            ('C 端小程序', 'Mini App'),
            ('柜机终端', 'vending machine terminal'),
            ('IC 卡', 'IC card'),
            ('套餐', 'package'),
            ('泰铢', 'THB'),
            ('取水', 'water dispensing'),
            ('取水额度', 'water dispensing credit'),
            ('购买额度', 'purchased credit'),
            ('赠送额度', 'bonus credit'),
            ('充值', 'top-up'),
            ('纯水', 'purified water'),
            ('矿化水', 'mineralized water'),
            ('个人数据', 'personal data'),
            ('数据控制者', 'data controller'),
            ('数据主体', 'data subject'),
            ('隐私政策', 'Privacy Policy'),
            ('用户服务协议', 'Terms of Service'),
            ('您', 'you'),
            ('我们', 'we'),
        ],
        'rules': ['拼写用英式英语（authorisation、organisation、recognise 一类写法），全篇保持一致。',
                  '「C 端小程序」整体译作 Mini App，不得把「C 端」当成修饰语留在译文里。'],
    },
    'th': {
        'name': '泰语',
        'label': 'ไทย',
        'glossary': [
            ('C 端小程序', 'มินิแอป'),
            ('柜机终端', 'ตู้จำหน่ายน้ำ'),
            ('IC 卡', 'บัตร IC'),
            ('泰铢', 'บาท'),
            ('套餐', 'แพ็กเกจ'),
            ('隐私政策', 'นโยบายความเป็นส่วนตัว'),
            ('用户服务协议', 'ข้อตกลงการให้บริการ'),
            ('个人数据', 'ข้อมูลส่วนบุคคล'),
            ('数据控制者', 'ผู้ควบคุมข้อมูลส่วนบุคคล'),
            ('数据主体', 'เจ้าของข้อมูลส่วนบุคคล'),
            ('您', 'ท่าน'),
            ('我们', 'เรา'),
        ],
        'rules': ['泰语排版：重复符号 ๆ 前保留一个空格（写作 ต่าง ๆ），称呼用户一律用敬语 ท่าน，不用 คุณ。'],
    },
    'ja': {'name': '日语', 'label': '日本語', 'glossary': [], 'rules': []},
    'ko': {'name': '韩语', 'label': '한국어', 'glossary': [], 'rules': []},
    'vi': {'name': '越南语', 'label': 'Tiếng Việt', 'glossary': [], 'rules': []},
    'id': {'name': '印尼语', 'label': 'Bahasa Indonesia', 'glossary': [], 'rules': []},
    'ms': {'name': '马来语', 'label': 'Bahasa Melayu', 'glossary': [], 'rules': []},
    'zh-Hant': {'name': '繁体中文', 'label': '繁體中文', 'glossary': [], 'rules': []},
}
LANG_LABELS = dict({SOURCE_LANG: '中文'}, **{k: v['label'] for k, v in LANGS.items()})


def load_env(path):
    """读 KEY=VALUE 形式的配置，已存在的环境变量优先"""
    if not os.path.exists(path):
        return
    with open(path, encoding='utf-8') as fh:
        for line in fh:
            line = line.strip()
            if not line or line.startswith('#') or '=' not in line:
                continue
            key, _, value = line.partition('=')
            key, value = key.strip(), value.strip().strip('"\'')
            if key and key not in os.environ:
                os.environ[key] = value


def config():
    base = os.environ.get('TRANSLATE_BASE_URL', '').rstrip('/')
    key = os.environ.get('TRANSLATE_API_KEY', '')
    model = os.environ.get('TRANSLATE_MODEL', '')
    missing = [n for n, v in (('TRANSLATE_BASE_URL', base),
                              ('TRANSLATE_API_KEY', key),
                              ('TRANSLATE_MODEL', model)) if not v]
    if missing:
        sys.exit(f'错误：env 中缺少 {"、".join(missing)}，请照 env.example 填好后重试')
    url = base if base.endswith('/chat/completions') else base + '/chat/completions'

    def optional_float(name):
        raw = os.environ.get(name, '').strip()
        return float(raw) if raw else None

    return {
        'url': url,
        'key': key,
        'model': model,
        'style': os.environ.get('TRANSLATE_STYLE', '').strip() or DEFAULT_STYLE,
        'temperature': optional_float('TRANSLATE_TEMPERATURE'),
        'top_p': optional_float('TRANSLATE_TOP_P'),
        'concurrency': int(os.environ.get('TRANSLATE_CONCURRENCY', '4')),
        # hy-mt2 系列最大输入与输出均为 4k token，按源文字符数保守切批
        'batch_chars': int(os.environ.get('TRANSLATE_BATCH_CHARS', '900')),
        'batch_items': int(os.environ.get('TRANSLATE_BATCH_ITEMS', '25')),
        'timeout': int(os.environ.get('TRANSLATE_TIMEOUT', '120')),
    }


def existing_langs():
    """site/legal/ 下已有的目标语种目录"""
    return sorted(d for d in os.listdir(DOC_DIR)
                  if os.path.isdir(os.path.join(DOC_DIR, d)) and d != SOURCE_LANG)


def collect_blocks(article):
    """取出 article 里所有待翻译片段，返回 [(起, 止, 原文)]，按出现位置排序"""
    spans = []
    for m in BLOCK_RE.finditer(article):
        inner = m.group(3)
        if '<p' in inner or '<ul' in inner or '<table' in inner:
            continue  # 含嵌套块的外层容器交给内层处理
        spans.append((m.start(3), m.end(3), inner))
    for m in BARE_LI_RE.finditer(article):
        inner = m.group(2)
        if '<ul' in inner or '<table' in inner:
            continue
        spans.append((m.start(2), m.end(2), inner))
    spans.sort()
    result, last_end = [], -1
    for start, end, text in spans:
        if start < last_end:
            continue
        if text.strip():
            result.append((start, end, text))
            last_end = end
    return result


def build_prompt(items, lang, style):
    """按官方模板拼 user 消息：术语表前置 + 风格指定 + 结构化约束（多段时再加分隔符规则）

    只有一段时不提分隔符，否则模型会在译文里自行插入 <SEP> 导致切分错位。
    """
    conf = LANGS[lang]
    glossary = '\n'.join(f'{a} 翻译成 {b}' for a, b in COMMON_GLOSSARY + conf['glossary'])
    multi = len(items) > 1
    scope = (f'source_text 由多个片段组成，片段之间以 {SEP} 分隔。' if multi else '')
    rules = [
        '结构锁定：绝对保持原有的 HTML 标签、属性和层级完全不变。',
        '选择性翻译：仅翻译面向用户展示的可见文本内容，译文中不得残留任何中文字符。',
        '禁止修改：严禁翻译或更改任何代码标签、键名 (Key)、变量占位符或代码属性；'
        '数字、金额、日期、邮箱、网址、条款编号原样保留；\n   '
        '英文专有名词、产品术语与缩写（如 User ID、LIFF、Cookie、RO、PP、Thai FDA、公司英文名）'
        '一律保持英文原文。',
    ]
    if multi:
        rules.append(f'分隔符：必须在译文中保留等量的 {SEP}，绝对不可遗漏、转义或翻译该符号，'
                     '并注意分隔符的位置。')
    else:
        rules.append(f'译文中不得出现 {SEP} 这个符号。')
    rules.extend(conf['rules'])
    rules.append('注意只需要输出翻译后的结果，不要额外解释。')
    numbered = '\n'.join(f'{i + 1}. {r}' for i, r in enumerate(rules))
    return f'''参考下面的翻译：
{glossary}

# 任务目标
将下方 source_text 中的 HTML 格式数据翻译为 {conf['name']}。{scope}
注意翻译的风格要严格符合【{style}】

# 严格约束
{numbered}

# 数据输入
{SEP.join(items)}'''


def call_api(cfg, items, lang):
    """翻译一批片段，返回等长的译文列表"""
    payload = {
        'model': cfg['model'],
        'messages': [{'role': 'user', 'content': build_prompt(items, lang, cfg['style'])}],
        'stream': False,
    }
    if cfg['temperature'] is not None:
        payload['temperature'] = cfg['temperature']
    if cfg['top_p'] is not None:
        payload['top_p'] = cfg['top_p']
    body = json.dumps(payload, ensure_ascii=False).encode('utf-8')

    last_error = None
    for attempt in range(3):
        req = urllib.request.Request(cfg['url'], data=body, method='POST', headers={
            'Content-Type': 'application/json',
            'Authorization': f'Bearer {cfg["key"]}',
        })
        try:
            with urllib.request.urlopen(req, timeout=cfg['timeout']) as resp:
                data = json.loads(resp.read().decode('utf-8'))
            content = data['choices'][0]['message']['content'].strip()
            if len(items) == 1:
                # 单段模式下译文里不该有分隔符，模型偶尔仍会带出来，直接剔除
                return [content.replace(SEP, ' ').strip()]
            parts = [p.strip() for p in content.split(SEP)]
            if len(parts) == len(items):
                return parts
            last_error = f'返回片段数 {len(parts)} 与输入 {len(items)} 不符'
        except urllib.error.HTTPError as exc:
            last_error = f'HTTP {exc.code}: {exc.read().decode("utf-8", "replace")[:200]}'
        except (urllib.error.URLError, KeyError, IndexError, json.JSONDecodeError) as exc:
            last_error = f'{type(exc).__name__}: {exc}'
        time.sleep(2 * (attempt + 1))
    raise RuntimeError(last_error)


def build_batches(texts, cfg):
    """按源文字符数与片段数切批，避免超出模型 4k 输入上限"""
    batches, cur, cur_chars = [], [], 0
    for t in texts:
        if cur and (cur_chars + len(t) > cfg['batch_chars'] or len(cur) >= cfg['batch_items']):
            batches.append(cur)
            cur, cur_chars = [], 0
        cur.append(t)
        cur_chars += len(t)
    if cur:
        batches.append(cur)
    return batches


def digest_of(cfg, lang, text):
    """缓存键带上语种、模型与风格，换任一项重跑时不会误命中旧译文"""
    raw = f'{lang}\x00{cfg["model"]}\x00{cfg["style"]}\x00{text}'
    return hashlib.sha1(raw.encode('utf-8')).hexdigest()


def translate_all(cfg, lang, texts, cache, use_cache):
    """带缓存与并发的批量翻译，整批失败时退化为逐段翻译，结果写进 cache"""
    todo = []
    for t in texts:
        if use_cache and digest_of(cfg, lang, t) in cache:
            continue
        if t not in todo:
            todo.append(t)
    if not todo:
        print(f'==> {lang}：全部命中缓存，无需调用 API')
        return

    batches = build_batches(todo, cfg)
    print(f'==> {lang}（{LANGS[lang]["name"]}）待翻译 {len(todo)} 段、{sum(len(t) for t in todo)} 字，'
          f'分 {len(batches)} 批，并发 {cfg["concurrency"]}')

    def run(batch):
        try:
            return batch, call_api(cfg, batch, lang), None
        except RuntimeError as exc:
            if len(batch) == 1:
                return batch, None, str(exc)
            out, err = [], None
            for one in batch:
                try:
                    out.append(call_api(cfg, [one], lang)[0])
                except RuntimeError as inner:
                    out.append(None)
                    err = str(inner)
            return batch, out, err

    done, failed = 0, []
    with ThreadPoolExecutor(max_workers=cfg['concurrency']) as pool:
        for batch, result, err in pool.map(run, batches):
            if result is None:
                failed.extend(batch)
                print(f'    [失败] {len(batch)} 段：{err}')
                continue
            for src, dst in zip(batch, result):
                if dst:
                    cache[digest_of(cfg, lang, src)] = dst
                else:
                    failed.append(src)
            done += len(batch)
            print(f'    已完成 {done}/{len(todo)} 段' + (f'（{err}）' if err else ''))
            with open(CACHE_PATH, 'w', encoding='utf-8') as fh:
                json.dump(cache, fh, ensure_ascii=False)

    if failed:
        print(f'==> {lang}：有 {len(failed)} 段未翻译成功，这些位置保留中文原文，重跑可续传')


def render(article, blocks, cfg, lang, cache):
    """把译文按原位置回填，未译成功的片段保留原文"""
    out, cursor = [], 0
    for start, end, text in blocks:
        out.append(article[cursor:start])
        out.append(cache.get(digest_of(cfg, lang, text), text))
        cursor = end
    out.append(article[cursor:])
    return ''.join(out)


def lang_nav(lang, doc, langs):
    """页眉的语言切换，当前语种标 aria-current"""
    return '\n'.join(
        f'      <a href="../{l}/{doc}.html" lang="{l}" hreflang="{l}"'
        + (' aria-current="page"' if l == lang else '')
        + f'>{LANG_LABELS[l]}</a>'
        for l in langs)


def alternates(doc, langs):
    return '\n'.join(f'    <link rel="alternate" hreflang="{l}" href="{SITE_BASE}/{l}/{doc}.html">'
                     for l in langs)


def sync_nav(langs):
    """所有语种页面的语言切换与 alternate 按当前语种集合重建"""
    for lang in langs:
        for doc in DOCS:
            path = os.path.join(DOC_DIR, lang, f'{doc}.html')
            if not os.path.exists(path):
                continue
            s = open(path, encoding='utf-8').read()
            s = re.sub(r'(<nav class="langs">\n).*?(\n    </nav>)',
                       lambda m: m.group(1) + lang_nav(lang, doc, langs) + m.group(2), s, flags=re.S)
            s = re.sub(r'(?:    <link rel="alternate"[^>]*>\n?)+',
                       alternates(doc, langs) + '\n', s, count=1)
            open(path, 'w', encoding='utf-8').write(s)


def write_page(lang, doc, article, meta, out_dir, langs):
    """已有语种只换 article；新语种以中文页为模板生成整页"""
    target = os.path.join(DOC_DIR, lang, f'{doc}.html')
    if os.path.exists(target):
        page = open(target, encoding='utf-8').read()
        page = re.sub(r'<article>.*?</article>', lambda _: article, page, count=1, flags=re.S)
    else:
        page = open(os.path.join(DOC_DIR, SOURCE_LANG, f'{doc}.html'), encoding='utf-8').read()
        other = DOCS[1] if doc == DOCS[0] else DOCS[0]
        page = page.replace(f'<html lang="{SOURCE_LANG}">', f'<html lang="{lang}">', 1)
        page = re.sub(r'<title>.*?</title>', lambda _: f'<title>{meta["title"]}</title>',
                      page, count=1, flags=re.S)
        page = re.sub(r'(<meta name="description" content=")[^"]*(")',
                      lambda m: m.group(1) + meta['description'].replace('"', '&quot;') + m.group(2),
                      page, count=1)
        page = page.replace(f'{SITE_BASE}/{SOURCE_LANG}/{doc}.html', f'{SITE_BASE}/{lang}/{doc}.html')
        page = re.sub(r'<article>.*?</article>', lambda _: article, page, count=1, flags=re.S)
        page = re.sub(r'(<a href="' + re.escape(other) + r'\.html">).*?(</a>)',
                      lambda m: m.group(1) + meta['other_doc'] + m.group(2), page, count=1, flags=re.S)
        page = re.sub(r'(<nav class="langs">\n).*?(\n    </nav>)',
                      lambda m: m.group(1) + lang_nav(lang, doc, langs) + m.group(2), page, flags=re.S)
        page = re.sub(r'(?:    <link rel="alternate"[^>]*>\n?)+', alternates(doc, langs) + '\n',
                      page, count=1)
    out_path = os.path.join(out_dir, f'{doc}.html')
    os.makedirs(out_dir, exist_ok=True)
    with open(out_path, 'w', encoding='utf-8') as fh:
        fh.write(page)
    return out_path


def source_meta(doc):
    """新语种建页时要一并翻译的页面文案"""
    page = open(os.path.join(DOC_DIR, SOURCE_LANG, f'{doc}.html'), encoding='utf-8').read()
    other = DOCS[1] if doc == DOCS[0] else DOCS[0]
    other_name = '用户服务协议' if other == 'user-service-agreement' else '隐私政策'
    return {
        'title': re.search(r'<title>(.*?)</title>', page, re.S).group(1),
        'description': re.search(r'<meta name="description" content="(.*?)"', page, re.S).group(1),
        'other_doc': other_name,
    }


def main():
    parser = argparse.ArgumentParser(description='把中文法律文档翻译成其它语种')
    parser.add_argument('--lang', help=f'逗号分隔的语种代码，可选 {"、".join(LANGS)}；'
                                       '省略则处理 site/legal/ 下已有的全部语种')
    parser.add_argument('--doc', choices=DOCS + ('all',), default='all')
    parser.add_argument('--dry-run', action='store_true', help='只统计待翻译片段')
    parser.add_argument('--out-dir', help='译文输出目录，默认就地覆盖 site/legal/<语种>')
    parser.add_argument('--no-cache', action='store_true', help='忽略已有缓存重新翻译')
    args = parser.parse_args()

    load_env(os.path.join(REPO_ROOT, 'env'))
    targets = [l.strip() for l in args.lang.split(',')] if args.lang else existing_langs()
    unknown = [l for l in targets if l not in LANGS]
    if unknown:
        sys.exit(f'错误：未登记的语种 {"、".join(unknown)}，'
                 f'请先在脚本的 LANGS 里补上名称、自称与术语表')
    docs = DOCS if args.doc == 'all' else (args.doc,)

    sources = {}
    for doc in docs:
        path = os.path.join(DOC_DIR, SOURCE_LANG, f'{doc}.html')
        article = re.search(r'<article>.*?</article>',
                            open(path, encoding='utf-8').read(), re.S).group(0)
        sources[doc] = (article, collect_blocks(article))
        print(f'{doc}: {len(sources[doc][1])} 段、'
              f'{sum(len(t) for _, _, t in sources[doc][1])} 字')

    texts = list(dict.fromkeys(t for doc in docs for _, _, t in sources[doc][1]))
    if args.dry_run:
        fake = {'batch_chars': int(os.environ.get('TRANSLATE_BATCH_CHARS', '900')),
                'batch_items': int(os.environ.get('TRANSLATE_BATCH_ITEMS', '25'))}
        print(f'==> dry-run，未调用 API；目标语种 {"、".join(targets)}，'
              f'每个语种去重后 {len(texts)} 段、{len(build_batches(texts, fake))} 批请求')
        return

    cfg = config()
    cache = {}
    if not args.no_cache and os.path.exists(CACHE_PATH):
        with open(CACHE_PATH, encoding='utf-8') as fh:
            cache = json.load(fh)
    print(f'==> 模型 {cfg["model"]}，风格【{cfg["style"]}】')

    new_langs = [l for l in targets if not os.path.isdir(os.path.join(DOC_DIR, l))]
    all_langs = [SOURCE_LANG] + sorted(set(existing_langs()) | set(targets),
                                       key=lambda l: list(LANGS).index(l))

    for lang in targets:
        meta_texts = []
        for doc in docs:
            target = os.path.join(DOC_DIR, lang, f'{doc}.html')
            if not os.path.exists(target):
                meta_texts.extend(source_meta(doc).values())
        translate_all(cfg, lang, texts + meta_texts, cache, not args.no_cache)

        out_dir = args.out_dir or os.path.join(DOC_DIR, lang)
        for doc in docs:
            article, blocks = sources[doc]
            translated = render(article, blocks, cfg, lang, cache)
            m = source_meta(doc)
            meta = {k: cache.get(digest_of(cfg, lang, v), v) for k, v in m.items()}
            print(f'==> 已写出 {write_page(lang, doc, translated, meta, out_dir, all_langs)}')

    if new_langs and not args.out_dir:
        sync_nav(all_langs)
        print(f'==> 新增语种 {"、".join(new_langs)}，已给所有语种页面补上语言切换入口')


if __name__ == '__main__':
    main()
