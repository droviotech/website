#!/usr/bin/env bash
# Drovio 官网部署脚本：把 site/ 整目录同步到 drovio.ai 的站点根
# 例如 site/legal/zh/privacy-policy.html -> https://drovio.ai/legal/zh/privacy-policy.html
#
# 用法：
#   ./scripts/deploy.sh
#
# 配置来源（按优先级）：
#   1. 环境变量 DEPLOY_TARGET（如 root@1.2.3.4）、DEPLOY_PATH（默认 /var/www/drovio.ai）
#   2. 仓库根目录 .deploy.env（不进版本控制，本地一键部署用）
# CI 中 DEPLOY_TARGET 由 workflow 从 Secrets 注入

set -euo pipefail

REPO_ROOT="$(cd "$(dirname "${BASH_SOURCE[0]}")/.." && pwd)"
cd "${REPO_ROOT}"

if [ -z "${DEPLOY_TARGET:-}" ] && [ -f "${REPO_ROOT}/.deploy.env" ]; then
  # shellcheck disable=SC1091
  source "${REPO_ROOT}/.deploy.env"
fi

if [ -z "${DEPLOY_TARGET:-}" ]; then
  echo "错误：未配置部署目标。请设置环境变量 DEPLOY_TARGET=user@host，" >&2
  echo "或在仓库根目录 .deploy.env 中加入 DEPLOY_TARGET=root@服务器IP" >&2
  exit 1
fi

DEPLOY_PATH="${DEPLOY_PATH:-/var/www/drovio.ai}"

# rsync 带 --delete，路径写错会清空目标目录，这里锁死只允许官网站点根及其子目录
case "${DEPLOY_PATH}" in
  /var/www/drovio.ai | /var/www/drovio.ai/?*) ;;
  *)
    echo "错误：DEPLOY_PATH 必须是 /var/www/drovio.ai 或其子目录，当前值 ${DEPLOY_PATH}" >&2
    exit 1
    ;;
esac

if ! command -v rsync >/dev/null 2>&1; then
  echo "错误：未找到 rsync，请先安装（macOS 自带，Linux 可用包管理器安装）" >&2
  exit 1
fi

if [ ! -f "${REPO_ROOT}/site/index.html" ]; then
  echo "错误：site/index.html 不存在，站点目录不完整，终止部署" >&2
  exit 1
fi

echo "==> 部署 ${REPO_ROOT}/site"
echo "==> 目标 ${DEPLOY_TARGET}:${DEPLOY_PATH}"

rsync -az --delete --no-owner --no-group \
  --exclude '.DS_Store' \
  --rsync-path="mkdir -p '${DEPLOY_PATH}' && rsync" \
  site/ "${DEPLOY_TARGET}:${DEPLOY_PATH}/"

echo "==> 部署完成"
