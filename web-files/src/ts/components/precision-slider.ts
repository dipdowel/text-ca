/**
 * PrecisionSlider - A reusable web component for precision slider controls
 *
 * Attributes:
 * - label: The label text for the slider
 * - step-label: Optional label to display to the right of the main label
 * - min: Minimum value for the slider
 * - max: Maximum value for the slider
 * - step: Step increment for the slider
 * - value: Initial value
 * - color: Base color for the slider (e.g., "#3fb950", "#58a6ff", "#bc8cff", "#fb923c")
 * - show-reset: Whether to show the reset button
 * - reset-value: Value to reset to (defaults to initial value)
 *
 * Events:
 * - value-change: Fired when the slider value changes (detail: { value: string })
 * - reset: Fired when the reset button is clicked (detail: { value: string })
 */
export class PrecisionSlider extends HTMLElement {
    private slider!: HTMLInputElement;
    private valueDisplay!: HTMLSpanElement;
    private resetBtn: HTMLButtonElement | null = null;
    private initialValue!: string;

    constructor() {
        super();
        this.attachShadow({ mode: 'open' });
    }

    connectedCallback() {
        console.log('PrecisionSlider: connectedCallback called');
        const label = this.getAttribute('label') || 'Adjust';
        const stepLabel = this.getAttribute('step-label') || '';
        const min = this.getAttribute('min') || '0';
        const max = this.getAttribute('max') || '100';
        const step = this.getAttribute('step') || '1';
        const value = this.getAttribute('value') || '0';
        const color = this.getAttribute('color') || '#58a6ff';
        const showReset = this.hasAttribute('show-reset');

        this.initialValue = this.getAttribute('reset-value') || value;

        console.log(`PrecisionSlider: Initializing with label="${label}", min=${min}, max=${max}, value=${value}, color=${color}`);

        this.shadowRoot!.innerHTML = `
            <style>
                :host {
                    --base-color: ${color};
                    --darker-color: color-mix(in srgb, var(--base-color) 75%, black 25%);
                    --lighter-color: color-mix(in srgb, var(--base-color) 65%, white 35%);
                    --hover-color: color-mix(in srgb, var(--base-color) 70%, white 30%);
                    --background-dark: color-mix(in srgb, var(--base-color) 25%, black 75%);
                }

                .slider-group {
                    /*margin-bottom: 10px;*/
                    padding-bottom: 8px;
                    display: block;
                    min-height: 30px;
                }

                .slider-label {
                    display: flex;
                    justify-content: space-between;
                    align-items: center;
                    font-size: 0.9rem;
                    color: #8b949e;
                    margin-bottom: 4px;
                    font-weight: 500;
                    opacity: 1;
                    line-height: 1.2;
                }

                .label-left {
                    display: flex;
                    align-items: center;
                    gap: 4px;
                }

                .step-label {
                    color: #e0e4ec;                    
                }

                .reset-btn {
                    padding: 2px 8px;
                    font-size: 0.85rem;
                    min-width: auto;
                    background: #21262d;
                    border: 1px solid #30363d;
                    color: #8b949e;
                    margin-left: 10px;
                    border-radius: 6px;
                    cursor: pointer;
                    font-family: inherit;
                    transition: all 0.2s ease;
                    opacity: 1;
                    line-height: 1;
                }

                .reset-btn:hover {
                    background: #30363d;
                    color: #c9d1d9;
                }

                .slider {
                    width: 100%;
                    height: 6px;
                    border-radius: 3px;
                    outline: none;
                    -webkit-appearance: none;
                    appearance: none;
                    opacity: 1;
                    background: linear-gradient(to right, var(--darker-color) 0%, var(--lighter-color) 100%);
                }

                .slider::-webkit-slider-thumb {
                    -webkit-appearance: none;
                    appearance: none;
                    width: 18px;
                    height: 18px;
                    border-radius: 50%;
                    cursor: pointer;
                    transition: transform 0.2s ease;
                    margin-top: -6px;
                    border: 2px solid #0d1117;
                    opacity: 1;
                    background: var(--base-color);
                }

                .slider::-webkit-slider-thumb:hover {
                    transform: scale(1.15);
                    background: var(--hover-color);
                }

                .slider::-webkit-slider-thumb:active {
                    transform: scale(1.25);
                }

                .slider::-moz-range-thumb {
                    width: 18px;
                    height: 18px;
                    border-radius: 50%;
                    border: 2px solid #0d1117;
                    cursor: pointer;
                    transition: transform 0.2s ease;
                    opacity: 1;
                    background: var(--base-color);
                }

                .slider::-moz-range-thumb:hover {
                    transform: scale(1.15);
                    background: var(--hover-color);
                }

                .slider::-moz-range-thumb:active {
                    transform: scale(1.25);
                }

                /* Mobile improvements */
                @media (max-width: 768px) {
                    .slider::-webkit-slider-thumb {
                        width: 24px;
                        height: 24px;
                        margin-top: -9px;
                    }

                    .slider::-moz-range-thumb {
                        width: 24px;
                        height: 24px;
                    }

                    .slider {
                        height: 8px;
                    }

                    .slider-label {
                        font-size: 0.95rem;
                    }

                    .slider-value {
                        font-size: 1rem;
                    }

                    .slider-group:hover .slider-value {
                        font-size: 1rem;
                    }

                    .reset-btn {
                        padding: 4px 10px;
                        font-size: 0.9rem;
                        min-height: 32px;
                    }
                }

                .slider-value {
                    display: inline-block;
                    font-family: 'Courier New', monospace;
                    font-size: 1.1rem;
                    /*color: #8b949e;*/
                    color: white;
                    min-width: 40px;
                    text-align: right;
                    transition: all 0.3s ease;
                    opacity: 0.8;
                    margin-right: 2px;
                    line-height: 1.2;
                    border: solid 1px #8b949e;
                    border-radius: 4px;
                    padding: 2px 4px;
                    margin-left:4px;
                }

                .slider-group:hover .slider-value {
                    font-size: 1.1rem;
                    opacity: 1;
                    min-width: 70px;
                    margin-right: 4px;
                    border-color: var(--base-color);
                    background: var(--background-dark);
                }
            </style>
            <div class="slider-group">
                <label class="slider-label">
                    <span class="label-left">
                        ${stepLabel ? `<span class="step-label">${stepLabel}</span>` : ''}
                        <span>${label}</span>
                        <span class="slider-value">${value}</span>
                    </span>
                    ${showReset ? '<button class="reset-btn" title="Reset">↺</button>' : ''}
                </label>
                <input type="range" class="slider" 
                    min="${min}" max="${max}" step="${step}" value="${value}" />
            </div>
        `;


        this.slider = this.shadowRoot!.querySelector('.slider')!;
        this.valueDisplay = this.shadowRoot!.querySelector('.slider-value')!;

        console.log('PrecisionSlider: Shadow DOM elements found:', {
            slider: this.slider !== null,
            valueDisplay: this.valueDisplay !== null
        });

        if (showReset) {
            this.resetBtn = this.shadowRoot!.querySelector('.reset-btn')!;
        }

        // Setup event listeners
        this.slider.addEventListener('input', () => this.handleInput());

        if (this.resetBtn) {
            this.resetBtn.addEventListener('click', () => this.handleReset());
        }
    }

    private handleInput(): void {
        const newValue = this.slider.value;
        this.valueDisplay.textContent = newValue;
        this.dispatchEvent(new CustomEvent('value-change', {
            detail: { value: newValue },
            bubbles: true,
            composed: true
        }));
    }

    private handleReset(): void {
        this.setValue(this.initialValue);
        this.dispatchEvent(new CustomEvent('reset', {
            detail: { value: this.initialValue },
            bubbles: true,
            composed: true
        }));
    }

    /**
     * Programmatically set the slider value
     */
    setValue(value: string): void {
        this.slider.value = value;
        this.valueDisplay.textContent = value;
    }

    /**
     * Get the current slider value
     */
    getValue(): string {
        return this.slider.value;
    }

    /**
     * Update the slider's attributes
     */
    static get observedAttributes() {
        return ['value'];
    }

    attributeChangedCallback(name: string, oldValue: string, newValue: string) {
        if (name === 'value' && this.slider && oldValue !== newValue) {
            this.setValue(newValue);
        }
    }
}

// Register the custom element
customElements.define('precision-slider', PrecisionSlider);

