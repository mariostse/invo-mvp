@echo off
REM Docker Setup Script for Invo Project
REM Run this script to manage your PostgreSQL container

echo 🐳 Docker PostgreSQL Setup for Invo Project
echo.

if "%1"=="" (
    echo Starting PostgreSQL container...
    
    REM Check if container already exists
    docker ps -a --filter "name=postgres-invo" --format "{{.Names}}" | findstr "postgres-invo" >nul
    if %errorlevel%==0 (
        echo Container exists, starting it...
        docker start postgres-invo
    ) else (
        echo Creating and starting new PostgreSQL container...
        docker run --name postgres-invo -e POSTGRES_PASSWORD=Secretonly4me! -e POSTGRES_DB=invo_db -p 5432:5432 -d postgres:15
    )
    
    echo.
    echo ✅ PostgreSQL container started successfully!
    echo 📊 Database: invo_db
    echo 🔑 Password: Secretonly4me!
    echo 🌐 Port: 5432
    echo.
    echo Next steps:
    echo 1. Run: npm run db:migrate
    echo 2. Run: npm run db:seed
    echo 3. Run: npm run dev
) else if "%1"=="stop" (
    echo Stopping PostgreSQL container...
    docker stop postgres-invo
    echo ✅ Container stopped
) else if "%1"=="restart" (
    echo Restarting PostgreSQL container...
    docker restart postgres-invo
    echo ✅ Container restarted
) else if "%1"=="remove" (
    echo Removing PostgreSQL container...
    docker stop postgres-invo
    docker rm postgres-invo
    echo ✅ Container removed
) else if "%1"=="logs" (
    echo Showing container logs...
    docker logs postgres-invo
) else if "%1"=="status" (
    echo Container status:
    docker ps --filter "name=postgres-invo"
) else (
    echo Usage: docker-setup.bat [start^|stop^|restart^|remove^|logs^|status]
    echo Default action is start
)

echo.
echo 💡 Tip: Use parameter to specify action:
echo    docker-setup.bat start
echo    docker-setup.bat stop
echo    docker-setup.bat restart
echo    docker-setup.bat remove
echo    docker-setup.bat logs
echo    docker-setup.bat status
