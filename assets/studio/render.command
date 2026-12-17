#!/bin/bash
set -euo pipefail
cd "$(dirname "$0")"
export PATH="$PWD/work/venv/bin:$HOME/.local/bin:/opt/homebrew/bin:/usr/local/bin:$PATH"
mkdir -p work output media reference
if ! command -v uv >/dev/null; then echo '需要 uv 来安装工程依赖'; exit 1; fi
if [[ ! -x work/venv/bin/python3 ]];then uv venv --python 3.13 work/venv;fi
if ! work/venv/bin/python3 -c 'import PIL,numpy,imageio_ffmpeg' 2>/dev/null;then
 UV_LINK_MODE=copy uv pip install --python work/venv/bin/python3 -r requirements.txt
fi
exec work/venv/bin/python3 src/studio.py "$@"
