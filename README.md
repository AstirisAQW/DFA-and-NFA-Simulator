# DFA and NFA Simulator

Build a finite automaton, run a string through it one symbol at a time, and see why it is accepted or rejected. It runs entirely in the browser.

![The simulator running an NFA with two states active at once](docs/screenshots/overview.png)

## Features

- **DFA and NFA modes**, including ε-transitions and several targets per symbol
- **Editing on the canvas**: rename states, change their role, and draw arrows in place, with matching forms for keyboard use
- **Step-by-step playback**: play, pause, step back, step forward or skip to the result
- **A live transition table** that highlights the transitions used in each step and points out any a DFA is missing
- **Explained results**, such as "The input ends in r2, not an accept state"
- **Eight sample machines**, four DFAs and four NFAs, undo and redo, and work that survives a refresh, kept separately for each tab
- **Export** diagrams as PNG images or LaTeX, and save machines as JSON files to open again

## Installation

You need [Node.js](https://nodejs.org/) 22.12 or newer, and Git.

1. Clone the repository:

   ```bash
   git clone https://github.com/AstirisAQW/DFA-and-NFA-Simulator.git
   cd DFA-and-NFA-Simulator
   ```

2. Install the dependencies:

   ```bash
   npm install
   ```

3. Start the app:

   ```bash
   npm run dev
   ```

4. Open the address shown in the terminal, usually <http://localhost:5173>.

Opening `index.html` directly from the file system does not work, because the app must be served or built first.

## Guide

The diagram sits in the middle, and the controls have fixed places around it:

| Where  | What                                                                               |
| ------ | ---------------------------------------------------------------------------------- |
| Top    | DFA or NFA, undo and redo, Examples, Open, Export, Clear and the side panel button |
| Left   | Select, Add state and Connect, with zoom, fit to the window and help below         |
| Middle | The diagram                                                                        |
| Bottom | The input string, playback and the result                                          |
| Right  | The side panel, with forms and the transition table                                |

### 1. Start from an example

Open **Examples** (1) and choose a DFA or NFA (2). Each one comes with a string to try. **Ends in 01** is available as both, so you can compare the two.

![The Examples button, marked 1, and its menu of DFA and NFA samples, marked 2](docs/screenshots/examples.png)

### 2. Add states

To build your own machine:

1. Press **Clear**.
2. Choose **DFA** or **NFA**.
3. Choose **Add state**.
4. Click the canvas wherever you want a state.

The first state you place becomes the start state, shown by the arrow that points to it.

![The Clear button, the DFA and NFA switch, the Add state tool and a new state, marked 1 to 4](docs/screenshots/add-states.png)

### 3. Edit a state in place

Click a state to open its toolbar:

1. Type a new name and press <kbd>Enter</kbd>.
2. Make it the start state.
3. Make it an accept state, shown by a double ring.
4. Add a loop.
5. Delete it.

Double-click a state to jump straight to its name.

![The name box and the Start, Accept, Loop and Delete buttons below a state, marked 1 to 5](docs/screenshots/edit-state.png)

### 4. Connect states

1. Drag the blue dot on a state to another state. Drag it into empty space to create a new state that is already connected.
2. Type the symbols, separated by commas, and press **Add**. In an NFA, leave the box blank for ε.

You can also choose **Connect** and click the two states in turn.

![The blue dot on q0, marked 1, and the box for typing symbols, marked 2](docs/screenshots/connect-states.png)

### 5. Run a string

1. Type an **input string**, or leave it empty for ε.
2. Press **Play** to watch the whole run.
3. Or use the step buttons to move at your own pace.
4. Read what happened in each step.

The current state lights up in blue, along with the arrow that led to it. The speed goes from 0.5× to 3×, in steps of 0.5. An NFA can be in several states at once, so each of them lights up, and ε-moves are shown as their own step.

![An NFA following two ε-transitions, with the input, Play, Step forward and explanation marked 1 to 4](docs/screenshots/epsilon.png)

### 6. Read the result

The final state turns green with an **Accepted** label or pink with a **Rejected** label, and the reason appears beside the input. If the machine gets stuck, the state it stopped in stays lit.

| Accepted                                                                            | Rejected                                                          |
| ----------------------------------------------------------------------------------- | ----------------------------------------------------------------- |
| ![An accepted string, ending in the accept state q2](docs/screenshots/accepted.png) | ![A rejected string, ending in q0 and q1](docs/screenshots/rejected.png) |

### 7. Export your work

Open **Export** (1) and choose a format (2).

- **Image (PNG)** saves the whole diagram on a white background, whatever part of it is on screen.
- **LaTeX (TikZ)** saves a complete `.tex` file. Compile it as it is, or copy the picture into your own document. Comments in the file show which lines to copy.
- **Machine file (JSON)** saves the machine so you can edit it later. Use **Open** to load it.

![The Export button, marked 1, and its image, LaTeX and machine file choices, marked 2](docs/screenshots/export.png)

### Presenting to a class

Use the panel button at the top right to hide the side panel. The diagram grows to fill the space.

![The simulator with the side panel hidden, and its button marked 1](docs/screenshots/present.png)

### On a phone

The diagram, playback and forms stack into one column.

<img src="docs/screenshots/mobile.png" alt="The simulator on a phone" width="280" />

### Shortcuts

The **?** button on the canvas shows this list in the app.

| Action                              | Input                                                                          |
| ----------------------------------- | ------------------------------------------------------------------------------ |
| Add a state                         | Double-click the canvas                                                        |
| Rename a state                      | Double-click it                                                                |
| Edit the symbols on an arrow        | Double-click it                                                                |
| Connect states                      | Drag the blue dot to another state                                             |
| Choose Select, Add state or Connect | <kbd>V</kbd>, <kbd>A</kbd> or <kbd>C</kbd>                                     |
| Play or pause                       | <kbd>Space</kbd>                                                               |
| Step back or forward                | <kbd>←</kbd> or <kbd>→</kbd>                                                   |
| Move a state                        | Drag it, or press <kbd>Tab</kbd> to reach it and use the arrow keys            |
| Pan and zoom                        | Drag the canvas and scroll                                                     |
| Delete the selected item            | <kbd>Delete</kbd>                                                              |
| Clear the selection                 | <kbd>Esc</kbd>                                                                 |
| Undo and redo                       | <kbd>Ctrl</kbd>+<kbd>Z</kbd> and <kbd>Ctrl</kbd>+<kbd>Shift</kbd>+<kbd>Z</kbd> |

## Rules of the simulator

- Each symbol is one character.
- A DFA allows one target per symbol. If a transition is missing, the string is rejected at that point.
- An NFA can become a DFA only if it has no ε-transitions and at most one target per symbol.

## Development

The app is built with React, TypeScript and [Tailwind CSS](https://tailwindcss.com/). Its colors, fonts and screen sizes are defined in `src/ui/styles.css`.

| Command              | Purpose                                 |
| -------------------- | --------------------------------------- |
| `npm run dev`        | Start the development server            |
| `npm test`           | Run the unit tests                      |
| `npm run typecheck`  | Check the types                         |
| `npm run duplicates` | Look for copied code, and fail above 1% |
| `npm run build`      | Check the types and build into `dist/`  |
| `npm run preview`    | Serve the built app locally             |

## Deployment

`npm run build` produces a static site in `dist/` that any host can serve, from the root or a subfolder. On hosts such as Vercel or Netlify, use these settings:

- **Build command:** `npm run build`
- **Output directory:** `dist`

## Contributors

- [Javier Raut](https://github.com/KvassAndVodka)
- [Krystal Heart Bacalso](https://github.com/Sambilaycord)
- [Joseph Deysolong](https://github.com/AstirisAQW)
