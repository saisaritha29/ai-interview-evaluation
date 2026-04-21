#!/usr/bin/env python3
"""
Quantum Circuit for Interview Answer Feature Extraction
Uses Qiskit for quantum-enhanced feature extraction
"""

import sys
import json
from importlib import import_module
from typing import Dict, Any, TYPE_CHECKING

if TYPE_CHECKING:
    from qiskit import QuantumCircuit

AerSimulator = None

try:
    from qiskit import QuantumCircuit, QuantumRegister, ClassicalRegister, transpile
    import numpy as np

    # Support both modern and legacy Aer import locations.
    for aer_module in ("qiskit_aer", "qiskit.providers.aer"):
        try:
            AerSimulator = import_module(aer_module).AerSimulator
            break
        except Exception:
            continue

    QISKIT_AVAILABLE = AerSimulator is not None
except ImportError:
    QISKIT_AVAILABLE = False

if not QISKIT_AVAILABLE:
    print(json.dumps({"error": "Qiskit/Aer not installed", "fallback": True}), file=sys.stderr)


def create_quantum_feature_circuit(features: Dict[str, float]) -> "QuantumCircuit":
    """
    Create a variational quantum circuit to enhance feature extraction
    
    Uses angle encoding to map classical features to quantum states
    """
    # Create quantum circuit with 4 qubits
    qr = QuantumRegister(4, 'q')
    cr = ClassicalRegister(4, 'c')
    circuit = QuantumCircuit(qr, cr)
    
    # Extract normalized features
    word_density = features.get('wordDensity', 0)
    tech_density = features.get('techDensity', 0)
    star_completeness = features.get('starCompleteness', 0)
    sentiment_score = features.get('sentimentScore', 0)
    
    # Encode features as RY rotations (angle = feature * pi)
    circuit.ry(word_density * np.pi, qr[0])          # Word count in qubit 0
    circuit.ry(tech_density * np.pi, qr[1])          # Tech depth in qubit 1
    circuit.ry(star_completeness * np.pi, qr[2])     # STAR structure in qubit 2
    circuit.ry(sentiment_score * np.pi, qr[3])       # Sentiment in qubit 3
    
    # Entangle qubits to extract correlations
    circuit.cx(qr[0],qr[1])  # Entangle word count with tech depth
    circuit.cx(qr[1],qr[2])  # Entangle tech depth with structure
    circuit.cx(qr[2],qr[3])  # Entangle structure with sentiment
    circuit.cx(qr[3],qr[0])  # Create loop for multi-body interactions
    
    # Apply variational layer (RZ rotations for phase)
    for i in range(4):
        circuit.rz((features.get('answerPresence', 0) + i * 0.1) * np.pi, qr[i])
    
    # Measure all qubits
    circuit.measure(qr, cr)
    
    return circuit


def run_quantum_circuit(features: Dict[str, float]) -> Dict[str, Any]:
    """
    Execute the quantum circuit and extract enhanced features
    """
    if not QISKIT_AVAILABLE:
        # Return enhanced version of classical features if Qiskit not available
        return {
            "wordDensity": features['wordDensity'] * 1.05,
            "techDensity": features['techDensity'] * 1.05,
            "starCompleteness": features['starCompleteness'] * 1.05,
            "sentimentScore": features['sentimentScore'],
            "answerPresence": features['answerPresence'],
            "quantumEnhanced": False,
            "note": "Classical features only (Qiskit not available)"
        }
    
    try:
        # Create quantum circuit
        circuit = create_quantum_feature_circuit(features)
        
        # Transpile for simulator
        simulator = AerSimulator(method='statevector')
        transpiled = transpile(circuit, simulator)
        
        # Execute circuit
        job = simulator.run(transpiled, shots=1000)
        result = job.result()
        counts = result.get_counts()
        
        # Extract quantum-enhanced features from measurement statistics
        # Convert measurement outcomes to feature enhancements
        total_shots = sum(counts.values())
        
        # Analyze measurement distribution
        quantum_confidence = 0
        quantum_balance = 0
        
        for bitstring, count in counts.items():
            probability = count / total_shots
            # Count 1s in bitstring as confidence indicator
            ones = bitstring.count('1')
            quantum_confidence += (ones / 4) * probability
            # Balance indicator (how distributed the 1s are)
            quantum_balance += probability if ones in [1, 2, 3] else 0
        
        # Enhance features with quantum insights
        enhancement_factor = 1 + (quantum_confidence * 0.1)  # Up to 10% boost
        
        return {
            "wordDensity": min(1.0, features['wordDensity'] * enhancement_factor),
            "techDensity": min(1.0, features['techDensity'] * enhancement_factor),
            "starCompleteness": min(1.0, features['starCompleteness'] * (1 + quantum_balance * 0.05)),
            "sentimentScore": features['sentimentScore'],
            "answerPresence": features['answerPresence'],
            "quantumEnhanced": True,
            "quantumConfidence": quantum_confidence,
            "quantumBalance": quantum_balance,
            "enhancementFactor": enhancement_factor
        }
        
    except Exception as e:
        # Fallback if quantum execution fails
        return {
            "wordDensity": features['wordDensity'],
            "techDensity": features['techDensity'],
            "starCompleteness": features['starCompleteness'],
            "sentimentScore": features['sentimentScore'],
            "answerPresence": features['answerPresence'],
            "quantumEnhanced": False,
            "error": str(e),
            "note": "Fallback to classical (quantum execution failed)"
        }


def main():
    """
    Read features from stdin and output quantum-enhanced features to stdout
    """
    try:
        # Read input from Node.js
        input_data = sys.stdin.read().strip()
        features = json.loads(input_data)
        
        # Run quantum preprocessing
        result = run_quantum_circuit(features)
        
        # Output result as JSON
        print(json.dumps(result))
           
           
           
           
           
           
           
           
           
           
           
           
           
           
           
           
           
           
           
           
           
           
           
           
           
           
           
           
           
           
           
           
           
           
           
           
           
           
           
           
           
           
           
           
           
           
           
           
           
           
           
           
           
           
           
           
           
           
           
           
           
           
           
           
           
           
           
           
           
           
           
           
           
           
           
           
           
           
           
           
           
           
           
           
           
           
           
           
           
           
           
           
           
           
           
           
           
           
           
           
           
           
           
           
           
           
           
           
           
           
           
           
           
           
           
           
           
           
           
           
           
           
           
           
           
           
           
           
    
    
    except json.JSONDecodeError as e:
        print(json.dumps({"error": f"JSON parse error: {str(e)}"}), file=sys.stderr)
        sys.exit(1)
    except Exception as e:
        print(json.dumps({"error": f"Unexpected error: {str(e)}"}), file=sys.stderr)
        sys.exit(1)


if __name__ == "__main__":
    main()
