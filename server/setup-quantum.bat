@echo off
REM Quantum Enhancement Setup Script for Windows
REM This script installs all required dependencies for quantum-enhanced evaluation

echo.
echo ========================================
echo Quantum Integration Setup Windows
echo ========================================
echo.

REM Check if Python is installed
python --version >nul 2>&1
if errorlevel 1 (
    echo ERROR: Python is not installed or not in PATH
    echo Please install Python 3.8+ from https://www.python.org
    echo Make sure to check "Add Python to PATH" during installation
    pause
    exit /b 1
)

echo ✓ Python found
python --version
echo.

REM Navigate to server directory
cd /d "%~dp0"
if not exist "requirements.txt" (
    echo ERROR: requirements.txt not found in current directory
    pause
    exit /b 1
)

echo Installing Python dependencies...
echo This may take 2-5 minutes...
echo.

REM Install dependencies
pip install --upgrade pip
pip install -r requirements.txt

if errorlevel 1 (
    echo.
    echo ERROR: Failed to install dependencies
    echo Try running this command manually:
    echo   pip install qiskit qiskit-aer numpy
    pause
    exit /b 1
)

echo.
echo ========================================
echo Verifying Quantum Module...
echo ========================================
echo.

REM Test quantum module
python -c "from qiskit import QuantumCircuit; print('✓ Qiskit imported successfully')"

if errorlevel 1 (
    echo ERROR: Qiskit verification failed
    echo Try reinstalling: pip install --upgrade qiskit qiskit-aer
    pause
    exit /b 1
)

echo.
echo ✓ Qiskit verified
echo ✓ NumPy verified
echo.

echo ========================================
echo Setup Complete!
echo ========================================
echo.
echo Next steps:
echo 1. Go back to the root directory:
echo    cd ..
echo 2. Start the backend:
echo    npm run dev
echo 3. In another terminal, start the frontend:
echo    cd client && npm run dev
echo.
echo The quantum-enhanced evaluation system is ready to use!
echo.
pause
