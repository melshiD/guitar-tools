We are going to build a set of foundationally useful tools.  Once we have the lower-level tools, we will stitch them into an even more useful set of tools.  Let's take a look at what we want to build.

## Customer thoughts:
- I want to get better at guitar.  I want to learn and talk about chords, and feel comfortable playing songs I've only just heard.  I want to dig into voicings and why I should use one over the other when playing.  I especially want to be able to load a pdf of a chord chart into a system and have it be able to transcribe the chords for me, and give me back new shapes with the music/lyrics.  I know this is a lot, but man it would be foundational to my success with guitar.


## Thoughts for Cursor
- The very first tool we need to build is a reusable, modular guitar chord rendering engine.  With this, we will be able to build stylized and customized chord diagrams for chords that are being delivered to the rendering engine via json.  
- The rendering engine should be self-contained and able to integrate easily into any of the tools we build, whether that be running purely on node or in the browser.
- The store of chords will be coming from the repository at https://github.com/szaza/guitar-chords-db-json.  Find the best way to store and uitilize this dataset for our purposes.

Once we have our chord rendering engine (which uses css and svg for rendering, or purely the canvas if we think that's more flexible), we can begin to build out further, more complex features.

Let's design the rendering engine and a frontend for testing it, including a chord-selection form.  The rendering engine can output chord diagrams of varied format/specification (for example, marking which fingers are being used on the fretted notes shown.)

Give me your plan for a comprehensive engine and frontend, and we'll build it.