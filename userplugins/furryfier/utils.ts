/*
 * Vencord, a modification for Discord's desktop app
 * SPDX-License-Identifier: GPL-3.0-or-later
 */

export const SUFFIXES = ["🐾", " rawr :3", " uwu~", " *boop*", " nya~", " ♡", " *agite la queue*"] as const;
export const PREFIXES = ["rawr ", "h-hi ", "", "", ""] as const;

const FIRST_NAMES = ["Mochi", "Pixel", "Fluffy", "Noodle", "Biscuit", "Pudding", "Mango", "Cocoa", "Pebble", "Waffle", "Sushi", "Marshmallow"] as const;
const TITLES = ["la", "le", "des", "du", "aux", "de"] as const;
const SPECIES = ["Renarde", "Loup", "Chat", "Lapin", "Ecureuil", "Dragon", "Chien", "Panda", "Furet", "Ours", "Licorne", "Axolotl"] as const;

export function pick<T>(arr: readonly T[]): T {
    return arr[Math.floor(Math.random() * arr.length)];
}

/** Ignore le code, les liens, les mentions et les commandes. */
export function shouldSkip(content: string): boolean {
    return /```|`|https?:\/\/|<[@#&!]|^[!/]/.test(content);
}

export interface UwuOptions {
    intensity: number;
    suffix: boolean;
    stutterBoost: boolean;
}

export function uwuify(input: string, opts: UwuOptions): string {
    const chance = Math.max(0, Math.min(100, opts.intensity)) / 100;
    const roll = () => Math.random() < chance;

    let out = input;

    // r / l -> w
    out = out.replace(/[rRlL]/g, c => roll() ? "w" : c);
    // th -> d
    out = out.replace(/th/gi, c => roll() ? (c.startsWith("T") ? "D" : "d") : c);
    // ove -> uv
    out = out.replace(/ove/gi, () => roll() ? "uv" : "ove");
    // n + voyelle -> ny
    out = out.replace(/\b([nN])([aeiouAEIOU])/g, (_, n: string, v: string) => roll() ? `${n}y${v}` : `${n}${v}`);
    // begaiment
    const stutterChance = opts.stutterBoost ? 0.22 : 0.06;
    out = out.replace(/\b(\w)(\w+)/g, (_, first: string, rest: string) =>
        (roll() && Math.random() < stutterChance) ? `${first}-${first}${rest}` : `${first}${rest}`
    );

    if (opts.suffix && roll()) out += pick(SUFFIXES);
    if (roll() && Math.random() < 0.2) out = pick(PREFIXES) + out;

    return out;
}

/** Hash FNV-1a, donne un nom stable pour un meme identifiant. */
function hashString(value: string): number {
    let hash = 2166136261;
    for (let i = 0; i < value.length; i++) {
        hash ^= value.charCodeAt(i);
        hash = Math.imul(hash, 16777619);
    }
    return hash >>> 0;
}

export function randomFurryName(): string {
    return `${pick(FIRST_NAMES)} ${pick(TITLES)} ${pick(SPECIES)}`;
}

export function stableFurryName(id: string): string {
    const hash = hashString(id || "inconnu");
    return `${FIRST_NAMES[hash % FIRST_NAMES.length]} ${TITLES[(hash >>> 5) % TITLES.length]} ${SPECIES[(hash >>> 11) % SPECIES.length]}`;
}
