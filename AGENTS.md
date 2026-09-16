# Drovio 官网

`drovio.ai` 的全部站点文件与部署链路。站点是纯静态的，无构建步骤，`site/` 下的目录结构与线上 URL 一一对应。

## 站点结构

- `site/` — 站点根，部署时整目录同步到服务器，**目录内的任何文件都会上线**
  - `index.html`、`order.html` — 首页与订单页，Claude Design canvas 格式（`<x-dc>` 包裹，`sc-if` / `sc-for` / `{{ }}` 模板），由同目录的 `support.js` 在浏览器里渲染
  - `404.html` — 错误页，与首页同一套 canvas 格式与语言包，文案在 `i18n.js` 的 `nf` 段
  - `i18n.js`、`order-i18n.js` — 两个页面的语言包，运营可直接改文案，不动页面文件
  - `support.js` — canvas 运行时（`dc-runtime` 的构建产物，不要手工编辑）
  - `assets/ds/` — 设计系统，CSS 变量与组件包，页面的配色与字号都取自这里
  - `assets/` — 站点图片
  - `legal/<语种>/` — 对外法律文档，见下
- `scripts/` — 部署与翻译脚本，不参与站点同步
- `env` — 翻译服务配置（含 API 密钥），不入库，见 `env.example`

## 页面约定

- **`404.html` 里的路径一律写绝对路径**（`/support.js`、`/i18n.js`、`/assets/...`、`/#faq`）：nginx 在任意深度的 URL 上渲染它，浏览器以那个 URL 为基准，相对路径会解析到不存在的位置，页面退化成满屏 `{{ }}` 模板原文。首页与订单页只在站点根被访问，不受此限
- 页面文案改 `i18n.js`，不改 `index.html`；`support.js` 是生成物
- 站点四语：泰语、英语、简体中文、繁体中文，语言顺序与默认语种在 `i18n.js` 的 `order` 里，泰语是默认
- 品牌色与字号取 `assets/ds/` 里的 CSS 变量（`--brand-primary` 珊瑚 `#FF5A36`、`--brand-ink` `#1A1A2E`、`--brand-paper` `#FFF8F0`、`--brand-secondary` 深青 `#0F5C5C`），不要另写色值
- logo 矢量正本在 `~/Documents/工作/Drovio/design/logo/`（不入库），站点里用 `assets/logo.png` 或内联 SVG

## 法律文档

- `site/legal/zh/` 是唯一正本，`en/`、`th/` 及以后新增语种一律由 `scripts/translate-legal.py` 生成，**禁止手工编辑非中文译文**（手改会被下次生成覆盖，且会让各语种内容发散）
- 改完中文后跑 `./scripts/translate-legal.py --lang en,th` 同步；新增语种先在脚本的 `LANGS` 里登记名称、自称与术语表再跑 `--lang <代码>`，脚本会连页面带语言切换一起建好。详见 `.claude/skills/translate-legal/SKILL.md`
- 每份文档是自包含 `.html`，样式、页眉页脚与品牌 logo 全部内联；`favicon.svg` 放在 `site/legal/` 根，各页按相对路径 `../favicon.svg` 引用
- 文件名用短横线，不用下划线；三语同名文件互为译本，页眉的语言切换按 `../<语种>/<同名文件>` 相对跳转
- 对外链接写全 `.html` 后缀，形如 <https://drovio.ai/legal/zh/privacy-policy.html>

## 部署

- 目标：正式服务器的 `/var/www/drovio.ai`，nginx 直接伺服，站点公共配置在服务器的 `snippets/drovio-site.conf`
- 自动部署：改动 `site/` 或部署脚本后 push 到 `master` 触发 `.github/workflows/deploy.yml`（rsync over SSH）；仓库 Secrets：`DEPLOY_SSH_KEY`（部署私钥）、`DEPLOY_HOST`（服务器 IP）
- 本地一键部署：`./scripts/deploy.sh`，配置读仓库根 `.deploy.env`（不入库，内容示例 `DEPLOY_TARGET=root@<服务器IP>`）
- rsync 带 `--delete`，**`site/` 是线上的唯一正本**：服务器上不在 `site/` 里的文件会被删除，新增站点文件必须与引用它的改动同一次提交入库
- nginx 侧的约定：`try_files $uri $uri.html $uri/ =404` 后 `error_page 404 /404.html`，状态码保持 404，页面由 `site/404.html` 呈现

## 通用约定

- 服务器 IP、密钥路径只写在被 gitignore 的 `.deploy.env` 里，禁止进入入库文件
- 默认分支 `master`；提交信息遵循 `git-commit` skill
