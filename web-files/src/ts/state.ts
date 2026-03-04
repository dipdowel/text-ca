/**
 * Centralized state management for the cellular world application
 */

import Decimal from 'decimal.js';
import { MorphologyType } from './morphology-type.js';

// ============================================================================
// Constants
// ============================================================================

export const INITIAL_STATE_FRAME: number = 0;
export const INITIAL_STATE_CLIMATE: string = "1.0";
export const INITIAL_STATE_MORPHOLOGY_TYPE: MorphologyType = MorphologyType.Square;

export const CLIMATE_MIN = new Decimal("0.8");
export const CLIMATE_MAX = new Decimal("1.3");

// ============================================================================
// Animation State
// ============================================================================

export let isPaused: boolean = false;
export let frameCount: number = 0;

export function setIsPaused(value: boolean): void {
    isPaused = value;
    // console.debug(`>> paused?${isPaused?"yes":"no"}`);
}

export function setFrameCount(value: number): void {
    frameCount = value;
}

export function incrementFrameCount(): void {
    frameCount++;
}

// ============================================================================
// WASM State
// ============================================================================

export let bufPointer: number = 0;
export let bufSize: number = 0;

export function setBufferInfo(pointer: number, size: number): void {
    bufPointer = pointer;
    bufSize = size;
}

// ============================================================================
// Framerate Control
// ============================================================================

export let lastTimestamp: number = 0;
export let maxFPS: number = 120;
export let period: number = 1000 / maxFPS;

export function setLastTimestamp(value: number): void {
    lastTimestamp = value;
}

export function setMaxFPS(value: number): void {
    maxFPS = value;
    period = 1000 / maxFPS; // Automatically update period
}

export function setPeriod(value: number): void {
    period = value;
}

// ============================================================================
// Visual Effects State
// ============================================================================

export let hueValue: number = 0.0;
export let contrastValue: number = 1.0;
export let brightnessValue: number = 100;
export let tintValue: number = 0xffffffff;
export let vibranceValue: number = 0.0;

export function setHueValue(value: number): void {
    hueValue = value;
}

export function setContrastValue(value: number): void {
    contrastValue = value;
}

export function setBrightnessValue(value: number): void {
    brightnessValue = value;
}

export function setTintValue(value: number): void {
    tintValue = value;
}

export function setVibranceValue(value: number): void {
    vibranceValue = value;
}

// ============================================================================
// Simulation State
// ============================================================================

export let stateFrame: number = INITIAL_STATE_FRAME;
export let stateClimate: Decimal = new Decimal(INITIAL_STATE_CLIMATE);
export let stateMorphologyType: MorphologyType = INITIAL_STATE_MORPHOLOGY_TYPE;

export function setStateFrame(value: number): void {
    stateFrame = value;
}

export function setStateClimate(value: Decimal): void {
    stateClimate = value;
}

export function setStateMorphologyType(value: MorphologyType): void {
    stateMorphologyType = value;
}

// ============================================================================
// Climate Precision Control State
// ============================================================================

export let coarseValue: Decimal = new Decimal("1.0");
export let fineDelta1: Decimal = new Decimal("0");
export let fineDelta2: Decimal = new Decimal("0");

export function setCoarseValue(value: Decimal): void {
    coarseValue = value;
}

export function setFineDelta1(value: Decimal): void {
    fineDelta1 = value;
}

export function setFineDelta2(value: Decimal): void {
    fineDelta2 = value;
}

// ============================================================================
// Info Banner State
// ============================================================================

export let infoBannerDismissed: boolean = false;
export let infoBannerVisible: boolean = false;

export function setInfoBannerDismissed(value: boolean): void {
    infoBannerDismissed = value;
}

export function setInfoBannerVisible(value: boolean): void {
    infoBannerVisible = value;
}

// ============================================================================
// Total Control State
// ============================================================================

export let totalControlEnabled: boolean = false;

export function setTotalControlEnabled(value: boolean): void {
    totalControlEnabled = value;
}

// ============================================================================
// Field State Management
// ============================================================================

export let readFieldState: boolean = false;
export let fieldStateToRestore: number[] | undefined = undefined;

export function setReadFieldState(value: boolean): void {
    readFieldState = value;
}

export function setFieldStateToRestore(value: number[] | undefined): void {
    fieldStateToRestore = value;
}

// ============================================================================
// Computed Values
// ============================================================================

/**
 * Compute the final climate value from slider components using arbitrary precision.
 * Returns a clamped value in [CLIMATE_MIN, CLIMATE_MAX].
 */
export function computeClimateValue(): Decimal {
    let value = coarseValue.plus(fineDelta1).plus(fineDelta2);

    // Clamp to valid range
    if (value.lessThan(CLIMATE_MIN)) {
        value = CLIMATE_MIN;
    } else if (value.greaterThan(CLIMATE_MAX)) {
        value = CLIMATE_MAX;
    }

    return value;
}

