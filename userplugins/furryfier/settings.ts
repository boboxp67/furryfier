/*
 * Vencord, a modification for Discord's desktop app
 * SPDX-License-Identifier: GPL-3.0-or-later
 */

import { definePluginSettings } from "@api/Settings";
import { OptionType } from "@utils/types";

/** Applique les classes utilises par styles.css (oreilles / curseur). */
export function syncStyleClasses() {
    if (typeof document === "undefined" || !document.body) return;
    document.body.classList.toggle("vc-furry-ears", settings.store.ears);
    document.body.classList.toggle("vc-furry-cursor", settings.store.pawCursor);
}

export const settings = definePluginSettings({
    enabled: {
        type: OptionType.BOOLEAN,
        description: "Transforme tes messages en langage fourre (uwu / rawr)",
        default: true,
    },
    intensity: {
        type: OptionType.SLIDER,
        description: "Intensite de la transformation (%)",
        markers: [0, 25, 50, 75, 100],
        default: 75,
        stickToMarkers: false,
    },
    stutterBoost: {
        type: OptionType.BOOLEAN,
        description: "Mode begaiment renforce (beaucoup plus de h-h-helo)",
        default: false,
    },
    suffix: {
        type: OptionType.BOOLEAN,
        description: "Ajoute un petit bruit de fourre a la fin",
        default: true,
    },
    randomRawr: {
        type: OptionType.BOOLEAN,
        description: "Mode rawr aleatoire : parfois, ton message devient juste rawr",
        default: false,
    },
    rawrChance: {
        type: OptionType.SLIDER,
        description: "Chance du mode rawr aleatoire (%)",
        markers: [5, 10, 25, 50],
        default: 10,
    },
    bypassWord: {
        type: OptionType.STRING,
        description: "Prefixe magique pour envoyer un message normal",
        default: "!normal",
    },
    pawDecoration: {
        type: OptionType.BOOLEAN,
        description: "Affiche un paw a cote de tes messages",
        default: true,
    },
    furryTags: {
        type: OptionType.BOOLEAN,
        description: "Affiche un nom fourry stable sous chaque message",
        default: false,
    },
    ears: {
        type: OptionType.BOOLEAN,
        description: "Oreilles sur les avatars",
        default: false,
        onChange: syncStyleClasses,
    },
    pawCursor: {
        type: OptionType.BOOLEAN,
        description: "Curseur en empreinte de patte",
        default: false,
        onChange: syncStyleClasses,
    },
    chatButton: {
        type: OptionType.BOOLEAN,
        description: "Bouton paw dans la barre de chat",
        default: true,
    },
    chatInsertText: {
        type: OptionType.STRING,
        description: "Texte insere par le bouton paw",
        default: "rawr 🐾",
    },
    boopButton: {
        type: OptionType.BOOLEAN,
        description: "Bouton Boop dans le menu d'un message",
        default: true,
    },
    autoReact: {
        type: OptionType.BOOLEAN,
        description: "React avec un paw aux messages contenant rawr / uwu / furry",
        default: false,
    },
    autoReactChance: {
        type: OptionType.SLIDER,
        description: "Chance de reaction automatique (%)",
        markers: [10, 35, 60, 100],
        default: 35,
    },
    detectorNotif: {
        type: OptionType.BOOLEAN,
        description: "Notification quand un furry est detecte (a couple avec la reaction auto)",
        default: false,
    },
    mentionSound: {
        type: OptionType.BOOLEAN,
        description: "Petit son boop quand on te mentionne",
        default: false,
    },
}).withPrivateSettings<{
    /** Compteur persistant de messages furryfies. */
    rawrCount: number;
}>();
