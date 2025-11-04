/**
 * Guitar Chord Renderer Plugin
 * Vanilla JS, framework-agnostic renderer for SVG chord diagrams
 */

// Fret encoding: 0-9 are numeric, a-m represent 10-22, x is muted
const FRET_MAP = {
  '0': 0, '1': 1, '2': 2, '3': 3, '4': 4, '5': 5, '6': 6, '7': 7, '8': 8, '9': 9,
  'a': 10, 'b': 11, 'c': 12, 'd': 13, 'e': 14, 'f': 15,
  'g': 16, 'h': 17, 'i': 18, 'j': 19, 'k': 20, 'l': 21, 'm': 22
};

/**
 * Parses a single fret character to numeric value
 * @param {string} fretChar - Single character (0-9, a-m, or x)
 * @returns {number|null} - Fret number or null if muted
 */
export function parseFret(fretChar) {
  if (fretChar === 'x') return null;
  return FRET_MAP[fretChar.toLowerCase()] ?? null;
}

/**
 * Decodes a 6-character fret string into an array of fret numbers
 * @param {string} fretString - 6-character string (one per string, low E to high E)
 * @returns {Array<number|null>} - Array of 6 fret numbers (null for muted)
 */
export function decodeFretString(fretString) {
  return fretString.split('').map(parseFret);
}

/**
 * Decodes a 6-character finger string into an array
 * @param {string} fingerString - 6-character string of finger numbers
 * @returns {Array<number>} - Array of finger numbers (0 = not used)
 */
export function decodeFingerString(fingerString) {
  return fingerString.split('').map(char => parseInt(char, 10));
}

/**
 * Finds the lowest fretted note in a position
 * @param {Object} position - Position object with frets string
 * @returns {number} - Lowest fret number (or 0 if all open/muted)
 */
export function findLowestFret(position) {
  const frets = decodeFretString(position.frets);
  const validFrets = frets.filter(f => f !== null);
  return validFrets.length > 0 ? Math.min(...validFrets) : 0;
}

/**
 * Finds the highest fretted note in a position
 * @param {Object} position - Position object with frets string
 * @returns {number} - Highest fret number
 */
export function findHighestFret(position) {
  const frets = decodeFretString(position.frets);
  const validFrets = frets.filter(f => f !== null);
  return validFrets.length > 0 ? Math.max(...validFrets) : 0;
}

/**
 * Parses barres field (can be single fret or comma-separated)
 * @param {string} barres - Barre fret(s) as string
 * @returns {Array<number>} - Array of barre fret numbers
 */
export function parseBarres(barres) {
  if (!barres) return [];
  return barres.split(',').map(b => parseInt(b.trim(), 10)).filter(n => !isNaN(n));
}

/**
 * Finds which strings are actually barred at a given fret
 * @param {Object} position - Position object
 * @param {number} barreFret - Fret number where barre is applied
 * @returns {Array<number>} - Array of string indices (0-5) that are barred
 */
export function findBarredStrings(position, barreFret) {
  const frets = decodeFretString(position.frets);
  const fingers = decodeFingerString(position.fingers);
  const barredStrings = [];
  
  for (let i = 0; i < 6; i++) {
    if (frets[i] === barreFret && fingers[i] > 0) {
      barredStrings.push(i);
    }
  }
  
  return barredStrings;
}

/**
 * Calculates viewBox dimensions based on fret range
 * @param {Object} position - Position object
 * @returns {Object} - { minFret, maxFret, showNut, viewBox }
 */
export function calculateViewBox(position) {
  const minFret = findLowestFret(position);
  const maxFret = findHighestFret(position);
  const showNut = minFret <= 1;
  
  // If showing nut, start from 0, otherwise start from minFret - 1
  const startFret = showNut ? 0 : Math.max(0, minFret - 1);
  const endFret = maxFret + 1;
  const fretRange = endFret - startFret;
  
  // SVG dimensions: 6 strings, fret range
  const stringSpacing = 1;
  const fretSpacing = 1;
  const padding = 0.5;
  
  const width = 5 * stringSpacing + 2 * padding; // 6 strings = 5 spaces
  const height = fretRange * fretSpacing + 2 * padding;
  
  return {
    minFret: startFret,
    maxFret: endFret,
    showNut,
    viewBox: `0 0 ${width} ${height}`,
    stringSpacing,
    fretSpacing,
    padding,
    startFret
  };
}

/**
 * Renders a single chord diagram as SVG
 * @param {Object} chordData - Chord data with key and suffix
 * @param {Object} position - Position object with frets, fingers, barres, capo
 * @param {Object} options - Rendering options
 * @param {boolean} options.showFingerNumbers - Whether to show finger numbers
 * @returns {string} - SVG string
 */
export function renderChordDiagram(chordData, position, options = {}) {
  const { showFingerNumbers = false } = options;
  
  const vb = calculateViewBox(position);
  const frets = decodeFretString(position.frets);
  const fingers = decodeFingerString(position.fingers);
  const barres = parseBarres(position.barres);
  
  // Calculate coordinates
  const stringPositions = [0, 1, 2, 3, 4, 5].map(i => vb.padding + i * vb.stringSpacing);
  
  // Build SVG
  let svg = `<svg viewBox="${vb.viewBox}" xmlns="http://www.w3.org/2000/svg" class="chord-diagram">`;
  
  // Render fret lines
  const fretCount = vb.maxFret - vb.minFret;
  for (let i = 0; i <= fretCount; i++) {
    const fretNum = vb.minFret + i;
    const y = vb.padding + i * vb.fretSpacing;
    const isNut = fretNum === 0 && vb.showNut;
    const strokeWidth = isNut ? 0.15 : 0.08;
    
    svg += `<line x1="${vb.padding}" y1="${y}" x2="${vb.padding + 5 * vb.stringSpacing}" y2="${y}" 
           stroke="#000" stroke-width="${strokeWidth}"/>`;
  }
  
  // Render string lines
  for (let i = 0; i < 6; i++) {
    const x = stringPositions[i];
    const topY = vb.padding;
    const bottomY = vb.padding + fretCount * vb.fretSpacing;
    
    svg += `<line x1="${x}" y1="${topY}" x2="${x}" y2="${bottomY}" 
           stroke="#000" stroke-width="0.08"/>`;
  }
  
  // Render barres first (behind finger dots)
  for (const barreFret of barres) {
    if (barreFret < vb.minFret || barreFret > vb.maxFret) continue;
    
    const barredStrings = findBarredStrings(position, barreFret);
    if (barredStrings.length < 2) continue; // Need at least 2 strings for a barre
    
    const leftString = Math.min(...barredStrings);
    const rightString = Math.max(...barredStrings);
    const x1 = stringPositions[leftString];
    const x2 = stringPositions[rightString];
    const fretIndex = barreFret - vb.minFret;
    // Position barre just behind the fret line (between fret lines)
    const fretLineY = vb.padding + fretIndex * vb.fretSpacing;
    const y = fretLineY - 0.35 * vb.fretSpacing;
    const barreHeight = 0.3;
    
    // Barre rectangle
    svg += `<rect x="${x1}" y="${y - barreHeight / 2}" width="${x2 - x1}" height="${barreHeight}" 
           fill="#000" stroke="none" opacity="0.6"/>`;
  }
  
  // Render finger dots
  for (let i = 0; i < 6; i++) {
    const fret = frets[i];
    const finger = fingers[i];
    
    if (fret === null || fret < vb.minFret || fret > vb.maxFret || finger === 0) {
      continue;
    }
    
    const x = stringPositions[i];
    const fretIndex = fret - vb.minFret;
    // Position circle just behind the fret line (closer to nut, between fret lines)
    // Place it 35% of the way from the fret line toward the previous fret
    const fretLineY = vb.padding + fretIndex * vb.fretSpacing;
    const y = fretLineY - 0.35 * vb.fretSpacing;
    
    // Draw dot
    svg += `<circle cx="${x}" cy="${y}" r="0.25" fill="#fff" stroke="#000" stroke-width="0.08"/>`;
    
    // Draw finger number if enabled
    if (showFingerNumbers && finger > 0) {
      svg += `<text x="${x}" y="${y + 0.12}" text-anchor="middle" 
             font-size="0.4" fill="#000" font-family="Arial, sans-serif" font-weight="bold">${finger}</text>`;
    }
  }
  
  // Render muted strings (x)
  for (let i = 0; i < 6; i++) {
    if (frets[i] === null) {
      const x = stringPositions[i];
      const y = vb.padding - 0.2;
      svg += `<text x="${x}" y="${y}" text-anchor="middle" 
             font-size="0.5" fill="#000" font-family="Arial, sans-serif" font-weight="bold">×</text>`;
    }
  }
  
  // Render lowest fret number (if not showing nut)
  if (!vb.showNut && vb.minFret > 0) {
    const y = vb.padding - 0.1;
    svg += `<text x="${vb.padding - 0.3}" y="${y}" text-anchor="end" 
           font-size="0.35" fill="#666" font-family="Arial, sans-serif">${vb.minFret}</text>`;
  }
  
  // Render chord name above diagram
  const chordName = `${chordData.key}${chordData.suffix}`;
  const nameY = -0.2;
  svg += `<text x="${vb.padding + 2.5 * vb.stringSpacing}" y="${nameY}" text-anchor="middle" 
         font-size="0.5" fill="#000" font-family="Arial, sans-serif" font-weight="bold">${chordName}</text>`;
  
  svg += '</svg>';
  return svg;
}

