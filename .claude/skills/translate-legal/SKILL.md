---
name: translate-legal
description: 翻译或重新生成 Drovio 法律文档（用户服务协议、隐私政策）的非简体中文版本。当用户说「把用户协议翻译成日语」「隐私政策要一份韩文版」「重新生成泰文版」「英文版法律文档更新一下」「加个越南语」之类时使用。改动 site/legal/ 下任何非简体中文文件前也要先读本技能——简体中文版是唯一正本，其它语种一律由脚本生成，不得手工编辑。
---

# 法律文档翻译

## 铁律

`site/legal/zh/` 是唯一正本。**其它语种目录下的文件是生成物，任何情况下都不要手工编辑正文**——包括「只改一个词」「顺手修个错别字」。要改内容，改中文版，然后跑脚本重新生成受影响的语种。

手工改译文会造成两个后果：下次跑脚本时改动被覆盖；以及各语种内容悄悄发散，法律文本出现不一致。

## 怎么跑

翻译服务配置在仓库根 `env`（不入库，模板 `env.example`）。确认 `TRANSLATE_API_KEY` 已填，然后：

```bash
./scripts/translate-legal.py --lang th          # 重新生成泰文版
./scripts/translate-legal.py --lang en,th       # 多个语种
./scripts/translate-legal.py                    # site/legal/ 下已有的全部语种
./scripts/translate-legal.py --lang ja          # 新增语种，连页面一起建
```

常用开关：`--dry-run` 只统计不调 API，`--doc privacy-policy` 只处理一篇，`--out-dir <目录>` 输出到别处先比对，`--no-cache` 忽略缓存重译。

译文按「语种 + 模型 + 风格 + 原文」哈希缓存在 `.translate-cache.json`，所以中文只改了几段时，重跑只会翻译那几段，其余走缓存不重复计费；中断后重跑也能续传。

## 新增语种

1. 先在 `scripts/translate-legal.py` 的 `LANGS` 里登记：`name`（中文名，给模型）、`label`（语言切换里的自称，如 `日本語`）、`glossary`（术语对照）、`rules`（该语种特有的书写约定）。脚本已预置 ja、ko、vi、id、ms、zh-Hant 的名称与自称，术语表为空，可直接用，但**术语表空着译文质量会打折**，重要语种应补。
2. 跑 `--lang <代码>`。脚本会以中文页为模板生成整页（含翻译 title、description、页脚文档名），并给所有语种的页面补上新语种的语言切换入口与 `hreflang`。
3. 新增文件必须与本次改动一起提交——部署带 `--delete`，漏提交会被线上删掉。

## 术语表怎么定

`COMMON_GLOSSARY` 是所有语种共用的品牌与专名（Drovio、LINE、PDPA、Rabbit LINE Pay、WeChat Pay、Alipay、User ID、LIFF），一律保持原文。各语种自己的 `glossary` 用来对齐既有译本的用词。

改动术语表后，受影响的段落不会自动失效（缓存键不含术语表）。要让它重译，删掉 `.translate-cache.json` 里对应条目，或整个删掉重跑。

## 跑完必须校验

```bash
python3 - <<'PY'
import re
for lang in ('en', 'th'):
    for doc in ('privacy-policy', 'user-service-agreement'):
        new = open(f'site/legal/{lang}/{doc}.html', encoding='utf-8').read()
        zh = open(f'site/legal/zh/{doc}.html', encoding='utf-8').read()
        na = re.search(r'<article>.*?</article>', new, re.S).group(0)
        za = re.search(r'<article>.*?</article>', zh, re.S).group(0)
        tags = lambda s: re.findall(r'</?([a-z0-9]+)', s)
        cn = re.findall(r'[一-鿿]+', re.sub(r'<[^>]+>', '', na))
        print(f'{lang}/{doc}: 标签一致 {tags(na) == tags(za)} | 残留中文 {len(cn)} | <SEP> {na.count("<SEP>")}')
PY
```

三项都要过：**标签序列与中文版逐个一致**（结构没被模型改坏）、**残留中文 0**、**`<SEP>` 残留 0**。页眉语言切换里的「中文」是链接标签，不算残留。

有残留中文时，多半是某个中文修饰语没被术语表覆盖（例如英文版曾把「C 端小程序」译成 `C 端 Mini App`）。补 `glossary` 或 `rules`，删掉缓存里对应条目后重跑。

## 上线

改动 `site/legal/` 后 push 到 `master`，`deploy.yml` 自动同步整站到 <https://drovio.ai>；本地可跑 `./scripts/deploy.sh`。对外链接写全 `.html` 后缀，形如 <https://drovio.ai/legal/zh/privacy-policy.html>。

## 交付时要说明的

机器翻译只能保证结构、术语与体例一致，**保证不了法律表述的准确性**。交付新语种或大幅改动时，明确提示需要母语者或法务复核，不要让人误以为可以直接生效。
