/*
<option value="1" selected>Square</option>
<option value="2">Diamond</option>
<option value="3">Diagonal</option>
<option value="4">Circle</option>
 */

import Decimal from "decimal.js";
import { MorphologyType } from './morphology-type.js';

export type WorldConfig = {
    name: string,
    climate: Decimal,
    morphology: MorphologyType,
    contrast?: number,
    hue?: number,
    brightness?: number,
    tint?: number,
    vibrance?: number,
    fps?: number,
}
export const presets: WorldConfig[] = [
    {
        name: "Original world",
        climate: new Decimal(1.0),
        morphology: MorphologyType.Square,
    },
    {
        name: "🧊 Jelly ice settlers",
        climate: new Decimal(1.0049),
        morphology: MorphologyType.Square,
        contrast: 2,
        brightness: 210,
        vibrance:0.322,
    },
    {
        name: "👻 Ghosts",
        climate: new Decimal(0.993318704),
        morphology: MorphologyType.Diagonal,
        hue: 0.05,
        brightness:255,
        vibrance:0.4

    },
    {
        name: "Borderland",
        climate: new Decimal(1.016318704),
        morphology: MorphologyType.Diamond,
        contrast: 1.47,
        brightness : 208,

    },
    {
        name: "🌋 Lava life",
        climate: new Decimal(1.023098704),
        morphology: MorphologyType.Circle,
        fps:36,
        hue:0.292,
        brightness: 210,
        vibrance:0.878,
        tint:0x99ff00ff,
        // tint: 99ff00ff -> 9bfe06ff
    },
    {
        name: "Boiling stone",
        climate: new Decimal(1.023098704),
        morphology: MorphologyType.Diamond,
    },
    {
        name: "Conquest",
        climate: new Decimal(1.023100864),
        morphology: MorphologyType.Circle,
    },


    {
        name: "Quick equilibrium",
        climate: new Decimal(1.006218704),
        morphology: MorphologyType.Square,
        contrast: 1.8,
        brightness: 125,
        vibrance: 0.9
    },

    {
        name: "Underworld",
        climate: new Decimal(1.023100869),
        morphology: MorphologyType.Circle,
    },
    {
        name: "🥨 Pretzel world",
        climate: new Decimal(1.009932806),
        morphology: MorphologyType.Circle,
        hue:.501,
        contrast: 1,
        brightness: 346,
        vibrance:-0.2,
        fps: 42,
    },

    {
        name: "💧 Droplet drinkers",
        climate: new Decimal(1.01200009811),
        morphology: MorphologyType.Circle,
        brightness:375,
        vibrance:0.58,
        hue:0.919,
    },



    {
        name: "Laser-storm slugs",
        climate: new Decimal(0.999862764),
        morphology: MorphologyType.Diagonal,
    },


    {
        name: "🟣 Purple smoke",
        climate: new Decimal(1.01200009811),
        morphology: MorphologyType.Square,
        hue:0.08,
        contrast:0.92,
        brightness:175,
        vibrance:0.753,
    },

    {
        name: "LCD Kingdom",
        climate: new Decimal(0.999983152),
        morphology: MorphologyType.Diagonal,
        hue:0.945,
        brightness:120,
        vibrance:0.65
    },

    {
        name: "☁️ Meta-clouds",
        climate: new Decimal(1.00009091),
        morphology: MorphologyType.Square,
        hue: 0.046,
        contrast:1.348,
        brightness:400,
        vibrance:1.0,
    },
    {
        name: "⚡ Electric beach",
        climate: new Decimal(1.00185000013),
        morphology: MorphologyType.Square,
        contrast: 1.2,
    },


    {
        name: "❄️ Slow crystal",
        climate: new Decimal(1.0109),
        morphology: MorphologyType.Square,
        contrast:2,
    },

    {
        name: "Rainy season",
        climate: new Decimal(1.007870351),
        morphology: MorphologyType.Square,
        contrast:2,
    },


    {
        name: " 💀 Explosive infection",
        climate: new Decimal(1.05399999),
        morphology: MorphologyType.Square,
        contrast: 1.75,
        // hue:0.897,
        hue:0.535,
    },

    {
        name: " 💀 Macro-invasion",
        climate: new Decimal(1.05999),
        morphology: MorphologyType.Square,
    },

    {
        name: " 💀 Pandemic 1",
        climate: new Decimal(1.06085),
        morphology: MorphologyType.Square,
    },

    {
        name: " 💀 Pandemic 2",
        climate: new Decimal(1.092000885),
        morphology: MorphologyType.Diamond,
    },

    {
        name: " 💀 Acid boiler",
        climate: new Decimal(1.06085),
        morphology: MorphologyType.Diamond,
        hue: 0.134,
        brightness:170,
        vibrance:0.0,
        tint: 0x1E_ff_00_ff,
        fps:24

    },




];



