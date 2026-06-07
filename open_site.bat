@echo off
setlocal

REM If an argument is provided, use it as the URL; otherwise use a default
if "%~1"=="" (
	set "URL=https://google.com"
) else (
	set "URL=%~1"
)

REM Open the URL in the system's default browser
start "" "%URL%"

endlocal
exit /b 0

