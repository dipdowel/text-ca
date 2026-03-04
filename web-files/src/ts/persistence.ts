import {WorldConfig} from "./presets";
import Decimal from "decimal.js";
import {gzipSync, gunzipSync, strToU8, strFromU8} from "fflate";
import * as State from "./state";
import {debounce} from "./utils";

/**
 * Flaggable is a simple type that includes a boolean flag property, which can be used to indicate whether a log entry
 * or substate was marked by the user for whatever purpose.
 */
type Flaggable = {
    flag:boolean,
}

/**
 * Substate captures the parameters of the world that can be changed without requiring a restart,
 */
export type Substate = Omit<WorldConfig, 'name'| 'climate'|'morphology'> & {
    timestamp: number,
} & Flaggable;


/**
 * Log entry for world state changes, including climate and morphology,
 * The root-level properties `climate` and `morphology` are the ones that requre the world restart to take effect,
 * while the `subStates` array captures changes to other parameters that can be applied without restarting the world.
 */
export type HistoryEntry = Pick<WorldConfig, 'climate'|'morphology'> & {
    // name?: string,
    key: string,
    timestamp: number,
    subStates:Substate[]
} & Flaggable;

type History = {
    entries: HistoryEntry[];
}

/**
 * Used to capture the full state of the whole system for saving, storing, and later restoring.
 */
export type FullState = {
    timestamp: number,
    world:WorldConfig,
    fieldState:number[],
    frameNumber:number,
}


/**
 * API for managing world state history in localStorage
 */

const HISTORY_STORAGE_KEY = 'macrocells_history';
const FULL_STATE_STORAGE_KEY = 'macrocells_full_state';
const MAX_HISTORY_ENTRIES = 400;
const MAX_SUBSTATES_PER_HISTORY_ENTRY = 25;

/**
 * Load history from localStorage
 */
export function loadHistory(): History {
    try {
        const stored = localStorage.getItem(HISTORY_STORAGE_KEY);
        if (!stored) {
            return { entries: [] };
        }
        return JSON.parse(stored, reviveDecimal);
    } catch (error) {
        console.error('Failed to load history:', error);
        return { entries: [] };
    }
}

/**
 * Save history to localStorage
 */
export function saveHistory(history: History): void {
    try {
        localStorage.setItem(HISTORY_STORAGE_KEY, JSON.stringify(history, decimalReplacer));
    } catch (error) {
        console.error('Failed to save history:', error);
    }
}


/**
 * Add a new log entry for restart-required changes (climate/morphology)
 */
export function addHistoryEntry(entry: Omit<HistoryEntry, 'key' | 'timestamp' | 'subStates'>, substate: Omit<Substate, 'timestamp'>): string {
    const history = loadHistory();
    const key = generateKey(entry, substate);

    // Skip if the last entry is identical (consecutive duplicate)
    const lastEntry = history.entries[history.entries.length - 1];
    if (lastEntry?.key === key) {
        return key;
    }

    const historyEntry: HistoryEntry = {
        ...entry,
        key,
        timestamp: Date.now(),
        subStates: [{
            ...substate,
            timestamp: Date.now(),
        }],
    };

    history.entries.push(historyEntry);

    if (history.entries.length > MAX_HISTORY_ENTRIES) {
        history.entries = history.entries.slice(-MAX_HISTORY_ENTRIES);
    }

    saveHistory(history);
    return key;
}

/**
 * Add a substate to the most recent HistoryEntry (internal, non-debounced version)
 */
function addSubstateImmediate(substate: Omit<Substate, 'timestamp'>): void {
    const history = loadHistory();

    if (!history?.entries?.length) {
        console.warn('No history entry found to attach substate');
        return;
    }

    const lastEntry = history.entries[history.entries.length - 1];

    // Create the new substate with timestamp
    const newSubstate: Substate = {
        ...substate,
        timestamp: Date.now(),
    };

    // Check if the last substate is identical to the new one (ignoring timestamp and flag)
    if (lastEntry.subStates.length > 0) {
        const lastSubstate = lastEntry.subStates[lastEntry.subStates.length - 1];
        if (areSubstatesEqual(lastSubstate, newSubstate)) {
            // Skip adding duplicate substate
            return;
        }
    }

    lastEntry.subStates.push(newSubstate);

    // Trim substates if exceeds max
    if (lastEntry.subStates.length > MAX_SUBSTATES_PER_HISTORY_ENTRY) {
        lastEntry.subStates = lastEntry.subStates.slice(-MAX_SUBSTATES_PER_HISTORY_ENTRY);
    }

    // Recompute key based on entry + latest substate
    const latestSubstate = lastEntry.subStates[lastEntry.subStates.length - 1];
    lastEntry.key = generateKey(lastEntry, latestSubstate);

    saveHistory(history);
}

/**
 * Add a substate to the most recent HistoryEntry (debounced version)
 * This is the public API that should be called when state changes occur.
 * It will wait 500ms after the last call before actually saving to avoid
 * creating excessive substates during rapid slider adjustments.
 */
export const addSubstate = debounce(addSubstateImmediate, 500);

/**
 * Toggle flag on a specific entry by key
 */
export function toggleEntryFlag(key: string): void {
    const history = loadHistory();
    const entry = history.entries.find(e => e.key === key);

    if (entry) {
        entry.flag = !entry.flag;
        saveHistory(history);
    }
}

/**
 * Toggle flag on a specific substate
 */
export function toggleSubstateFlag(entryKey: string, substateIndex: number): void {
    const history = loadHistory();
    const entry = history.entries.find(e => e.key === entryKey);

    if (entry && entry.subStates[substateIndex]) {
        entry.subStates[substateIndex].flag = !entry.subStates[substateIndex].flag;
        saveHistory(history);
    }
}

/**
 * Clear all history
 */
export function clearHistory(): void {
    localStorage.removeItem(HISTORY_STORAGE_KEY);
}

/**
 * Get flagged entries only
 */
export function getFlaggedEntries(): History {
    const history = loadHistory();
    return {
        entries: history.entries.filter(entry => entry.flag),
    };
}

// Helper functions
function generateKey(entry: Omit<HistoryEntry, 'key' | 'timestamp' | 'subStates'>, substate: Omit<Substate, 'timestamp'>): string {
    const canonical = [
        entry.climate.toString(),
        entry.morphology,
        substate.contrast,
        substate.hue,
        substate.brightness,
        substate.tint,
        substate.vibrance,
        substate.fps,
    ].join('|');

    // FNV-1a 32-bit hash
    let hash = 0x811c9dc5;
    for (let i = 0; i < canonical.length; i++) {
        hash ^= canonical.charCodeAt(i);
        hash = (hash * 0x01000193) >>> 0; // keep 32-bit unsigned
    }
    return hash.toString(16).padStart(8, '0');
}


/**
 * Compare two substates for equality, ignoring timestamp and flag fields
 */
function areSubstatesEqual(a: Substate, b: Substate): boolean {
    // Compare all fields except timestamp and flag
    return a.contrast === b.contrast &&
           a.hue === b.hue &&
           a.brightness === b.brightness &&
           a.tint === b.tint &&
           a.vibrance === b.vibrance &&
           a.fps === b.fps;
}

/**
 * Replacer function for JSON.stringify to convert Decimal.js objects to a serializable format
 * @param key
 * @param value
 */
function decimalReplacer(key: string, value: any): any {
    // Convert Decimal.js objects to a serializable format
    if (value instanceof Decimal) {
        return { __decimal__: true, value: value.toString() };
    }
    return value;
}

/**
 * Reviver function for JSON.parse to convert serialized Decimal.js objects back to Decimal instances
 * @param key
 * @param value
 */
function reviveDecimal(key: string, value: any): any {
    // Revive Decimal.js values from JSON
    if (value && typeof value === 'object' && value.__decimal__) {
        return new Decimal(value.value);
    }
    return value;
}

// ─── Multi-slot full-state persistence ───────────────────────────────────────

const NUM_SAVE_SLOTS = 12;

function slotKey(slot: number): string {
    return `macrocells_slot_${slot}`;
}

/**
 * Save the complete system state into a specific slot (0-based index).
 * The data is gzip-compressed and Base64-encoded before writing to localStorage.
 */
export function write_slot_state(slot: number, system: FullState): void {
    State.setIsPaused(true);
    if (slot < 0 || slot >= NUM_SAVE_SLOTS) {
        console.error(`Invalid slot index: ${slot}`);
        return;
    }

    try {
        const json = JSON.stringify(system, decimalReplacer);
        const compressed = gzipSync(strToU8(json));
        let binary = '';
        const chunkSize = 0x8000;
        for (let i = 0; i < compressed.length; i += chunkSize) {
            binary += String.fromCharCode(...compressed.subarray(i, i + chunkSize));
        }
        const b64 = btoa(binary);
        localStorage.setItem(slotKey(slot), b64);
        console.log(`Slot ${slot}: full state saved at timestamp ${system.timestamp} (${(b64.length / 1024).toFixed(1)} KB)`);
    } catch (error) {
        console.error(`Failed to save full state to slot ${slot}:`, error);
        if (error instanceof DOMException && error.name === 'QuotaExceededError') {
            console.error('localStorage quota exceeded. Consider clearing old data.');
        }
    } finally {
        State.setIsPaused(false);
    }


}

/**
 * Load the complete system state from a specific slot (0-based index).
 * Returns undefined if the slot is empty or loading fails.
 */
export function read_slot_state(slot: number): FullState | undefined {
    if (slot < 0 || slot >= NUM_SAVE_SLOTS) {
        console.error(`Invalid slot index: ${slot}`);
        return undefined;
    }
    State.setIsPaused(true);
    try {
        const stored = localStorage.getItem(slotKey(slot));
        if (!stored) return undefined;

        const bytes = Uint8Array.from(atob(stored), c => c.charCodeAt(0));
        const state = JSON.parse(strFromU8(gunzipSync(bytes)), reviveDecimal) as FullState;
        console.log(`Slot ${slot}: full state loaded, timestamp ${state.timestamp}`);
        return state;
    } catch (error) {
        console.error(`Failed to load full state from slot ${slot}:`, error);
        return undefined;
    } finally {
        State.setIsPaused(false);
    }

}

/**
 * Remove the saved state from a specific slot.
 */
export function clear_slot_state(slot: number): void {
    if (slot < 0 || slot >= NUM_SAVE_SLOTS) {
        console.error(`Invalid slot index: ${slot}`);
        return;
    }
    localStorage.removeItem(slotKey(slot));
    console.log(`Slot ${slot}: cleared`);
}

/**
 * Read lightweight metadata for all slots without loading full field state.
 * Returns an array of length NUM_SAVE_SLOTS; entries are undefined for empty slots.
 */
export function read_all_slot_metadata(): Array<{ savedAt: number; climate: string; morphology: number; frameNumber: number; title?: string } | undefined> {
    return Array.from({ length: NUM_SAVE_SLOTS }, (_, i) => {
        const state = read_slot_state(i);
        if (!state) return undefined;
        return {
            savedAt: state.timestamp,
            climate: state.world.climate.toString(),
            morphology: state.world.morphology,
            frameNumber: state.frameNumber,
            ...(state.world.name ? { title: state.world.name } : {}),
        };
    });
}
