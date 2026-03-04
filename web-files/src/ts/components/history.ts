import { loadHistory, clearHistory, toggleEntryFlag, type HistoryEntry, type Substate } from '../persistence.js';
import { MorphologyType } from '../morphology-type.js';

/**
 * HistoryPanel – web component that renders the simulation history log.
 *
 * Public API:
 *  - refresh()  – re-render the history list from persisted data
 *  - init()     – wire up the "Clear All" button and auto-refresh timer
 */
export class HistoryPanel extends HTMLElement {
    private _refreshInterval: ReturnType<typeof setInterval> | null = null;
    private _collapsedKeys = new Set<string>();
    private _selectedSubstates = new Map<string, number>(); // entry key → substate index (original order)
    private _onLoadEntry: ((entry: HistoryEntry, substate: Substate) => void) | null = null;

    constructor() {
        super();
        this.attachShadow({ mode: 'open' });
    }

    /** Register a callback invoked when the user clicks Load on a history entry. */
    setLoadHandler(handler: (entry: HistoryEntry, substate: Substate) => void): void {
        this._onLoadEntry = handler;
    }

    connectedCallback(): void {
        this._render();
        this.init();
    }

    disconnectedCallback(): void {
        if (this._refreshInterval !== null) {
            clearInterval(this._refreshInterval);
            this._refreshInterval = null;
        }
    }

    // ─── Public API ──────────────────────────────────────────────────────────

    /** Wire up the clear button and start the auto-refresh interval. */
    init(): void {
        const clearBtn = this.shadowRoot!.getElementById('clear-history-btn');
        if (clearBtn) {
            clearBtn.onclick = () => {
                if (confirm('Are you sure you want to clear all history? This cannot be undone.')) {
                    clearHistory();
                    this.refresh();
                }
            };
        }

        if (this._refreshInterval === null) {
            this._refreshInterval = setInterval(() => this.refresh(), 30_000);
        }

        this.refresh();
    }

    /** Re-render the history list. */
    refresh(): void {
        const listEl = this.shadowRoot!.getElementById('history-list');
        if (!listEl) return;

        const history = loadHistory();
        listEl.innerHTML = '';

        if (history.entries.length === 0) {
            const empty = document.createElement('div');
            empty.className = 'history-empty';
            empty.textContent = 'No history yet. Make changes to start tracking.';
            listEl.appendChild(empty);
            return;
        }

        const reversed = [...history.entries].reverse();
        reversed.forEach((entry, idx) => {
            listEl.appendChild(this._renderEntry(entry, history.entries.length - 1 - idx));
        });
    }

    // ─── Private helpers ─────────────────────────────────────────────────────

    private _render(): void {
        this.shadowRoot!.innerHTML = `
<style>
    :host {
        display: block;
        width: 100%;
        font-family: system-ui, -apple-system, BlinkMacSystemFont, 'Segoe UI', sans-serif;
        color: #e1e7ed;
    }

    .log-container {
        margin-top: 20px;
        width: 100%;
        display: flex;
        flex-direction: column;
    }

    .history-header {
        display: flex;
        justify-content: space-between;
        align-items: center;
        margin-bottom: 12px;
        flex-shrink: 0;
        background: #0a080f;
        padding: 8px 0;
        position: sticky;
        top: 0;
        z-index: 10;
    }

    .history-header h3 {
        color: #e1e7ed;
        font-size: 1rem;
        font-weight: 600;
        margin: 0;
    }

    .history-btn {
        background: #21262d;
        border: 1px solid #30363d;
        color: #c9d1d9;
        padding: 6px 12px;
        border-radius: 6px;
        font-size: 0.85rem;
        cursor: pointer;
        transition: all 0.2s ease;
    }

    .history-btn:hover {
        background: #30363d;
        border-color: #8b949e;
    }

    .history-btn:active {
        background: #161b22;
    }

    .history-list {
        max-height: 100%;
        width: 100%;
        overflow-y: auto;
        background: #0d1117;
        border: none;
        border-radius: 6px;
        padding: 8px;
        margin-bottom: 22px;
    }

    .history-empty {
        color: #8b949e;
        font-size: 0.9rem;
        text-align: center;
        padding: 40px 20px;
    }

    .history-entry {
        background: #161b22;
        border-bottom: 1px solid #21262d;
        padding: 16px 12px;
        cursor: pointer;
        transition: all 0.2s ease;
        display: flex;
        flex-direction: column;
        gap: 6px;
        border-radius: 10px;
    }

    .history-entry:hover {
        background: #1c2128;
    }

    .history-entry:last-child {
        border-bottom: none;
    }

    .history-entry-header {
        display: flex;
        justify-content: space-between;
        align-items: center;
        gap: 12px;
    }

    .history-entry-info {
        display: flex;
        align-items: center;
        gap: 12px;
        flex: 1;
        min-width: 0;
    }

    .history-entry-title {
        color: #8b949e;
        font-size: 0.75rem;
        font-weight: 500;
        white-space: nowrap;
        min-width: 60px;
    }

    .history-entry-timestamp {
        color: #6e7681;
        font-size: 0.75rem;
        white-space: nowrap;
        min-width: 70px;
    }

    button.history-entry-flag {
        background: transparent;
        color: #6e7681;
        font-size: 1rem;
        cursor: pointer;
        padding: 6px;
        min-width: 30px;
        width: 30px;
        height: 100%;
        display: flex;
        align-items: center;
        justify-content: center;
        transition: transform 0.2s ease;
        flex-shrink: 0;
        border: none;
    }

    .history-entry-flag:hover {
        transform: scale(1.2);
    }

    .history-entry-flag.flagged {
        color: #f85149;
    }

    .history-entry-details {
        display: flex;
        align-items: center;
        gap: 16px;
        font-size: 0.8rem;
        flex-wrap: wrap;
    }

    .history-entry-field {
        display: flex;
        align-items: center;
        gap: 6px;
    }

    .history-entry-label {
        color: #8b949e;
        font-size: 0.75rem;
    }

    .history-entry-value {
        color: #e1e7ed;
        font-family: 'SF Mono', 'Monaco', 'Inconsolata', 'Fira Code', 'Fira Mono', 'Roboto Mono', monospace;
        font-size: 0.8rem;
    }

    .history-substate {
        background: #0d1117;
        border-radius: 3px;
        padding: 6px 10px;
        font-size: 0.75rem;
        margin-left: 72px;
    }

    .history-substates-toggle {
        display: flex;
        align-items: center;
        gap: 4px;
        color: #6e7681;
        font-size: 0.7rem;
        cursor: pointer;
        user-select: none;
        margin-bottom: 4px;
    }

    .history-substates-toggle:hover {
        color: #c9d1d9;
    }

    .history-substate-toggle-arrow {
        font-size: 0.6rem;
        transition: transform 0.2s ease;
        display: inline-block;
        transform: rotate(90deg);
    }

    .history-substate-toggle-arrow.collapsed {
        transform: rotate(0deg);
    }

    .history-substate-params {
        display: flex;
        flex-wrap: wrap;
        gap: 12px;
        color: #c9d1d9;
    }

    .history-substate-param {
        font-family: 'SF Mono', 'Monaco', 'Inconsolata', 'Fira Code', 'Fira Mono', 'Roboto Mono', monospace;
        font-size: 0.75rem;
        white-space: nowrap;
    }

    .history-substate-param-name {
        color: #8b949e;
    }

    .history-substates-list {
        display: flex;
        flex-direction: column;
        gap: 4px;
        margin-top: 6px;
    }

    .history-substates-list.hidden {
        display: none;
    }

    .history-substate-row {
        background: #161b22;
        border-radius: 3px;
        padding: 5px 8px;
        display: flex;
        align-items: center;
        gap: 12px;
        cursor: pointer;
        transition: background 0.15s ease;
    }

    .history-substate-row:hover {
        background: #1c2128;
    }

    .history-substate-row.selected {
        background: #191f27;
        /*background: #1a2a3a;*/
        /*outline: 1px solid #1f6feb;*/
    }

    .history-substate-row-timestamp {
        color: #6e7681;
        font-size: 0.7rem;
        white-space: nowrap;
        min-width: 60px;
    }

    /* Custom radio button */
    .substate-radio {
        appearance: none;
        -webkit-appearance: none;
        width: 12px;
        height: 12px;
        border-radius: 50%;
        border: 1.5px solid #484f58;
        background: transparent;
        cursor: pointer;
        flex-shrink: 0;
        transition: border-color 0.15s ease, background 0.15s ease;
        margin: 0;
    }

    .substate-radio:hover {
        border-color: #8b949e;
    }

    .substate-radio:checked {
        border-color: #1f6feb;
        background: #1f6feb;
        box-shadow: inset 0 0 0 2.5px #0d1117;
    }

    .history-list::-webkit-scrollbar { width: 8px; }
    .history-list::-webkit-scrollbar-track { background: #0d1117; border-radius: 4px; }
    .history-list::-webkit-scrollbar-thumb { background: #30363d; border-radius: 4px; }
    .history-list::-webkit-scrollbar-thumb:hover { background: #484f58; }

    .btn-load {
        padding: 4px 10px;
        font-size: 0.75rem;
        cursor: pointer;
        border-radius: 6px;
        border: 1px solid #1f6feb;
        background: #21262d;
        color: #58a6ff;
        transition: background 0.12s, border-color 0.12s;
        font-family: inherit;
        white-space: nowrap;
        flex-shrink: 0;
    }

    .btn-load:hover {
        background: #0d2149;
        border-color: #58a6ff;
    }

    .btn-load:active {
        background: #161b22;
    }
</style>

<div class="log-container">
    <div class="history-header">
        <h3>History</h3>
</p>
        <button id="clear-history-btn" class="history-btn">Clear All</button>
    </div>
    
    <div id="history-list" class="history-list">
        <div class="history-empty">No history yet. Make changes to start tracking.</div>
    </div>
</div>`;
    }

    private _formatTimestamp(timestamp: number): string {
        const date = new Date(timestamp);
        const now = new Date();
        const diffMs = now.getTime() - date.getTime();
        const diffMins = Math.floor(diffMs / 60000);
        const diffHours = Math.floor(diffMs / 3600000);
        const diffDays = Math.floor(diffMs / 86400000);

        if (diffMins < 1) return 'Just now';
        if (diffMins < 60) return `${diffMins}m ago`;
        if (diffHours < 24) return `${diffHours}h ago`;
        if (diffDays < 7) return `${diffDays}d ago`;

        const timeStr = date.toLocaleTimeString('en-US', { hour: '2-digit', minute: '2-digit' });
        const dateStr = date.toLocaleDateString('en-US', { month: 'short', day: 'numeric' });
        return `${dateStr} ${timeStr}`;
    }

    private _formatMorphology(morphology: number): string {
        switch (morphology) {
            case MorphologyType.Square:   return 'Square';
            case MorphologyType.Diamond:  return 'Diamond';
            case MorphologyType.Diagonal: return 'Diagonal';
            case MorphologyType.Circle:   return 'Circle';
            default: return `Unknown (${morphology})`;
        }
    }

    private _renderSubstateParams(substate: Substate): HTMLElement {
        const params = document.createElement('div');
        params.className = 'history-substate-params';

        const paramsList = [
            { name: 'H',   value: substate.hue?.toFixed(3)        || '—' },
            { name: 'C',   value: substate.contrast?.toFixed(3)   || '—' },
            { name: 'B',   value: substate.brightness?.toString() || '—' },
            { name: 'V',   value: substate.vibrance?.toFixed(3)   || '—' },
            { name: 'FPS', value: substate.fps?.toString()        || '—' },
        ];

        paramsList.forEach(({ name, value }) => {
            const paramDiv = document.createElement('div');
            paramDiv.className = 'history-substate-param';
            paramDiv.innerHTML = `<span class="history-substate-param-name">${name}:</span> ${value}`;
            params.appendChild(paramDiv);
        });

        return params;
    }

    private _renderEntry(entry: HistoryEntry, index: number): HTMLElement {
        const entryDiv = document.createElement('div');
        entryDiv.className = 'history-entry';
        entryDiv.dataset.key = entry.key;

        const header = document.createElement('div');
        header.className = 'history-entry-header';

        const info = document.createElement('div');
        info.className = 'history-entry-info';

        const title = document.createElement('div');
        title.className = 'history-entry-title';
        title.textContent = `#${index + 1}`;

        const timestamp = document.createElement('div');
        timestamp.className = 'history-entry-timestamp';
        timestamp.textContent = this._formatTimestamp(entry.timestamp);

        const details = document.createElement('div');
        details.className = 'history-entry-details';

        const climateField = document.createElement('div');
        climateField.className = 'history-entry-field';
        const climateLabel = document.createElement('span');
        climateLabel.className = 'history-entry-label';
        climateLabel.textContent = 'Climate:';
        const climateValue = document.createElement('span');
        climateValue.className = 'history-entry-value';
        climateValue.textContent = entry.climate.toString();
        climateField.appendChild(climateLabel);
        climateField.appendChild(climateValue);

        const morphField = document.createElement('div');
        morphField.className = 'history-entry-field';
        const morphLabel = document.createElement('span');
        morphLabel.className = 'history-entry-label';
        morphLabel.textContent = 'Morphology:';
        const morphValue = document.createElement('span');
        morphValue.className = 'history-entry-value';
        morphValue.textContent = this._formatMorphology(entry.morphology);
        morphField.appendChild(morphLabel);
        morphField.appendChild(morphValue);

        details.appendChild(climateField);
        details.appendChild(morphField);

        const loadBtn = document.createElement('button');
        loadBtn.className = 'btn-load';
        loadBtn.textContent = 'Load';
        loadBtn.onclick = (e) => {
            e.stopPropagation();
            if (!this._onLoadEntry) return;
            const selectedIdx = this._selectedSubstates.get(entry.key) ?? entry.subStates.length - 1;
            const substate = entry.subStates[selectedIdx];
            this._onLoadEntry(entry, substate);
        };

        details.appendChild(loadBtn);

        info.appendChild(title);
        info.appendChild(timestamp);
        info.appendChild(details);

        const flagBtn = document.createElement('button');
        flagBtn.className = `history-entry-flag ${entry.flag ? 'flagged' : ''}`;
        flagBtn.textContent = entry.flag ? '⭐' : '☆';
        flagBtn.title = entry.flag ? 'Remove bookmark' : 'Bookmark this entry';
        flagBtn.onclick = (e) => {
            e.stopPropagation();
            toggleEntryFlag(entry.key);
            this.refresh();
        };

        header.appendChild(info);
        header.appendChild(flagBtn);
        entryDiv.appendChild(header);

        if (entry.subStates.length > 0) {
            const isCollapsed = this._collapsedKeys.has(entry.key);

            // Default selection: latest substate (highest original index)
            if (!this._selectedSubstates.has(entry.key)) {
                this._selectedSubstates.set(entry.key, entry.subStates.length - 1);
            }

            const substateDiv = document.createElement('div');
            substateDiv.className = 'history-substate';

            // ── Toggle button ────────────────────────────────────────────────
            const toggleBtn = document.createElement('div');
            toggleBtn.className = 'history-substates-toggle';
            const arrow = document.createElement('span');
            arrow.className = `history-substate-toggle-arrow${isCollapsed ? ' collapsed' : ''}`;
            arrow.textContent = '▶';
            const countLabel = document.createElement('span');
            countLabel.textContent = `Rendering & Time (${entry.subStates.length})`;
            toggleBtn.appendChild(arrow);
            toggleBtn.appendChild(countLabel);


            // ── Full substates list ──────────────────────────────────────────
            const substatesList = document.createElement('div');
            substatesList.className = `history-substates-list${isCollapsed ? ' hidden' : ''}`;

            const reversedSubstates = [...entry.subStates].reverse();
            reversedSubstates.forEach((substate, reversedIdx) => {
                // Map back to original index (for stable identity in _selectedSubstates)
                const originalIdx = entry.subStates.length - 1 - reversedIdx;
                const isSelected = this._selectedSubstates.get(entry.key) === originalIdx;

                const row = document.createElement('div');
                row.className = `history-substate-row${isSelected ? ' selected' : ''}`;

                const radio = document.createElement('input');
                radio.type = 'radio';
                radio.className = 'substate-radio';
                radio.name = `substate-${entry.key}-${(entry?.timestamp||Date.now())}`;
                radio.checked = isSelected;
                radio.onclick = (e) => e.stopPropagation();
                radio.onchange = () => {
                    this._selectedSubstates.set(entry.key, originalIdx);
                    // Update selected class on sibling rows
                    substatesList.querySelectorAll('.history-substate-row').forEach(r => r.classList.remove('selected'));
                    row.classList.add('selected');
                };

                // Clicking the row also selects the radio
                row.onclick = (e) => {
                    e.stopPropagation();
                    radio.checked = true;
                    radio.dispatchEvent(new Event('change'));
                };

                const ts = document.createElement('span');
                ts.className = 'history-substate-row-timestamp';
                ts.textContent = this._formatTimestamp(substate.timestamp);

                row.appendChild(radio);
                row.appendChild(ts);
                row.appendChild(this._renderSubstateParams(substate));
                substatesList.appendChild(row);
            });

            toggleBtn.onclick = (e) => {
                // latestParams.classList.add('hidden');
                e.stopPropagation();
                if (this._collapsedKeys.has(entry.key)) {
                    this._collapsedKeys.delete(entry.key);
                    arrow.classList.remove('collapsed');
                    substatesList.classList.remove('hidden');

                } else {
                    this._collapsedKeys.add(entry.key);
                    arrow.classList.add('collapsed');
                    substatesList.classList.add('hidden');
                    // latestParams.classList.remove('hidden');
                }
            };


            substateDiv.appendChild(toggleBtn);
            // substateDiv.appendChild(latestParams);
            substateDiv.appendChild(substatesList);
            entryDiv.appendChild(substateDiv);
        }

        return entryDiv;
    }
}

customElements.define('history-panel', HistoryPanel);

