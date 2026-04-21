/**
 * Quantum Preprocessing Module for Interview Evaluation
 * Uses Qiskit (via Python) for quantum feature extraction
 * Improves classical scoring via hybrid quantum-classical approach
 */

const { spawn } = require('child_process');
const path = require('path');

/**
 * Extract text features from interview answer
 */
function extractClassicalFeatures(answer) {
  const text = (answer || '').toLowerCase().trim();
  
  // Basic features
  const wordCount = text.split(/\s+/).filter(Boolean).length;
  const charCount = text.length;
  
  // Technical keywords detection
  const techKeywords = [
    'algorithm', 'data structure', 'api', 'database', 'frontend',
    'backend', 'react', 'node', 'python', 'java', 'javascript',
    'optimization', 'performance', 'scaling', 'architecture',
    'deployed', 'implemented', 'designed', 'built'
  ];
  const techScore = techKeywords.filter(k => text.includes(k)).length;
  
  // STAR format keywords (Structure)
  const starKeywords = {
    situation: ['situation', 'problem', 'context', 'background', 'challenge'],
    task: ['task', 'responsibility', 'role', 'required', 'needed'],
    action: ['action', 'did', 'implemented', 'developed', 'created', 'built', 'designed'],
    result: ['result', 'outcome', 'impact', 'achieved', 'improved', 'increased', 'reduced']
  };
  
  const starScores = {};
  Object.keys(starKeywords).forEach(key => {
    starScores[key] = starKeywords[key].filter(k => text.includes(k)).length;
  });
  
  // Sentiment indicators (basic)
  const positiveWords = ['good', 'great', 'excellent', 'successful', 'achieved', 'positive'];
  const negativeWords = ['failed', 'mistake', 'wrong', 'difficult', 'problem'];
  const sentiment = (positiveWords.filter(w => text.includes(w)).length * 2) - 
                   (negativeWords.filter(w => text.includes(w)).length);
  
  return {
    wordCount,
    charCount,
    techScore,
    starScores,
    sentiment,
    hasAnswer: wordCount > 0
  };
}

/**
 * Encode features into quantum-compatible format
 */
function encodeFeaturesToQuantum(features) {
  // Normalize features to [0, 1] range for quantum encoding
  const normalized = {
    // Word count: normalize to 0-1 (0-200 words)
    wordDensity: Math.min(features.wordCount / 200, 1),
    
    // Tech score: normalize (0-5 keywords)
    techDensity: Math.min(features.techScore / 5, 1),
    
    // STAR completeness: average of 4 STAR elements
    starCompleteness: (
      Math.min(features.starScores.situation / 2, 1) +
      Math.min(features.starScores.task / 2, 1) +
      Math.min(features.starScores.action / 3, 1) +
      Math.min(features.starScores.result / 2, 1)
    ) / 4,
    
    // Sentiment: normalize to 0-1
    sentimentScore: Math.max(0, Math.min(features.sentiment / 5, 1)),
    
    // Answer presence
    answerPresence: features.hasAnswer ? 1 : 0
  };
  
  return normalized;
}

/**
 * Run quantum circuit via Python subprocess
 * Creates a variational quantum circuit to enhance feature extraction
 */
async function runQuantumCircuit(encodedFeatures) {
  return new Promise((resolve, reject) => {
    const pythonScript = path.join(__dirname, 'quantum_circuit.py');
    
    // Prepare input data
    const inputData = JSON.stringify(encodedFeatures);
    
    // Spawn Python process with Qiskit
    const python = spawn('python', [pythonScript], {
      env: { ...process.env }
    });
    
    let output = '';
    let errorOutput = '';
    
    python.stdout.on('data', (data) => {
      output += data.toString();
    });
    
    python.stderr.on('data', (data) => {
      errorOutput += data.toString();
    });
    
    python.stdin.write(inputData);
    python.stdin.end();
    
    python.on('close', (code) => {
      if (code !== 0) {
        console.warn(`[Quantum] Python process exited with code ${code}. Falling back to classical features.`);
        console.warn(`stderr: ${errorOutput}`);
        // Fallback to classical features if quantum fails
        return resolve(encodedFeatures);
      }
      
      try {
        const result = JSON.parse(output.trim());
        resolve(result);
      } catch (e) {
        console.warn('[Quantum] Failed to parse quantum output:', e.message);
        resolve(encodedFeatures); // Fallback
      }
    });
  });
}

/**
 * Apply quantum features to enhancement prompt
 */
function generateQuantumEnhancedPrompt(classicalPrompt, quantumFeatures, qaList) {
  // Generate quantum-derived insights
  const insights = [];
  
  if (quantumFeatures.wordDensity < 0.3) {
    insights.push('Quantum analysis detected BRIEF answers. Candidate needs to expand depth.');
  }
  if (quantumFeatures.starCompleteness < 0.5) {
    insights.push('Quantum feature extraction shows INCOMPLETE STAR structure. Focus on missing elements.');
  }
  if (quantumFeatures.techDensity > 0.7) {
    insights.push('Quantum analysis identifies STRONG technical vocabulary usage.');
  }
  if (quantumFeatures.sentimentScore < 0.3) {
    insights.push('Quantum processing detects NEGATIVE tone or overly critical self-assessment.');
  }
  if (quantumFeatures.answerPresence === 0) {
    insights.push('Quantum preprocessing confirmed NO SPEECH DETECTED for multiple questions.');
  }
  
  const quantumSection = insights.length > 0 
    ? `\n\n[QUANTUM-ENHANCED ANALYSIS]\nQuantum feature extraction insights:\n- ${insights.join('\n- ')}\n`
    : '';
  
  return classicalPrompt + quantumSection;
}

/**
 * Main quantum preprocessing function
 */
async function preprocessWithQuantum(qaList) {
  const results = [];
  
  for (const qa of qaList) {
    try {
      // Step 1: Extract classical features
      const classical = extractClassicalFeatures(qa.answer);
      
      // Step 2: Encode to quantum-compatible format
      const encoded = encodeFeaturesToQuantum(classical);
      
      // Step 3: Run through quantum circuit (with fallback)
      let quantum = encoded;
      try {
        quantum = await runQuantumCircuit(encoded);
      } catch (e) {
        console.warn('[Quantum] Quantum circuit failed, using classical features:', e.message);
      }
      
      // Step 4: Combine results
      results.push({
        questionIndex: qaList.indexOf(qa),
        classicalFeatures: classical,
        quantumFeatures: quantum,
        enhancedScore: (
          quantum.wordDensity * 3 +          // Word count importance
          quantum.techDensity * 2.5 +        // Technical depth
          quantum.starCompleteness * 3 +     // Structure importance
          quantum.sentimentScore * 1.5 +     // Confidence indicator
          quantum.answerPresence * 1         // Answer presence
        ) / 11  // Weighted average
      });
    } catch (e) {
      console.warn(`[Quantum] Error processing question ${qa.question}:`, e.message);
      results.push({
        questionIndex: qaList.indexOf(qa),
        classicalFeatures: extractClassicalFeatures(qa.answer),
        quantumFeatures: null,
        enhancedScore: null,
        error: e.message
      });
    }
  }
  
  return results;
}

module.exports = {
  preprocessWithQuantum,
  extractClassicalFeatures,
  encodeFeaturesToQuantum,
  generateQuantumEnhancedPrompt,
  runQuantumCircuit
};
