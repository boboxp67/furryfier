/*
 * Vencord, a modification for Discord's desktop app
 * Copyright (c) 2026 Vendicated and contributors
 * SPDX-License-Identifier: GPL-3.0-or-later
 */

import { ApplicationCommandOptionType, findOption } from "@api/Commands";
import { ChatBarButton, type ChatBarButtonFactory } from "@api/ChatButtons";
import { showNotification } from "@api/Notifications";
import { insertTextIntoChatInputBox } from "@utils/discord";
import { Logger } from "@utils/Logger";
import definePlugin, { type IconComponent } from "@utils/types";
import { React } from "@webpack/common";
import { findByPropsLazy } from "@webpack";

import { settings, syncStyleClasses } from "./settings";
import style from "./styles.css?managed";
import { pick, randomFurryName, shouldSkip, stableFurryName, uwuify } from "./utils";

const logger = new Logger("Furryfier", "#ff8c42");

const ReactionActions = findByPropsLazy("addReaction", "removeReaction") as {
    addReaction(channelId: string, messageId: string, emoji: { id: string | null; name: string; animated: boolean }): Promise<void>;
};

const PAW_EMOJI = { id: null, name: "🐾", animated: false };
const FURRY_REGEX = /rawr|uwu|owo|furry|nya|:3/i;

const rainTimers = new Set<ReturnType<typeof setTimeout>>();

function schedule(fn: () => void, ms: number) {
    const timer = setTimeout(() => {
        rainTimers.delete(timer);
        fn();
    }, ms);
    rainTimers.add(timer);
}

function bumpCounter() {
    settings.store.rawrCount = (settings.store.rawrCount ?? 0) + 1;
}

function pawRain() {
    const layer = document.createElement("div");
    layer.className = "vc-furry-rain";

    for (let i = 0; i < 28; i++) {
        const paw = document.createElement("span");
        paw.className = "vc-furry-rain-paw";
        paw.textContent = "🐾";
        paw.style.left = `${Math.random() * 100}%`;
        paw.style.fontSize = `${18 + Math.floor(Math.random() * 22)}px`;
        paw.style.animationDelay = `${Math.random() * 0.9}s`;
        paw.style.animationDuration = `${1.6 + Math.random() * 1.6}s`;
        layer.append(paw);
    }

    document.body.append(layer);
    schedule(() => layer.remove(), 4200);
}

function playBoop() {
    try {
        const Ctor = (window as any).AudioContext ?? (window as any).webkitAudioContext;
        if (!Ctor) return;

        const ctx = new Ctor();
        const osc = ctx.createOscillator();
        const gain = ctx.createGain();

        osc.type = "sine";
        osc.frequency.setValueAtTime(720, ctx.currentTime);
        osc.frequency.exponentialRampToValueAtTime(320, ctx.currentTime + 0.13);
        gain.gain.setValueAtTime(0.05, ctx.currentTime);
        gain.gain.exponentialRampToValueAtTime(0.001, ctx.currentTime + 0.16);

        osc.connect(gain);
        gain.connect(ctx.destination);
        osc.start();
        osc.stop(ctx.currentTime + 0.17);
        osc.onended = () => void ctx.close();
    } catch {
        // Le son est purement decoratif.
    }
}

const PawIcon: IconComponent = ({ height = 20, width = 20, className }) => (
    <svg width={width} height={height} viewBox="0 0 32 32" className={className} fill="currentColor" aria-hidden="true">
        <ellipse cx="9" cy="10" rx="3.5" ry="5" />
        <ellipse cx="17" cy="7" rx="3.5" ry="5.5" />
        <ellipse cx="25" cy="10" rx="3.5" ry="5" />
        <ellipse cx="27" cy="18" rx="3" ry="4.5" />
        <ellipse cx="5" cy="18" rx="3" ry="4.5" />
        <path d="M16 16c-5 0-9 4-9 8 0 3 4 5 9 5s9-2 9-5c0-4-4-8-9-8z" />
    </svg>
);

const FurryChatButton: ChatBarButtonFactory = ({ isMainChat }) => {
    if (!settings.store.chatButton || !isMainChat) return null;

    return (
        <ChatBarButton
            tooltip="Insérer un rawr 🐾"
            onClick={() => insertTextIntoChatInputBox(settings.store.chatInsertText ?? "rawr 🐾")}
        >
            <PawIcon />
        </ChatBarButton>
    );
};

export default definePlugin({
    name: "Furryfier",
    description: "Transforme tes messages en langage fourre uwu/rawr, avec commandes, boutons et accessoires 🐾",
    authors: [{ name: "Toi 🐾", id: 0n }],
    tags: ["Fun", "Chat", "Emotes"],
    searchTerms: ["uwu", "rawr", "furry", "paw", "owo", "nya", "boop", "oreilles"],
    settings,
    managedStyle: style,
    enabledByDefault: false,

    commands: [
        {
            name: "rawr",
            description: "Envoie un rawr bien fourre",
            execute: () => ({ content: "rawr 🐾 *agite la queue et fait des câlins*" }),
        },
        {
            name: "furryname",
            description: "Genere un nom fourry aleatoire",
            execute: () => ({ content: `🐾 Ton nouveau nom : **${randomFurryName()}**` }),
        },
        {
            name: "furrbomb",
            description: "Lache une cascade de pattes",
            execute: () => ({ content: Array.from({ length: 14 }, () => pick(["🐾", "🐾", "🐾", "🐾", "rawr", ":3"])).join(" ") }),
        },
        {
            name: "boop",
            description: "Fait un boop a quelqu'un",
            options: [{
                name: "user",
                description: "La personne a booper",
                type: ApplicationCommandOptionType.USER,
                required: true,
            }],
            execute: opts => {
                const userId = findOption(opts, "user") as string | undefined;
                return { content: userId ? `<@${userId}> *a recu un boop* 🐾` : "*boop* 🐾" };
            },
        },
        {
            name: "pawrain",
            description: "Fait tomber des pattes sur l'ecran",
            execute: () => {
                pawRain();
                return { content: "🌧️ 🐾 pluie de pattes !" };
            },
        },
        {
            name: "furry-status",
            description: "Affiche l'etat de Furryfier et le compteur",
            execute: () => ({
                content: `🐾 **Furryfier** : ${settings.store.enabled ? "active" : "desactive"} · intensite ${settings.store.intensity}% · ${settings.store.rawrCount ?? 0} messages furryfies`,
            }),
        },
    ],

    chatBarButton: {
        icon: PawIcon,
        render: FurryChatButton,
    },

    messagePopoverButton: {
        icon: PawIcon,
        render(message) {
            if (!settings.store.boopButton) return null;
            if (!message.author?.id || message.author.id === (() => {
                try { return UserStore.getCurrentUser()?.id; } catch { return undefined; }
            })()) return null;

            return {
                label: "Boop 🐾",
                icon: PawIcon,
                onClick: () => insertTextIntoChatInputBox(`<@${message.author.id}> *boop* 🐾`),
            };
        },
    },

    onBeforeMessageSend(_channelId, message) {
        if (!settings.store.enabled || !message.content) return;

        const bypass = settings.store.bypassWord?.trim();
        if (bypass && message.content.startsWith(bypass)) {
            message.content = message.content.slice(bypass.length).trimStart();
            return;
        }

        if (shouldSkip(message.content)) return;

        bumpCounter();

        if (settings.store.randomRawr && Math.random() < settings.store.rawrChance / 100) {
            message.content = "rawr 🐾";
            return;
        }

        message.content = uwuify(message.content, {
            intensity: settings.store.intensity,
            suffix: settings.store.suffix,
            stutterBoost: settings.store.stutterBoost,
        });
    },

    renderMessageDecoration(props) {
        if (!settings.store.pawDecoration) return null;

        try {
            const authorId = (props.message as any)?.author?.id;
            if (!authorId || authorId !== UserStore.getCurrentUser()?.id) return null;

            return <span className="vc-furry-paw-mark" title="Envoye avec Furryfier">🐾</span>;
        } catch {
            return null;
        }
    },

    renderMessageAccessory(props) {
        if (!settings.store.furryTags) return null;

        try {
            const authorId = (props.message as any)?.author?.id ?? "inconnu";
            return (
                <div className="vc-furry-tag" title="Nom fourry stable genere par Furryfier">
                    🐾 {stableFurryName(authorId)}
                </div>
            );
        } catch {
            return null;
        }
    },

    flux: {
        MESSAGE_CREATE(event: any) {
            const msg = event?.message;
            if (!msg?.content || !msg.id || !msg.channel_id) return;

            let meId: string | undefined;
            try { meId = UserStore.getCurrentUser()?.id; } catch { return; }
            const isMine = msg.author?.id === meId;

            if (!isMine && settings.store.mentionSound) {
                const mentions = msg.mentions as Array<{ id: string }> | undefined;
                if (mentions?.some(m => m.id === meId)) playBoop();
            }

            if (isMine || msg.author?.bot) return;
            if (!settings.store.autoReact || !FURRY_REGEX.test(msg.content)) return;
            if (Math.random() > settings.store.autoReactChance / 100) return;

            try {
                ReactionActions.addReaction(msg.channel_id, msg.id, PAW_EMOJI);
            } catch {
                // Reaction indisponible dans ce salon.
            }

            if (settings.store.detectorNotif) {
                showNotification({
                    title: "🐾 Furry detecte !",
                    body: `${msg.author?.username ?? "Quelqu'un"} : ${String(msg.content).slice(0, 90)}`,
                    color: "#ff8c42",
                    noPersist: true,
                });
            }
        },
    },

    start() {
        syncStyleClasses();
        logger.info("🐾 rawr ! Furryfier est reveille.");
    },

    stop() {
        try {
            document.body.classList.remove("vc-furry-ears", "vc-furry-cursor");
            for (const timer of rainTimers) clearTimeout(timer);
            rainTimers.clear();
            document.querySelectorAll(".vc-furry-rain").forEach(el => el.remove());
        } catch {
            // Rien a nettoyer si le DOM n'est pas pret.
        }
        logger.info("🐾 Furryfier va faire dodo...");
    },
});
