@echo off
REM Buduje gre i wrzuca ja na Cloudflare Pages (karierapilkarza.pages.dev)
cd /d "%~dp0"
set PYTHONUTF8=1
py build.py || exit /b 1
npx.cmd -y wrangler pages deploy public --project-name karierapilkarza --branch main --commit-dirty=true
