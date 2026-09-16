# Drovio 官网

<https://drovio.ai> 的站点文件与部署链路。纯静态，无构建步骤。

## 目录

| 路径 | 内容 |
| --- | --- |
| `site/` | 站点根，整目录同步到服务器，结构与线上 URL 一一对应 |
| `site/legal/` | 对外法律文档，简体中文是正本，其余语种由脚本生成 |
| `scripts/deploy.sh` | 整站部署 |
| `scripts/translate-legal.py` | 法律文档翻译 |

## 部署

push 到 `master` 自动部署。本地手动部署：

```bash
./scripts/deploy.sh
```

需要先在仓库根建 `.deploy.env`（不入库）：

```
DEPLOY_TARGET=root@<服务器IP>
```

## 改文案

首页与订单页的文字全在 `site/i18n.js`、`site/order-i18n.js` 里，改完 push 即可，不用动页面文件。

## 法律文档

只改 `site/legal/zh/` 下的简体中文版，然后跑：

```bash
./scripts/translate-legal.py --lang en,th
```

其它语种是生成物，手工改动会被覆盖。
