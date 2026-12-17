import { reactive } from 'vue'

// Lets the gear menu (GameMenu) talk to the game board (GameBoard) without either importing the other.
// The board keeps this up to date; the menu reads it and calls undo().
export const undoState = reactive({
  available: false,   // is there a steal that can be undone right now?
  description: '',    // what that steal was, e.g. 'Steve stole the "Tube Guy" from Alice!'
  undo: () => {},     // set by the board while it is mounted
})
