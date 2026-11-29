@echo off
setlocal
cd /d "%~dp0"

if "%JAVA_HOME%"=="" (
    if exist "C:\Program Files\Java\jdk-21.0.12.1\bin\java.exe" (
        set "JAVA_HOME=C:\Program Files\Java\jdk-21.0.12.1"
    )
)

echo Starting AuctionPro Backend with JAVA_HOME=%JAVA_HOME%
call mvnw.cmd spring-boot:run
