@echo off
chcp 65001 >nul
start "" http://localhost:8080
python -m http.server 8080
