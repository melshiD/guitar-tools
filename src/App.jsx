import { createSignal, onMount, createResource } from 'solid-js';
import ChordDiagramGrid from './ChordDiagramGrid';

/**
 * Main App component
 */
export default function App() {
  const [selectedChord, setSelectedChord] = createSignal('A13/C');
  const [showFingerNumbers, setShowFingerNumbers] = createSignal(true);
  const [chordsData, setChordsData] = createSignal([]);
  
  // Load chords.json on mount
  onMount(async () => {
    try {
      const response = await fetch('/chords.json');
      const data = await response.json();
      setChordsData(data);
    } catch (error) {
      console.error('Failed to load chords.json:', error);
    }
  });
  
  // Find chord by key and suffix
  const findChord = (key, suffix) => {
    return chordsData().find(
      chord => chord.key === key && chord.suffix === suffix
    );
  };
  
  // Parse selected chord (e.g., "A13/C" -> { key: "A", suffix: "13/C" })
  const parseChordName = (chordName) => {
    // Handle slash chords and suffixes
    // Match: key (A-G with optional # or b), then optional suffix (everything else)
    const match = chordName.match(/^([A-G][#b]?)(.*)$/);
    if (match) {
      return { key: match[1], suffix: match[2] || '' };
    }
    return { key: chordName, suffix: '' };
  };
  
  // Get current chord data
  const currentChord = () => {
    const parsed = parseChordName(selectedChord());
    return findChord(parsed.key, parsed.suffix);
  };
  
  // Get sample chords for selector (first 20 unique chords, with A13/C first if available)
  const sampleChords = () => {
    const unique = [];
    const seen = new Set();
    const defaultChord = 'A13/C';
    let defaultFound = false;
    
    for (const chord of chordsData()) {
      const name = `${chord.key}${chord.suffix}`;
      if (name === defaultChord) {
        defaultFound = true;
        continue; // Will add it first
      }
      if (!seen.has(name)) {
        seen.add(name);
        unique.push(name);
        if (unique.length >= 19) break; // Reserve one spot for default
      }
    }
    
    // Add default chord first if found
    if (defaultFound) {
      unique.unshift(defaultChord);
    }
    
    return unique;
  };
  
  return (
    <div class="app">
      <header class="app-header">
        <h1>Guitar Chord Renderer</h1>
        
        <div class="controls">
          <div class="chord-selector">
            <label for="chord-select">Select Chord:</label>
            <select
              id="chord-select"
              value={selectedChord()}
              onChange={(e) => setSelectedChord(e.target.value)}
            >
              {sampleChords().map(chord => (
                <option value={chord}>{chord}</option>
              ))}
            </select>
          </div>
          
          <label class="toggle">
            <input
              type="checkbox"
              checked={showFingerNumbers()}
              onChange={(e) => setShowFingerNumbers(e.target.checked)}
            />
            <span>Show Finger Numbers</span>
          </label>
        </div>
      </header>
      
      <main class="app-main">
        {currentChord() ? (
          <ChordDiagramGrid
            chordData={currentChord()}
            positions={currentChord().positions}
            showFingerNumbers={showFingerNumbers()}
          />
        ) : (
          <div class="no-chord">
            <p>Chord "{selectedChord()}" not found.</p>
            <p>Loading chords data...</p>
          </div>
        )}
      </main>
    </div>
  );
}

