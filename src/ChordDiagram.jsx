import { createEffect, createSignal } from 'solid-js';

/**
 * ChordDiagram component - renders a single chord position
 */
export default function ChordDiagram(props) {
  let containerRef;
  const [renderer, setRenderer] = createSignal(null);
  
  // Lazy load the chord renderer once
  import('./chord-renderer.js').then((module) => {
    setRenderer(() => module.renderChordDiagram);
  });
  
  // Reactively update SVG when props change
  createEffect(() => {
    const renderChordDiagram = renderer();
    if (!renderChordDiagram || !containerRef) return;
    
    const svg = renderChordDiagram(
      props.chordData,
      props.position,
      { showFingerNumbers: props.showFingerNumbers }
    );
    
    containerRef.innerHTML = svg;
  });
  
  return (
    <div class="chord-diagram-wrapper" ref={containerRef} />
  );
}

