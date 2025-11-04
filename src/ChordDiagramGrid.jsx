import ChordDiagram from './ChordDiagram';

/**
 * ChordDiagramGrid - displays multiple chord positions in a responsive grid
 */
export default function ChordDiagramGrid(props) {
  return (
    <div class="chord-grid">
      {props.positions.map((position, index) => (
        <ChordDiagram
          chordData={props.chordData}
          position={position}
          showFingerNumbers={props.showFingerNumbers}
        />
      ))}
    </div>
  );
}

