We are going to build a guitar chord renderer that uses svg and javascript to build one or more guitar chord diagrams for a given chord name.  The renderer should behave like a plugin, and will run "in the background" with the resulting diagrams being consumed in various ways by front-end UIs (for example, when used as part of a guitar chord dictionary).

The plugin should be able to ship with the frontend and run on the client's browser.  The plugin/renderer should only ship if needed (lazy loading).

The renderer will read an array from a chords.json file.  For each chord name supplied, the attendant json can include one to many shapes for the same chord.  For example, and A13/C may have 5 shapes, each at a different position.  The json for this chord looks as follows:
```
{
    "key": "A",
    "suffix": "13/C",
    "positions": [
        {
            "frets": "8x5675",
            "fingers": "401231",
            "barres": "5",
            "capo": "true"
        },
        {
            "frets": "8a7779",
            "fingers": "241113",
            "barres": "7",
            "capo": "true"
        },
        {
            "frets": "xfheee",
            "fingers": "024111",
            "barres": "14",
            "capo": "true"
        },
        {
            "frets": "kmjjjl",
            "fingers": "241113",
            "barres": "19",
            "capo": "true"
        },
        {
            "frets": "kxhijh",
            "fingers": "401231",
            "barres": "17",
            "capo": "true"
        }
    ]
}
```
From this Json, we cna see the following data
- "key": this tells us that the root chord as "A"
- "suffix": tells us that the quality/type is A13, with a C in the bass (slash chord)
- "psitions": Each object in the positions array represents one possible fingering (voicing) of the chord on the guitar neck.
  - "frets": Which fret each string is pressed on
  - "fingers": which finger is used
  - "barres": which fret is barred
  - "capo" : whether to treat the barre like a capo (spanning strings)

## Let’s decode one entry as an example:

{
  "frets": "8x5675",
  "fingers": "401231",
  "barres": "5",
  "capo": "true"
}

### frets

This string encodes which fret is played on each of the 6 strings (low E → high E):

String	Fret	Meaning
6 (low E)	8	press fret 8
5 (A)	x	don’t play (muted)
4 (D)	5	press fret 5
3 (G)	6	press fret 6
2 (B)	7	press fret 7
1 (high E)	5	press fret 5

So visually:

e|--5--
B|--7--
G|--6--
D|--5--
A|--x--
E|--8--

### fingers

This maps to the fingers used on each string in the same order:

String	Finger	Meaning
6	4	pinky
5	0	not played
4	1	index
3	2	middle
2	3	ring
1	1	index (barre at fret 5)

barres: "5" tells us that the index finger is barring at fret 5 (in this case, over the D and high E strings, maybe others).
capo: "true" means that the barre is effectively acting like a mini-capo — one continuous press.

### About letters like “a”, “f”, “k”, etc. in "frets"

You’ll notice frets like "8a7779" or "xfheee" in later positions.
Letters here are hexadecimal-like notation to represent frets above 9:

Character	Fret
a	10
b	11
c	12
d	13
e	14
f	15
g	16
h	17
i	18
j	19
k	20
l	21
m	22

So "xfheee" decodes to:

E: x (muted)
A: 15th fret
D: 14th fret
G: 14th fret
B: 14th fret
e: 14th fret

### Summary
Key	Meaning
"frets"	A 6-character string showing the fret or muted string (x) for each of the 6 guitar strings, from low E → high E. Letters beyond 9 represent frets 10+.
"fingers"	Same order, each digit shows which left-hand finger presses that string: 1=index, 2=middle, 3=ring, 4=pinky, 0=not used.
"barres"	The fret number where a barre is applied.
"capo"	Whether the barre acts like a continuous press (capo-style).

Now that you understand the json being consumed for our plugin, let's talk about the diagram produced

# The diagram
- As you previously saw, the json is rather straightforward to understand, and applies directly to rendering the chord diagram.  Each chord diagram will have the following properties
## Chord diagrams
- Each diagram will be a portion of the fretboard.  The nut will be shown as a larger/thicker line, which frets are shown as thinner lines.
- The diagram's svg viewBox will be set such that the rendered fingerings will be visible.  If the lowest fretted note is on fret 11, then the diagram's viewBox should be set far enough up the fretboard to ensure the chord diagram is visible.
- When a finger barres multiple notes, the diagram will show a single, connected shape across the frets (essentially tying together the two furthers barred notes)


# The frontend
- For now the frontend just needs to have a selection mechanism (buttons) for picking chords, but always show as a default A13/C (for debugging, this saves me time from having to continually select chords)
- Use slick, music-print style styling.  Avoid cheesy LLM-style purple and blue gradients.
- Multiple chords are displayed with a grid-style arangement (2-4 diagrams per line on large screens, 1-2 on smaller)