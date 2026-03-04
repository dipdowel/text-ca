import { PrecisionSlider } from './components/precision-slider.js';
import { presets } from './presets.js';
import * as State from './state.js';

// Note: syncSlidersToValue and restartWorld are imported from app.ts
// to avoid circular dependencies
let syncSlidersToValueFn: ((targetValue: any) => void) | null = null;
let restartWorldFn: (() => void) | null = null;

/**
 * Initialize the preset module with required dependencies from app.ts
 */
export function initPresetModule(
    syncSlidersToValue: (targetValue: any) => void,
    restartWorld: () => void
): void {
    syncSlidersToValueFn = syncSlidersToValue;
    restartWorldFn = restartWorld;
}

/**
 * Apply a preset configuration to the world parameters
 */
export function applyPreset(presetIndex: number): void {
    if (presetIndex < 0 || presetIndex >= presets.length) {
        console.warn('Invalid preset index:', presetIndex);
        return;
    }

    if (!syncSlidersToValueFn || !restartWorldFn) {
        console.error('Preset module not initialized. Call initPresetModule first.');
        return;
    }

    const preset = presets[presetIndex];
    console.log('Applying preset:', preset.name);

    // Update climate value
    syncSlidersToValueFn(preset.climate);

    // Update morphology type
    State.setStateMorphologyType(preset.morphology);
    const morphologySelect = document.getElementById('morphology-type') as HTMLSelectElement;
    if (morphologySelect) {
        morphologySelect.value = preset.morphology.toString();
    }

    // Hue slider
    const hueSlider = document.getElementById('hue-slider') as PrecisionSlider;
    if (hueSlider) {
        if (preset.hue !== undefined) {
            hueSlider.setValue(preset.hue.toString());
            State.setHueValue(preset.hue);
            console.log('Applied preset hue:', preset.hue);
        } else {
            hueSlider.setValue("0");
            State.setHueValue(0.0);
            console.log('Reset hue to default for preset:', preset.name);
        }
    }

    // Contrast slider
    const contrastSlider = document.getElementById('contrast-slider') as PrecisionSlider;
    if (contrastSlider) {
        if (preset.contrast !== undefined) {
            contrastSlider.setValue(preset.contrast.toString());
            State.setContrastValue(preset.contrast);
            console.log('Applied preset contrast:', preset.contrast);
        } else {
            contrastSlider.setValue("1.0");
            State.setContrastValue(1.0);
            console.log('Reset contrast to default for preset:', preset.name);
        }
    }

    // Brightness slider
    const brightnessSlider = document.getElementById('brightness-slider') as PrecisionSlider;
    if (brightnessSlider) {
        if (preset.brightness !== undefined) {
            brightnessSlider.setValue(preset.brightness.toString());
            State.setBrightnessValue(preset.brightness);
            console.log('Applied preset brightness:', preset.brightness);
        } else {
            brightnessSlider.setValue("100");
            State.setBrightnessValue(100);
            console.log('Reset brightness to default for preset:', preset.name);
        }
    }

    // Tint color input
    const tintColorInput = document.getElementById('tint-color') as HTMLInputElement;
    if (tintColorInput) {
        if (preset.tint !== undefined) {
            // Convert u32 RGBA value to hex color (#RRGGBB)
            const r = (preset.tint >> 24) & 0xff;
            const g = (preset.tint >> 16) & 0xff;
            const b = (preset.tint >> 8) & 0xff;
            const hexColor = `#${r.toString(16).padStart(2, '0')}${g.toString(16).padStart(2, '0')}${b.toString(16).padStart(2, '0')}`;
            tintColorInput.value = hexColor;
            State.setTintValue(preset.tint);
            console.log('Applied preset tint:', hexColor, `(0x${preset.tint.toString(16).padStart(8, '0')})`);
        } else {
            tintColorInput.value = "#ffffff";
            State.setTintValue(0xffffffff);
            console.log('Reset tint to default for preset:', preset.name);
        }
    }

    // Vibrance slider
    const vibranceSlider = document.getElementById('vibrance-slider') as PrecisionSlider;
    if (vibranceSlider) {
        if (preset.vibrance !== undefined) {
            vibranceSlider.setValue(preset.vibrance.toString());
            State.setVibranceValue(preset.vibrance);
            console.log('Applied preset vibrance:', preset.vibrance);
        } else {
            vibranceSlider.setValue("0");
            State.setVibranceValue(0.0);
            console.log('Reset vibrance to default for preset:', preset.name);
        }
    }

    // FPS (Clock Rate) slider
    const clockRateSlider = document.getElementById('clock-rate') as PrecisionSlider;
    if (clockRateSlider) {
        if (preset.fps !== undefined) {
            clockRateSlider.setValue(preset.fps.toString());
            State.setMaxFPS(preset.fps);
            console.log('Applied preset fps:', preset.fps);
        } else {
            clockRateSlider.setValue("120");
            State.setMaxFPS(120);
            console.log('Reset fps to default for preset:', preset.name);
        }
    }

    restartWorldFn();
}

