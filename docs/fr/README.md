<p align="center"><img src="https://raw.githubusercontent.com/DumiFlex/dsh-hwmon/main/icon.svg" width="72" alt=""></p>
<h1 align="center">dsh-hwmon</h1>
<p align="center">La charge du GPU, du CPU et de la mémoire en direct dans <a href="https://github.com/deepseek-ai/deepseek-harness">DeepSeek Harness</a>,<br>pour les GPU NVIDIA, AMD et Intel.</p>
<p align="center"><a href="https://github.com/DumiFlex/dsh-hwmon/blob/main/README.md">English</a> · <a href="https://github.com/DumiFlex/dsh-hwmon/blob/main/docs/zh/README.md">中文</a> · <a href="https://github.com/DumiFlex/dsh-hwmon/blob/main/docs/ja/README.md">日本語</a> · <a href="https://github.com/DumiFlex/dsh-hwmon/blob/main/docs/es/README.md">Español</a> · <b>Français</b> · <a href="https://github.com/DumiFlex/dsh-hwmon/blob/main/docs/de/README.md">Deutsch</a> · <a href="https://github.com/DumiFlex/dsh-hwmon/blob/main/docs/ru/README.md">Русский</a> · <a href="https://github.com/DumiFlex/dsh-hwmon/blob/main/docs/pt/README.md">Português</a></p>
<p align="center">
  <a href="https://www.npmjs.com/package/dsh-hwmon"><img src="https://img.shields.io/npm/v/dsh-hwmon?color=0aac23" alt="version npm"></a>
  <a href="https://github.com/DumiFlex/dsh-hwmon/actions/workflows/ci.yml"><img src="https://github.com/DumiFlex/dsh-hwmon/actions/workflows/ci.yml/badge.svg?branch=dev" alt="état de la CI"></a>
  <a href="https://github.com/DumiFlex/dsh-hwmon/blob/main/LICENSE"><img src="https://img.shields.io/github/license/DumiFlex/dsh-hwmon?color=0aac23" alt="licence MIT"></a>
</p>

<picture>
  <source media="(prefers-color-scheme: light)" srcset="https://raw.githubusercontent.com/DumiFlex/dsh-hwmon/main/.github/assets/hardware-tab-light.png">
  <img src="https://raw.githubusercontent.com/DumiFlex/dsh-hwmon/main/.github/assets/hardware-tab.png" alt="La vue complète dans la barre latérale droite, avec un GPU NVIDIA, un AMD et un Intel, le CPU et la mémoire">
</picture>
<p align="center"><sub>Les captures montrent des mesures simulées dans la véritable interface de dsh (en anglais).</sub></p>

## Installation

```bash
npx @deepseek-ai/dsh plugin --profile web add dsh-hwmon
```

Rechargez l’onglet du navigateur. Il n’y a rien à configurer.

Pour le retirer, lancez la même commande avec `remove` au lieu de `add`.

## Ce que vous obtenez

**Dans l’en-tête de la session :** CPU, GPU et VRAM en un coup d’œil.

<img src="https://raw.githubusercontent.com/DumiFlex/dsh-hwmon/main/.github/assets/header.png" width="353" alt="CPU 47%, GPU 67%, VRAM 97%">

**À un clic :** les détails s’ouvrent juste en dessous. **Vue complète** les ouvre dans la barre latérale droite, à côté de la discussion. Vous pouvez aussi l’y ouvrir depuis le menu +.

<img src="https://raw.githubusercontent.com/DumiFlex/dsh-hwmon/main/.github/assets/popover.png" alt="Les détails s’ouvrent sous l’en-tête et la discussion reste visible">

- Tous les GPU de la machine, même de marques différentes, chacun avec un graphique de charge sur deux minutes, la mémoire, la température, la puissance, le ventilateur et la fréquence
- La charge du CPU, totale et par cœur, et la mémoire utilisée
- Surnoms : cliquez sur le nom d’un GPU pour le changer
- Suit les thèmes clair et sombre de dsh ainsi que ses huit langues
- `n/d` avec la raison quand une valeur ne peut pas être lue, jamais un zéro inventé
- Aucune dépendance à l’exécution, aucun droit d’administrateur

## À votre goût

**Paramètres → Matériel** change son apparence, avec un aperçu en direct.

<img src="https://raw.githubusercontent.com/DumiFlex/dsh-hwmon/main/.github/assets/settings.png" alt="La page Matériel des paramètres, avec l’aperçu, l’emplacement, les couleurs et le style de l’indicateur">

- **Emplacement :** l’en-tête, le panneau de session de dsh, les deux ou nulle part
- **Clic :** ouvre la fenêtre contextuelle ou directement la barre latérale
- **Couleurs :** trois préréglages, la couleur d’accent de votre thème ou deux couleurs à vous, avec un avertissement si l’une se voit mal
- **Indicateur :** barres, nombres seuls ou mini-graphiques, et ce qu’il montre parmi CPU, GPU, VRAM, RAM, température et puissance, pour quels GPU
- **Cartes :** compactes, avec ou sans graphiques, détails et cœurs du CPU

Dans le panneau de session, chaque élément a sa propre ligne :

<img src="https://raw.githubusercontent.com/DumiFlex/dsh-hwmon/main/.github/assets/panel.png" width="300" alt="Barres du CPU, du GPU et de la VRAM dans le panneau de session">

Les réglages sont conservés dans votre navigateur. Un dsh plus ancien, sans panneau de session ou sans barre latérale droite, laisse de côté ce qui en a besoin et affiche la vue complète dans un onglet.

Il fonctionne avec [dsh-claude-style](https://www.npmjs.com/package/dsh-claude-style). Ce plugin masque le côté droit de l’en-tête tant que le pointeur n’est pas sur la discussion. Pour garder l’indicateur sous les yeux, déplacez-le dans le panneau de session.

Avec [Pixel Mascots](https://www.npmjs.com/package/dsh-pixel-mascots) (après la 1.2.1), vos mascottes transpirent quand un GPU ou le CPU chauffe, et préviennent quand la mémoire est presque pleine. Elles suivent les mesures tant que l’indicateur ou la vue complète est sur la page. Elles reçoivent aussi une casquette à hélice, un ventilateur et une barrette de RAM à grignoter. Pour vous en passer, désactivez-le dans les réglages des mascottes, dans l’onglet Mascottes.

## Ce qui peut être lu, et où

| | Charge | Mémoire | Température | Puissance | Ventilateur | Fréquence |
|---|---|---|---|---|---|---|
| **NVIDIA**, Linux et Windows | oui | oui | oui | watts | % | oui |
| **AMD**, Linux | oui | oui | oui | watts | oui | oui |
| **AMD**, Windows | oui | oui | oui¹ | % de la limite¹ | rpm¹ | non |
| **Intel**, Linux | vos programmes² | vos programmes² | oui¹ | watts¹ | rpm¹ | oui |
| **Intel**, Windows | oui | oui | oui¹ | % de la limite¹ | rpm¹ | non |
| **Apple et autres GPU de Mac** | oui | oui | non | non | non | non |

¹ Si le pilote l’indique. Les GPU intégrés ne le font souvent pas.<br>
² Linux ne montre l’utilisation du GPU par un programme qu’à l’utilisateur qui le lance. Cela couvre donc les programmes du même utilisateur que dsh, ou tous si dsh tourne en root.

La température du CPU n’est disponible que sous Linux.

> [!NOTE]
> Testé sur du vrai matériel avec un GPU NVIDIA sous Windows 11, y compris le lecteur Windows indépendant de la marque, avec dsh 0.3.0-rc.4. L’interface est aussi testée dans dsh 0.2.0-rc.1. Les lecteurs AMD, Intel, Linux et macOS sont testés sur des données d’exemple. Si vous avez une telle machine, un [retour](https://github.com/DumiFlex/dsh-hwmon/issues) sur ce qui marche ou non est le bienvenu.

<details>
<summary><b>D’où viennent les chiffres</b></summary>

| Source | Utilisée pour |
|---|---|
| `nvidia-smi`, installé avec le pilote | NVIDIA sous Linux et Windows |
| `/sys/class/drm` et ses capteurs `hwmon` | AMD et Intel sous Linux |
| `/proc/<pid>/fdinfo` | charge et mémoire Intel sous Linux |
| Compteurs de performances de Windows et `D3DKMT`, comme dans le Gestionnaire des tâches | tout GPU sous Windows que `nvidia-smi` ne couvre pas |
| `ioreg` | macOS |

`nvidia-smi` et le lecteur Windows (un processus PowerShell) ne tournent que lorsqu’une page de dsh est ouverte, et s’arrêtent environ dix secondes après la fermeture de la dernière.
</details>

## Derrière un nom de domaine

Vous n’en avez besoin que si vous ouvrez dsh par un nom de domaine, par exemple derrière un proxy inverse. Dans le fichier `cordis.patch.yml` du profil :

```yaml
- id: dsh-hwmon
  config:
    allowedHosts: [dsh.example.com]
```

La route de données est en lecture seule et ne répond qu’à `localhost`, aux adresses IP et aux noms indiqués ici, ce qui empêche les autres sites de la lire.

## Développement

Nécessite Node 22.18 ou plus récent.

```bash
git clone https://github.com/DumiFlex/dsh-hwmon.git
cd dsh-hwmon
npm install
npm run dev      # aperçu sur http://localhost:5177, se recharge à l’enregistrement
npm run check    # compilation, vérification des types et tests
```

L’aperçu n’a pas besoin de dsh. Son menu passe d’une machine simulée à l’autre, aux états d’erreur et à `this-pc`, votre vrai matériel.

Pour essayer une version dans dsh même, lancez `npm pack` et ajoutez le fichier obtenu : `npx @deepseek-ai/dsh plugin --profile web add ./dsh-hwmon-<version>.tgz`.

[CONTRIBUTING.md](https://github.com/DumiFlex/dsh-hwmon/blob/main/CONTRIBUTING.md) explique comment proposer un changement, [docs/RELEASING.md](https://github.com/DumiFlex/dsh-hwmon/blob/main/docs/RELEASING.md) comment une version est publiée (tous deux en anglais).

## Remerciements

Inspiré de [dsh-vitals](https://github.com/JoblessJoe/dsh-vitals) de Johannes Tebbert. dsh-hwmon est une réalisation distincte.

[MIT](https://github.com/DumiFlex/dsh-hwmon/blob/main/LICENSE)
