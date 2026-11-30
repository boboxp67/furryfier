# 🐾 Furryfier v2

Plugin Vencord (userplugin) qui transforme tes messages en langage fourré et ajoute un tas de petites folleries.

> ⚠️ Les userplugins nécessitent une installation **Vencord depuis les sources** (build local). L'installateur one-click s'en charge.

---

## Installation en 1 clic (Windows)

1. Double-clique sur `INSTALLER.bat` (à la racine, à côté de `userplugins\`).
2. Choisis **`1) Full install`**.
3. Le script vérifie Git / Node / pnpm (et propose d'installer pnpm si manquant), clone Vencord dans `Documents\Vencord`, copie le plugin, lance `pnpm build` puis `pnpm inject`.
4. **Ferme complètement Discord** (icône dans la barre des tâches) et relance-le.
5. Paramètres Vencord → **Plugins** → active **Furryfier** (désactivé par défaut).

Le menu propose aussi : rebuild rapide, mise à jour, désinstallation, dossier Vencord et mode dev (`build --dev --watch`).

### Installation manuelle

```powershell
cd $HOME\Documents
git clone https://github.com/Vendicated/Vencord.git
cd Vencord
pnpm install --frozen-lockfile
Copy-Item -Recurse "C:\VS CODE\userplugins\furryfier" "src\userplugins\furryfier"
pnpm build
pnpm inject
```

---

## Fonctionnalités

### Transformation des messages
| Feature | Détail |
|---|---|
| UwU-ify | `r/l → w`, `th → d`, `ove → uv`, `n+voyelle → ny`, suffixes `rawr :3`, `nya~`, `*boop*`… |
| Intensité | Curseur 0-100 % |
| Bégaiement renforcé | `h-h-helo` (option séparée) |
| Mode rawr aléatoire | 1 message sur N devient juste `rawr 🐾` |
| Échappatoire | Préfixe `!normal ` (configurable) pour envoyer un message intact |
| Garde-fous | Ignore code, liens, mentions et commandes |
| Compteur | Nombre de messages furryfiés, visible dans `/furry-status` |

### Commandes slash
| Commande | Effet |
|---|---|
| `/rawr` | Envoie un rawr bien fourré |
| `/furryname` | Génère un nom aléatoire : `Mochi la Renarde` |
| `/furrbomb` | Cascade de `🐾` et de `:3` |
| `/boop @user` | Prépare un `*boop*` pour la personne choisie |
| `/pawrain` | Fait tomber des pattes sur l'écran pendant ~4 s |
| `/furry-status` | État du plugin + compteur |

### Interface
- 🐾 **bouton dans la barre de chat** (insère le texte configurable, `rawr 🐾` par défaut)
- 🐾 **bouton Boop** dans le menu d'un message (prépare la mention)
- **Nom furry stable** sous chaque message (dérivé de l'ID, donc toujours le même)
- **Oreilles** sur les avatars (optionnel)
- **Curseur empreinte de patte** (optionnel)

### Comportements automatiques (tous désactivables)
- **Auto-réaction 🐾** aux messages contenant `rawr`, `uwu`, `owo`, `furry`, `nya`, `:3` (probabilité réglable)
- **Notification** « Furry détecté ! »
- **Son boop** (Web Audio, aucun fichier externe) quand on te mentionne

Tous ces réglages sont dans Paramètres Vencord → Plugins → Furryfier.

---

## Dépannage

| Problème | Solution |
|---|---|
| `Cannot find package "xxx"` | Relancer `pnpm install --frozen-lockfile` |
| `localeCompare` undefined | Un fichier vide traîne dans `src\userplugins` → le script le supprime tout seul |
| Plugin invisible | Build pas à jour ou Discord pas vraiment fermé → option `2`, puis quit/restart |
| Discord se répare après une maj | Relancer `pnpm inject` (option `2`) |
| pnpm non reconnu | Rouvrir le terminal après l'installation globale |

## Désinstallation

Option `4` de l'installateur, ou suppression de `src\userplugins\furryfier` puis `pnpm build`.

---

## Structure

```
furryfier/
├── index.tsx     # plugin : hooks, commandes, boutons, flux
├── settings.ts   # réglages + classes CSS synchronisées
├── utils.ts      # uwu-ify, noms furry, hash stable
├── styles.css    # style géré via ?managed
└── README.md
```

SPDX-License-Identifier: GPL-3.0-or-later
