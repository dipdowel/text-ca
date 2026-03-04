/**
 * Tab navigation functionality
 * Handles switching between different control panels
 */

const TAB_STORAGE_KEY = 'selectedTab';
const DEFAULT_TAB = 'readme';

/**
 * Switches to a specific tab
 */
function switchToTab(targetTab: string): void {
    const tabButtons = document.querySelectorAll<HTMLButtonElement>('.tab-button');
    const tabContents = document.querySelectorAll<HTMLElement>('.tab-content');

    // Remove active class from all buttons and contents
    tabButtons.forEach(btn => btn.classList.remove('active'));
    tabContents.forEach(content => content.classList.remove('active'));

    // Add active class to the target button
    const targetButton = document.querySelector<HTMLButtonElement>(`[data-tab="${targetTab}"]`);
    if (targetButton) {
        targetButton.classList.add('active');
    }

    // Show corresponding tab content
    const targetContent = document.querySelector<HTMLElement>(`[data-tab-content="${targetTab}"]`);
    if (targetContent) {
        targetContent.classList.add('active');
    }
}

export function initializeTabs(): void {
    const tabButtons = document.querySelectorAll<HTMLButtonElement>('.tab-button');

    // Restore the previously selected tab from localStorage, or use default
    const savedTab = localStorage.getItem(TAB_STORAGE_KEY) || DEFAULT_TAB;
    switchToTab(savedTab);

    // Add click event listeners to all tab buttons
    tabButtons.forEach(button => {
        button.addEventListener('click', () => {
            const targetTab = button.getAttribute('data-tab');

            if (!targetTab) return;

            // Switch to the clicked tab
            switchToTab(targetTab);

            // Save the selected tab to localStorage
            localStorage.setItem(TAB_STORAGE_KEY, targetTab);
        });
    });
}

