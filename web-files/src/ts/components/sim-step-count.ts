/**
 * <sim-step-count> — displays the current simulation step counter.
 *
 * All instances on the page stay in sync: call SimStepCount.setCount(n)
 * (static helper) to update every registered instance at once.
 *
 * Styling: the inner span is exposed as a CSS part named "value".
 * Use `sim-step-count::part(value) { ... }` to fully override the default style.
 *
 * To style individual instances differently, pass a class:
 *   <sim-step-count class="my-style"></sim-step-count>
 * Then target it with:
 *   sim-step-count.my-style::part(value) { ... }
 * No extra setup is needed — the browser resolves class + ::part() natively.
 */
export class SimStepCount extends HTMLElement {
    private static instances: Set<SimStepCount> = new Set();
    private static currentCount: number = 0;

    /** Update every <sim-step-count> on the page with the new value. */
    static setCount(value: number): void {
        SimStepCount.currentCount = value;
        const text = value.toString();
        for (const instance of SimStepCount.instances) {
            instance.shadowRoot!.querySelector<HTMLElement>('.value')!.textContent = text;
        }
    }

    connectedCallback(): void {
        this.attachShadow({ mode: 'open' });
        this.shadowRoot!.innerHTML = `
            <style>
                :host { display: contents; }
                .value {
                    font-size: inherit;
                    color: inherit;
                    font-weight: inherit;
                    font-family: inherit;
                }
            </style>
            <span class="value" part="value">${SimStepCount.currentCount}</span>`;
        SimStepCount.instances.add(this);
    }

    disconnectedCallback(): void {
        SimStepCount.instances.delete(this);
    }
}

customElements.define('sim-step-count', SimStepCount);
