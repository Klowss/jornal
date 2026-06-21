@echo off
setlocal EnableExtensions

set "ROOT=%~dp0"
set "BACKEND=%ROOT%backend"
set "PHP=C:\xampp\php\php.exe"
set "MYSQL=C:\xampp\mysql\bin\mysql.exe"

echo.
echo === Jornal IFNMG - iniciar backend ===
echo.

if not exist "%PHP%" (
    echo [ERRO] PHP do XAMPP nao encontrado em %PHP%
    pause
    exit /b 1
)

if not exist "%MYSQL%" (
    echo [ERRO] MySQL do XAMPP nao encontrado em %MYSQL%
    pause
    exit /b 1
)

if not exist "%BACKEND%\artisan" (
    echo [ERRO] Backend Laravel nao encontrado em:
    echo %BACKEND%
    pause
    exit /b 1
)

echo Verificando MySQL...
"%MYSQL%" -uroot -e "SELECT 1;" >nul 2>nul
if errorlevel 1 (
    echo [AVISO] MySQL nao esta ligado. Tentando iniciar pelo XAMPP...
    if exist "C:\xampp\mysql_start.bat" (
        start "" /MIN "C:\xampp\mysql_start.bat"
    ) else (
        echo [ERRO] Nao encontrei o mysql_start.bat do XAMPP.
        echo Abra o XAMPP Control Panel e clique em Start no MySQL.
        pause
        exit /b 1
    )

    timeout /t 5 /nobreak >nul
    "%MYSQL%" -uroot -e "SELECT 1;" >nul 2>nul
    if errorlevel 1 (
        echo [ERRO] Nao consegui conectar ao MySQL.
        echo Abra o XAMPP Control Panel e clique em Start no MySQL.
        pause
        exit /b 1
    )
)
echo [OK] MySQL ligado.

netstat -ano | findstr ":8000" | findstr "LISTENING" >nul
if not errorlevel 1 (
    echo [AVISO] A porta 8000 ja esta em uso.
    echo Se o backend ja estiver rodando, abra o login e tente entrar.
    echo Para reiniciar, feche o processo que usa a porta 8000.
    pause
    exit /b 0
)

cd /d "%BACKEND%"

echo Ajustando .env para o banco do XAMPP...
powershell -NoProfile -ExecutionPolicy Bypass -Command ^
 "$p='.env';" ^
 "$pairs=@{APP_ENV='local';APP_DEBUG='true';APP_URL='http://localhost:8000';DB_CONNECTION='mysql';DB_HOST='127.0.0.1';DB_PORT='3306';DB_DATABASE='jornal_ifnmg';DB_USERNAME='root';DB_PASSWORD=''};" ^
 "$lines=Get-Content -LiteralPath $p;" ^
 "foreach($k in $pairs.Keys){$found=$false;$lines=$lines|ForEach-Object{if($_ -match ('^'+[regex]::Escape($k)+'=')){$found=$true; $k+'='+$pairs[$k]}else{$_}};if(-not $found){$lines += ($k+'='+$pairs[$k])}};" ^
 "Set-Content -LiteralPath $p -Value $lines"

echo Limpando cache do Laravel...
"%PHP%" artisan optimize:clear
if errorlevel 1 (
    echo [ERRO] Laravel nao conseguiu limpar cache.
    echo Tente rodar o setup completo ou verifique as dependencias Composer.
    pause
    exit /b 1
)

echo Garantindo banco jornal_ifnmg...
"%MYSQL%" -uroot -e "CREATE DATABASE IF NOT EXISTS jornal_ifnmg CHARACTER SET utf8mb4 COLLATE utf8mb4_unicode_ci;"

echo Garantindo senhas de teste...
"%MYSQL%" -uroot jornal_ifnmg -e "UPDATE users SET password='$2y$12$vX8IlOHusfMgoMTOVvx1zu3EZHTBwXkZwVJhv3LXCc5BV8yN59OFa', status='active' WHERE email='ana@aluno.ifnmg.edu.br';"

echo Sincronizando frontend com o servidor Laravel...
xcopy "%ROOT%frontend\css" "%BACKEND%\public\css" /E /I /Y >nul
xcopy "%ROOT%frontend\js" "%BACKEND%\public\js" /E /I /Y >nul

echo.
echo [OK] Backend pronto.
echo Login: http://localhost:8000/login
echo API:   http://localhost:8000/api
echo.
echo Este terminal precisa ficar aberto.
echo Para parar o backend, pressione CTRL+C.
echo.

start "" powershell -NoProfile -WindowStyle Hidden -Command "Start-Sleep -Seconds 2; Start-Process 'http://localhost:8000/login'"
"%PHP%" artisan serve --host=127.0.0.1 --port=8000

endlocal
