@echo off
chcp 65001 >nul
title 司雅博 - 课程综合网页开发项目
echo ============================================
echo   司雅博 24001011026 课程综合网页开发项目
echo   正在启动服务: http://localhost:1026
echo ============================================

cd /d "%~dp0backend"

if not exist node_modules (
  echo [1/2] 未检测到依赖，正在安装（优先 cnpm）...
  call cnpm i
  if errorlevel 1 (
    echo cnpm 安装失败，改用 npm...
    call npm i
  )
)

echo [2/2] 启动 Express 服务...
node app.js

pause
