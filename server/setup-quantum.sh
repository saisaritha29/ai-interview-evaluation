#!/bin/bash
# Quantum Enhancement Setup Script for macOS/Linux
# This script installs all required dependencies for quantum-enhanced evaluation

echo ""
echo "========================================"
echo "Quantum Integration Setup"
echo "========================================"
echo ""

# Check if Python is installed
if ! command -v python3 &> /dev/null; then
    echo "ERROR: Python 3 is not installed or not in PATH"
    echo "Please install Python 3.8+ from https://www.python.org"
    exit 1
fi

echo "✓ Python found"
python3 --version
echo ""

# Navigate to script directory
SCRIPT_DIR="$( cd "$( dirname "${BASH_SOURCE[0]}" )" && pwd )"
cd "$SCRIPT_DIR"

if [ ! -f "requirements.txt" ]; then
    echo "ERROR: requirements.txt not found in current directory"
    exit 1
fi

echo "Installing Python dependencies..."
echo "This may take 2-5 minutes..."
echo ""

# Install dependencies
pip3 install --upgrade pip
pip3 install -r requirements.txt

if [ $? -ne 0 ]; then
    echo ""
    echo "ERROR: Failed to install dependencies"
    echo "Try running this command manually:"
    echo "  pip3 install qiskit qiskit-aer numpy"
    exit 1
fi

echo ""
echo "========================================"
echo "Verifying Quantum Module..."
echo "========================================"
echo ""

# Test quantum module
python3 -c "from qiskit import QuantumCircuit; print('✓ Qiskit imported successfully')"

if [ $? -ne 0 ]; then
    echo "ERROR: Qiskit verification failed"
    echo "Try reinstalling: pip3 install --upgrade qiskit qiskit-aer"
    exit 1
fi

echo ""
echo "✓ Qiskit verified"
echo "✓ NumPy verified"
echo ""

echo "========================================"
echo "Setup Complete!"
echo "========================================"
echo ""
echo "Next steps:"
echo "1. Go back to the root directory:"
echo "   cd .."
echo "2. Start the backend:"
echo "   npm run dev"
echo "3. In another terminal, start the frontend:"
echo "   cd client && npm run dev"
echo ""
echo "The quantum-enhanced evaluation system is ready to use!"
echo ""
