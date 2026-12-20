import { config } from './gameDefinition.js'

// Saves and restores the in-progress game using localStorage (no backend).

const STORAGE_KEY = 'virtualWhiteElephant.game'
const SCHEMA_VERSION = 1

// Identifies the game definition a save belongs to. Computed once at load, before the game
// mutates or reorders the config, and order-independent. If gameDefinition.js is edited
// (players or gifts changed), old saves no longer match and are discarded.
const CONFIG_SIGNATURE = JSON.stringify([
  config.players.map(p => p.name).sort(),
  config.gifts.map(g => g.description).sort(),
])

export function saveGame(state) {
  try {
    localStorage.setItem(STORAGE_KEY, JSON.stringify({
      version: SCHEMA_VERSION,
      signature: CONFIG_SIGNATURE,
      state,
    }))
  } catch (err) {
    console.warn('Could not save game state:', err)
  }
}

// Returns the saved state, or null if there is no valid save for the current game definition.
export function loadGame() {
  try {
    const raw = localStorage.getItem(STORAGE_KEY)
    if (!raw) {
      return null
    }
    const saved = JSON.parse(raw)
    if (saved.version !== SCHEMA_VERSION || saved.signature !== CONFIG_SIGNATURE || !saved.state) {
      clearGame()
      return null
    }
    return saved.state
  } catch (err) {
    console.warn('Could not load game state:', err)
    clearGame()
    return null
  }
}

export function clearGame() {
  try {
    localStorage.removeItem(STORAGE_KEY)
  } catch (err) {
    console.warn('Could not clear game state:', err)
  }
}
