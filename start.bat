@echo off
chcp 65001 >nul
title GarageFeed — Запуск

echo.
echo  ╔══════════════════════════════════════════╗
echo  ║     🚗  GarageFeed — Auto Social         ║
echo  ║     Социальная сеть для автомобилистов    ║
echo  ╚══════════════════════════════════════════╝
echo.

:: Проверка node
where node >nul 2>nul
if %errorlevel% neq 0 (
    echo [ОШИБКА] Node.js не найден! Установите его с https://nodejs.org
    pause
    exit /b 1
)

:: Проверка зависимостей
if not exist "node_modules" (
    echo [INFO] Установка корневых зависимостей...
    call npm install
)
if not exist "server\node_modules" (
    echo [INFO] Установка зависимостей сервера...
    cd server && call npm install && cd ..
)
if not exist "client\node_modules" (
    echo [INFO] Установка зависимостей клиента...
    cd client && call npm install && cd ..
)

:: Проверка базы данных
if not exist "server\prisma\dev.db" (
    echo [INFO] Создание базы данных...
    cd server
    call npx prisma migrate dev --name init
    echo [INFO] Заполнение демо-данными...
    call npx prisma db seed
    cd ..
)

echo.
echo  [OK] Запуск сервера (порт 3001)...
start /b cmd /c "cd /d %~dp0server && npx ts-node-dev --respawn --transpile-only src/index.ts"

:: Ждём пока сервер поднимется
timeout /t 3 /nobreak >nul

echo  [OK] Запуск клиента (порт 5173)...
start /b cmd /c "cd /d %~dp0client && npx vite --host"

:: Ждём пока Vite поднимется
timeout /t 4 /nobreak >nul

echo.
echo  ✅ Всё запущено!
echo.
set "LOCAL_IP="
for /f %%i in ('powershell -NoProfile -Command "(Get-NetIPAddress -AddressFamily IPv4 ^| Where-Object { $_.IPAddress -ne '127.0.0.1' -and $_.IPAddress -notlike '169.254*' -and $_.InterfaceAlias -notmatch 'Loopback^|vEthernet^|Hamachi^|VPN^|Virtual' } ^| Select-Object -First 1 -ExpandProperty IPAddress)"') do set "LOCAL_IP=%%i"
if not defined LOCAL_IP set "LOCAL_IP=localhost"

echo  Фронтенд:  http://localhost:5173
echo  API:       http://localhost:3001
echo.
echo  Вход с телефона (в той же Wi-Fi сети):
echo    http://%LOCAL_IP%:5173
echo  Если не открывается — проверьте, что телефон и ПК в одной сети.
echo.
echo  Демо-аккаунты:
echo    alex@garage.app / password123
echo    maria@garage.app / password123
echo    ivan@garage.app / password123
echo.

:: Открываем браузер
start http://localhost:5173

echo  Нажмите любую клавишу для остановки серверов...
pause >nul

echo.
echo  Остановка серверов...
taskkill /f /im node.exe >nul 2>nul
echo  [OK] Серверы остановлены. До встречи! 🏁
timeout /t 2 /nobreak >nul
