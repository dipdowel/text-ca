/**
 * SaveLoadPanel - A web component with 8 save/load slots displayed as cards.
 *
 * Each slot card shows:
 *  - Date & time of last save
 *  - Title ("Empty" / "Occupied")
 *  - Climate parameter value
 *  - Morphology type (string)
 *  - Save / Load / Clear buttons
 *
 * Per-slot inline modals are shown on potentially destructive actions.
 *
 * Events (bubbling, composed):
 *  - slotSave:  { slotIndex: number }
 *  - slotLoad:  { slotIndex: number }
 *  - slotClear: { slotIndex: number }
 */
import * as State from "../state";

const MORPHOLOGY_LABELS: Record<number, string> = {
    1: 'Square',
    2: 'Diamond',
    3: 'Diagonal',
    4: 'Circle',
};

const NUM_SLOTS = 12;

export interface SlotData {
    savedAt: number;       // Unix timestamp (ms)
    climate: string;       // e.g. "1.000042"
    morphology: number;    // 1–4
    frameNumber: number;   // simulation step when saved
    title?: string;        // user-editable label; defaults to 'Occupied'
}

type ModalKind = 'save' | 'load' | 'clear';

export class SaveLoadPanel extends HTMLElement {
    /** In-memory representation; null = empty slot */
    private slots: (SlotData | null)[] = Array(NUM_SLOTS).fill(null);

    constructor() {
        super();
        this.attachShadow({ mode: 'open' });
    }

    connectedCallback() {
        this.render();
    }

    // ─── Public API ──────────────────────────────────────────────────────────

    /** Called by app.ts after a successful save to populate slot metadata. */
    setSlotData(index: number, data: SlotData): void {
        this.slots[index] = data;
        this.refreshCard(index);
    }

    /** Called by app.ts after a successful clear. */
    clearSlotData(index: number): void {
        this.slots[index] = null;
        this.refreshCard(index);
    }

    /** Read the current slot data (e.g. to persist it externally). */
    getSlotData(index: number): SlotData | null {
        return this.slots[index];
    }

    // ─── Rendering ───────────────────────────────────────────────────────────

    private render(): void {
        this.shadowRoot!.innerHTML = `
<style>
    :host {
        display: block;
        font-family: -apple-system, BlinkMacSystemFont, 'Segoe UI', sans-serif;
        color: #c9d1d9;
    }

    .grid {
        display: flex;
        flex-wrap: wrap;
        gap: 10px;
    }

    /* ── Card ── */
    .card {
        position: relative;
        flex: 1 1 180px;
        min-width: 160px;
        max-width: 240px;
        background: #161b22;
        border: 1px solid #30363d;
        border-radius: 10px;
        padding: 12px;
        display: flex;
        flex-direction: column;
        gap: 6px;
        transition: border-color 0.15s;
        box-sizing: border-box;
    }

    .card:hover {
        border-color: #444c56;
    }

    .card.occupied {
        border-color: #388bfd55;
    }

    .card.occupied:hover {
        border-color: #388bfd;
    }

    /* ── Card header ── */
    .card-header {
        display: flex;
        align-items: center;
        gap: 5px;
        min-height: 1.2em;
    }

    .card-title {
        font-size: 0.8rem;
        font-weight: 600;
        text-transform: uppercase;
        letter-spacing: 0.05em;
        color: #8b949e;
        flex: 1;
        overflow: hidden;
        text-overflow: ellipsis;
        white-space: nowrap;
    }

    .card.occupied .card-title {
        color: #58a6ff;
    }

    .card-title-input {
        display: none;
        flex: 1;
        font-size: 0.8rem;
        font-weight: 600;
        text-transform: uppercase;
        letter-spacing: 0.05em;
        color: #58a6ff;
        background: transparent;
        border: none;
        border-bottom: 1px solid #388bfd;
        outline: none;
        font-family: inherit;
        padding: 0;
        width: 0; /* flex will size it */
        min-width: 0;
    }

    .card-title-input.visible {
        display: block;
    }

    .pen-btn {
        flex: none;
        background: none;
        border: none;
        padding: 1px 3px;
        cursor: pointer;
        color: #6e7681;
        font-size: 0.75rem;
        line-height: 1;
        border-radius: 4px;
        opacity: 0;
        transition: opacity 0.15s, color 0.15s;
    }

    .card:hover .pen-btn {
        opacity: 1;
    }

    .pen-btn:hover {
        color: #c9d1d9;
        background: #30363d;
    }

    .card-datetime {
        display: flex;
        align-items: baseline;
        gap: 6px;
        font-size: 0.75rem;
        color: #6e7681;
        min-height: 1em;
        font-variant-numeric: tabular-nums;
    }

    .card-slot-num {
        font-family: 'Courier New', monospace;
        color: #366EAFFF;
        font-weight: bold;
        font-size: 0.9rem;        
        border: none;        
        text-align: right;
    }
    

    /* ── Metadata ── */
    .meta {
        display: flex;
        flex-direction: column;
        gap: 3px;
        font-size: 0.78rem;
        color: #8b949e;
        min-height: 2.4em;
    }

    .meta-row {
        display: flex;
        justify-content: space-between;
        gap: 6px;
    }

    .meta-label {
        color: #6e7681;
    }

    .meta-value {
        font-family: 'Courier New', monospace;
        color: #c9d1d9;
        word-break: break-all;
        text-align: right;
    }
    }

    /* ── Buttons ── */
    .btn-row {
        display: flex;
        gap: 5px;
        margin-top: 4px;
    }

    button {
        flex: 1;
        padding: 5px 4px;
        font-size: 0.78rem;
        cursor: pointer;
        border-radius: 6px;
        border: 1px solid #30363d;
        background: #21262d;
        color: #c9d1d9;
        transition: background 0.12s, border-color 0.12s, opacity 0.12s;
        font-family: inherit;
        white-space: nowrap;
    }

    button:hover:not(:disabled) {
        background: #30363d;
        border-color: #8b949e;
    }

    button:active:not(:disabled) {
        background: #161b22;
    }

    button:disabled {
        opacity: 0.35;
        cursor: not-allowed;
    }

    .btn-save {
        border-color: #238636;
        color: #3fb950;
    }

    .btn-save:hover:not(:disabled) {
        background: #1a2e1a;
        border-color: #3fb950;
    }

    .btn-load {
        border-color: #1f6feb;
        color: #58a6ff;
    }

    .btn-load:hover:not(:disabled) {
        background: #0d2149;
        border-color: #58a6ff;
    }

    .btn-clear {
        border-color: #6e767d;
        color: #8b949e;
    }

    .btn-clear:hover:not(:disabled) {
        background: #2a1a1a;
        border-color: #f85149;
        color: #f85149;
    }

    /* ── Per-slot inline modal overlay ── */
    .modal-overlay {
        display: none;
        position: absolute;
        inset: 0;
        background: rgba(13, 17, 23, 0.93);
        border-radius: 10px;
        flex-direction: column;
        align-items: center;
        justify-content: center;
        padding: 14px 10px;
        gap: 10px;
        text-align: center;
        z-index: 10;
        box-sizing: border-box;
    }

    .modal-overlay.visible {
        display: flex;
    }

    .modal-message {
        font-size: 0.8rem;
        color: #c9d1d9;
        line-height: 1.4;
    }

    .modal-message strong {
        color: #f0883e;
    }

    .modal-buttons {
        display: flex;
        gap: 8px;
    }

    .modal-buttons button {
        flex: none;
        padding: 5px 14px;
        font-size: 0.8rem;
    }

    .modal-confirm-save {
        border-color: #238636;
        color: #3fb950;
    }

    .modal-confirm-save:hover {
        background: #1a2e1a;
        border-color: #3fb950;
    }

    .modal-confirm-load {
        border-color: #1f6feb;
        color: #58a6ff;
    }

    .modal-confirm-load:hover {
        background: #0d2149;
        border-color: #58a6ff;
    }

    .modal-confirm-clear {
        border-color: #6e767d;
        color: #f85149;
    }

    .modal-confirm-clear:hover {
        background: #2a1a1a;
        border-color: #f85149;
    }

    .modal-cancel {
        border-color: #30363d;
        color: #8b949e;
    }

    .modal-cancel:hover {
        background: #30363d;
        border-color: #8b949e;
        color: #c9d1d9;
    }

    /* ── Responsive ── */
    .save-load-panel-heading {
        display: flex;
        align-items: baseline;
        justify-content: space-between;
        margin-bottom: 12px;
    }

    .section-title {
        font-size: 1rem;
        font-weight: 600;
        color: #e1e7ed;
        margin: 0;
    }

    @media (max-width: 480px) {
        .card {
            flex: 1 1 100%;
            max-width: 100%;
        }
    }
    
    
    .sim-step-label {
        display: inline-block;
        color: #395f98;
        font-size: 0.65rem;
    }
    
    sim-step-count.subtle::part(value) {
        font-size: 0.75rem;
        color: #3c65a1;
    }
</style>

<div class="save-load-panel-heading">
<h3 class="section-title">Save / Load </h3>
<div class="sim-step-label">Current step: <sim-step-count class="subtle"></sim-step-count></div>
</div>

<div class="grid">
    ${Array.from({length: NUM_SLOTS}, (_, i) => this.cardTemplate(i)).join('')}
</div>`;

        // Attach event listeners to every card
        for (let i = 0; i < NUM_SLOTS; i++) {
            this.attachCardListeners(i);
        }
    }

    private cardTemplate(i: number): string {
        const slot = this.slots[i];
        const occupied = slot !== null;
        const morphLabel = occupied ? (MORPHOLOGY_LABELS[slot!.morphology] ?? `#${slot!.morphology}`) : '—';
        const climateTrunc = occupied ? slot!.climate : '—';
        const dateStr = occupied ? this.formatDate(slot!.savedAt) : '';
        const frameStr = occupied ? slot!.frameNumber.toLocaleString() : '—';
        const titleText = occupied ? (slot!.title ?? 'Occupied') : 'Empty';

        return `
<div class="card${occupied ? ' occupied' : ''}" data-slot="${i}">

    <!-- Per-slot modal overlay (hidden by default) -->
    <div class="modal-overlay" data-modal="${i}">
        <div class="modal-message" data-modal-msg="${i}"></div>
        <div class="modal-buttons">
            <button class="modal-confirm" data-modal-confirm="${i}"></button>
            <button class="modal-cancel" data-modal-cancel="${i}">Cancel</button>
        </div>
    </div>

    <div class="card-header">
        <span class="card-title" data-title="${i}">${titleText}</span>
        <input class="card-title-input" data-title-input="${i}" type="text" value="${titleText}" />
        <button class="pen-btn" data-pen="${i}" title="Rename"${!occupied ? ' style="display:none"' : ''}>✏️</button>
    </div>
    
    <div class="meta-row">
            <span class="card-datetime" data-datetime="${i}">${dateStr}</span>
            <span class="card-slot-num">${i + 1}</span>
    </div>

    <div class="meta" data-meta="${i}">
        <div class="meta-row">
            <span class="meta-label">Step</span>
            <span class="meta-value" data-frame="${i}">${frameStr}</span>
        </div>
        <div class="meta-row">
            <span class="meta-label">Climate</span>
            <span class="meta-value" data-climate="${i}">${climateTrunc}</span>
        </div>
        <div class="meta-row">
            <span class="meta-label">Morphology</span>
            <span class="meta-value" data-morph="${i}">${morphLabel}</span>
        </div>

    </div>

    <div class="btn-row">
        <button class="btn-save"  data-action="save"  data-slot="${i}">Save</button>
        <button class="btn-load"  data-action="load"  data-slot="${i}"${!occupied ? ' disabled' : ''}>Load</button>
        <button class="btn-clear" data-action="clear" data-slot="${i}"${!occupied ? ' disabled' : ''}>Clear</button>
    </div>
</div>`;
    }

    private attachCardListeners(i: number): void {
        const root = this.shadowRoot!;

        const btnSave  = root.querySelector<HTMLButtonElement>(`[data-action="save"][data-slot="${i}"]`)!;
        const btnLoad  = root.querySelector<HTMLButtonElement>(`[data-action="load"][data-slot="${i}"]`)!;
        const btnClear = root.querySelector<HTMLButtonElement>(`[data-action="clear"][data-slot="${i}"]`)!;
        const confirmBtn = root.querySelector<HTMLButtonElement>(`[data-modal-confirm="${i}"]`)!;
        const cancelBtn  = root.querySelector<HTMLButtonElement>(`[data-modal-cancel="${i}"]`)!;

        btnSave.addEventListener('click', () => {
            if (this.slots[i] !== null) {
                this.showModal(i, 'save');
            } else {
                this.emitAction('slotSave', i);
            }
        });

        btnLoad.addEventListener('click', () => {
            this.showModal(i, 'load');
        });

        btnClear.addEventListener('click', () => {
            this.showModal(i, 'clear');
        });

        confirmBtn.addEventListener('click', () => {
            const kind = confirmBtn.dataset.kind as ModalKind;
            this.hideModal(i);
            if (kind === 'save')  this.emitAction('slotSave',  i);
            if (kind === 'load')  this.emitAction('slotLoad',  i);
            if (kind === 'clear') this.emitAction('slotClear', i);
        });

        cancelBtn.addEventListener('click', () => {
            this.hideModal(i);
        });

        // ── Editable title ──
        const titleSpan  = root.querySelector<HTMLElement>(`[data-title="${i}"]`)!;
        const titleInput = root.querySelector<HTMLInputElement>(`[data-title-input="${i}"]`)!;
        const penBtn     = root.querySelector<HTMLButtonElement>(`[data-pen="${i}"]`)!;

        const card = root.querySelector<HTMLElement>(`.card[data-slot="${i}"]`)!;
        const rowButtons = Array.from(card.querySelectorAll<HTMLButtonElement>('.btn-row button'));

        const startEditing = () => {
            State.setIsPaused(true);
            if (this.slots[i] === null) return;
            titleSpan.style.display = 'none';
            penBtn.style.display    = 'none';
            titleInput.classList.add('visible');
            titleInput.value = titleSpan.textContent ?? '';
            // Save current disabled state and disable all row buttons
            rowButtons.forEach(btn => {
                btn.dataset.preEditDisabled = btn.disabled ? '1' : '0';
                btn.disabled = true;
            });
            titleInput.focus();
            titleInput.select();
        };

        const stopEditing = () => {
            titleInput.classList.remove('visible');
            titleSpan.style.display = '';
            penBtn.style.display    = '';
            // Restore previous disabled state for each button
            rowButtons.forEach(btn => {
                btn.disabled = btn.dataset.preEditDisabled === '1';
                delete btn.dataset.preEditDisabled;
            });
            this.emitAction('slotTitleChange', i);
            State.setIsPaused(false);
        };

        penBtn.addEventListener('click', startEditing);
        titleSpan.addEventListener('dblclick', startEditing);

        titleInput.addEventListener('input', () => {
            const newTitle = titleInput.value;
            titleSpan.textContent = newTitle;
            // Persist into in-memory slot data
            if (this.slots[i]) {
                this.slots[i] = { ...this.slots[i]!, title: newTitle };
            }
        });

        titleInput.addEventListener('blur', stopEditing);

        titleInput.addEventListener('keydown', (e: KeyboardEvent) => {
            if (e.key === 'Enter' || e.key === 'Escape') {
                titleInput.blur();
            }
        });
    }

    // ─── Modal helpers ────────────────────────────────────────────────────────

    private showModal(index: number, kind: ModalKind): void {
        const root = this.shadowRoot!;
        const overlay  = root.querySelector<HTMLElement>(`[data-modal="${index}"]`)!;
        const msgEl    = root.querySelector<HTMLElement>(`[data-modal-msg="${index}"]`)!;
        const confirmBtn = root.querySelector<HTMLButtonElement>(`[data-modal-confirm="${index}"]`)!;

        const messages: Record<ModalKind, string> = {
            save:  '<strong>Warning:</strong> The state previously saved in this slot will be lost!',
            load:  'The current simulation state will be lost if you load from this slot.',
            clear: '<strong>Warning:</strong> The state saved in this slot will be permanently lost!',
        };

        const labels: Record<ModalKind, string> = {
            save:  'Save',
            load:  'Load',
            clear: 'Clear',
        };

        const cssClasses: Record<ModalKind, string> = {
            save:  'modal-confirm-save',
            load:  'modal-confirm-load',
            clear: 'modal-confirm-clear',
        };

        msgEl.innerHTML = messages[kind];
        confirmBtn.textContent = labels[kind];
        confirmBtn.className = `modal-confirm ${cssClasses[kind]}`;
        confirmBtn.dataset.kind = kind;

        overlay.classList.add('visible');
    }

    private hideModal(index: number): void {
        const overlay = this.shadowRoot!.querySelector<HTMLElement>(`[data-modal="${index}"]`)!;
        overlay.classList.remove('visible');
    }

    // ─── Card refresh (after external data update) ────────────────────────────

    private refreshCard(index: number): void {
        const root = this.shadowRoot!;
        const slot = this.slots[index];
        const occupied = slot !== null;
        const card = root.querySelector<HTMLElement>(`.card[data-slot="${index}"]`)!;

        // Title — preserve user-edited label when occupied
        const titleText = occupied ? (slot!.title ?? 'Occupied') : 'Empty';
        card.querySelector<HTMLElement>(`[data-title="${index}"]`)!.textContent = titleText;
        const titleInput = card.querySelector<HTMLInputElement>(`[data-title-input="${index}"]`)!;
        if (!titleInput.classList.contains('visible')) {
            titleInput.value = titleText;
        }
        card.classList.toggle('occupied', occupied);

        // Show pen button only for occupied slots
        const penBtn = card.querySelector<HTMLButtonElement>(`[data-pen="${index}"]`)!;
        penBtn.style.display = occupied ? '' : 'none';

        // Datetime
        card.querySelector<HTMLElement>(`[data-datetime="${index}"]`)!.textContent =
            occupied ? this.formatDate(slot!.savedAt) : '';

        // Meta
        card.querySelector<HTMLElement>(`[data-frame="${index}"]`)!.textContent =
            occupied ? slot!.frameNumber.toLocaleString() : '—';
        card.querySelector<HTMLElement>(`[data-climate="${index}"]`)!.textContent =
            occupied ? slot!.climate : '—';
        card.querySelector<HTMLElement>(`[data-morph="${index}"]`)!.textContent =
            occupied ? (MORPHOLOGY_LABELS[slot!.morphology] ?? `#${slot!.morphology}`) : '—';

        // Button states
        const btnLoad  = card.querySelector<HTMLButtonElement>(`[data-action="load"]`)!;
        const btnClear = card.querySelector<HTMLButtonElement>(`[data-action="clear"]`)!;
        btnLoad.disabled  = !occupied;
        btnClear.disabled = !occupied;
    }

    // ─── Utilities ────────────────────────────────────────────────────────────

    private emitAction(eventName: string, slotIndex: number): void {
        this.dispatchEvent(new CustomEvent(eventName, {
            detail: { slotIndex },
            bubbles: true,
            composed: true,
        }));
    }

    private formatDate(ts: number): string {
        const d = new Date(ts);
        const pad = (n: number) => String(n).padStart(2, '0');
        return `${d.getFullYear()}-${pad(d.getMonth() + 1)}-${pad(d.getDate())} `
             + `${pad(d.getHours())}:${pad(d.getMinutes())}:${pad(d.getSeconds())}`;
    }
}

customElements.define('save-load-panel', SaveLoadPanel);

