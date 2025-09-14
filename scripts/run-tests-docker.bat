@echo off
setlocal enabledelayedexpansion

REM Enhanced Test Suite - Docker Edition
REM =====================================

set "MODE=%~1"
if "%MODE%"=="" set "MODE=watch"

set "VERBOSE=%~2"
set "DEBUG=%~3"
set "BUILD=%~4"

echo Enhanced Test Suite - Docker Edition
echo =====================================
echo.

REM Check if Docker is running
docker info >nul 2>&1
if errorlevel 1 (
    echo ERROR: Docker is not running or not accessible
    echo Please start Docker Desktop and ensure it's running
    pause
    exit /b 1
)

REM Check if Docker Compose is available
docker-compose --version >nul 2>&1
if errorlevel 1 (
    echo ERROR: Docker Compose is not available
    echo Please ensure Docker Compose is installed
    pause
    exit /b 1
)

echo Docker environment check passed
echo.

REM Set environment variables
if "%VERBOSE%"=="-v" set "TEST_VERBOSE=true"
if "%DEBUG%"=="-d" set "TEST_DEBUG=true"
if "%BUILD%"=="-b" set "FORCE_BUILD=true"

REM Change to project root
cd /d "%~dp0.."

REM Handle different modes
if "%MODE%"=="clean" (
    echo Cleaning up test artifacts...
    if exist "coverage" rmdir /s /q "coverage"
    if exist "test-results" rmdir /s /q "test-results"
    if exist "performance-reports" rmdir /s /q "performance-reports"
    docker-compose -f docker-compose.test.yml down -v --remove-orphans
    echo Cleanup completed
    goto :end
)

if "%MODE%"=="watch" (
    echo Starting test watch mode with hot reload...
    if "%FORCE_BUILD%"=="true" (
        echo Building Docker images...
        docker-compose -f docker-compose.test.yml build --no-cache
    )
    docker-compose -f docker-compose.test.yml --profile test up test-server
    goto :end
)

if "%MODE%"=="coverage" (
    echo Starting test coverage mode...
    if "%FORCE_BUILD%"=="true" (
        echo Building Docker images...
        docker-compose -f docker-compose.test.yml build --no-cache
    )
    docker-compose -f docker-compose.test.yml --profile test up test-runner
    goto :end
)

if "%MODE%"=="performance" (
    echo Starting performance tests...
    if "%FORCE_BUILD%"=="true" (
        echo Building Docker images...
        docker-compose -f docker-compose.test.yml build --no-cache
    )
    docker-compose -f docker-compose.test.yml --profile test up test-performance
    goto :end
)

if "%MODE%"=="all" (
    echo Starting comprehensive test suite...
    if "%FORCE_BUILD%"=="true" (
        echo Building Docker images...
        docker-compose -f docker-compose.test.yml build --no-cache
    )
    docker-compose -f docker-compose.test.yml --profile test up
    goto :end
)

echo Invalid mode: %MODE%
echo Valid modes: watch, coverage, performance, all, clean
echo.
echo Examples:
echo   run-tests-docker.bat watch
echo   run-tests-docker.bat coverage -b
echo   run-tests-docker.bat performance -v -d
echo   run-tests-docker.bat clean
echo.

:end
if "%MODE%"=="watch" (
    echo.
    echo Test watch mode is running. Useful commands:
    echo   View logs: docker-compose -f docker-compose.test.yml logs -f test-server
    echo   Stop tests: docker-compose -f docker-compose.test.yml down
    echo   View coverage: Open coverage/lcov-report/index.html
)

pause
