# Contenus de Bonne Nouvelle

Ce dépôt contient les contenus **en ligne** de l'app Bonne Nouvelle : citations, faits, défis…
L'app les télécharge (au plus toutes les 12 h) et les ajoute à sa banque intégrée.
**Modifier ce fichier suffit : pas besoin de republier l'app.**

Adresse lue par l'app : `https://bonne-nouvelle.caffeinsoft.com/contenus.json`

## Ajouter un contenu

Dans [`contenus.json`](contenus.json), ajoute un élément à la liste `items` :

```json
{
  "id": "r-042",
  "category": "motivation",
  "type": "quote",
  "text": {
    "fr": "Texte en français",
    "en": "English text",
    "es": "Texto en español",
    "de": "Deutscher Text",
    "it": "Testo in italiano",
    "pt": "Texto em português"
  }
}
```

| Champ | Règle |
|---|---|
| `id` | Unique, commence par `r-`. Ne réutilise jamais l'id d'un contenu supprimé. |
| `category` | `motivation`, `humour`, `bien-etre`, `developpement`, `curiosite`, `defi`, `planete` ou `monde` |
| `type` | `quote` (citation), `fact` (le saviez-vous ?), `challenge` (défi) ou `actu` |
| `text` | Les 4 langues `fr`, `en`, `es`, `de` sont obligatoires ; `it` (italien, tutoiement) et `pt` (portugais du Brésil, « você ») sont facultatives (app 2.0.7 : sans elles, l'app traduit depuis l'anglais sur le téléphone, moins bien). Tous les contenus actuels les ont : en ajouter un nouveau, c'est fournir les 6 langues. |
| `from` / `until` | Facultatifs, format `AAAA-MM-JJ`, bornes incluses : le contenu n'est proposé que pendant cette période (Noël, fête des mères…). |

Un élément invalide est ignoré par l'app (les autres restent utilisés) ; un fichier illisible est ignoré en entier et l'app garde la version précédente.

## Jours de fête (champ facultatif `events`, app 2.0.5)

Pour ajouter une fête un jour donné, ou corriger une date (fêtes lunaires comme Diwali), sans nouvelle version de l'app. Le décor ne s'affiche que ce jour-là :

```json
"events": [
  { "id": "fete-quartier", "date": "2027-06-12", "decor": "confetti", "regions": ["FR"], "colors": ["#FF8C42", "#FFD166"],
    "title": { "fr": "Fête du quartier", "en": "Neighbourhood party", "es": "Fiesta del barrio", "de": "Nachbarschaftsfest" } },
  { "id": "diwali", "off": true }
]
```

- `decor` : `fireworks`, `snow`, `sparkle`, `hearts`, `confetti`, `lanterns`, `notes`, `leaves`, `petals`, `clovers`, `dove`, `halloween`, `calm`.
- `regions` (codes pays en majuscules) et `colors` (6 au plus, `#RRGGBB`) sont facultatifs ; titre de 60 caractères au plus dans les 4 langues obligatoires (`it` et `pt` facultatifs).
- `{ "id": "…", "off": true }` retire une fête intégrée à l'app (liste dans `valider.mjs`).

## Pages qui rouvrent l'app

- [`merci.html`](merci.html) (v2.0.4) : remerciement pour une graine offerte, ouvre `bonnenouvelle://merci?c=CODE`.
- [`graine.html`](graine.html) (v2.0.5) : échange de graines de la Florapédie, ouvre `bonnenouvelle://graine?c=CODE`.

Copies de travail dans le dépôt de l'app (`web/`) : modifier les deux ensemble.

## Vérifier avant de publier

```bash
node valider.mjs
```

La même vérification tourne automatiquement sur GitHub à chaque modification (onglet **Actions**), et **le site n'est publié que si elle réussit** : une croix rouge signale une erreur à corriger, et en attendant les téléphones gardent la version précédente.

## Bon à savoir

- Le site est publié par le workflow `.github/workflows/publier.yml` (source Pages : « GitHub Actions ») : tout le dépôt sauf `.github`, `valider.mjs` et ce README.
- Après publication, compte quelques minutes pour GitHub Pages, puis jusqu'à 12 h pour que les téléphones voient le changement.
- Retirer un contenu ne casse rien : ceux déjà affichés ou gardés en favoris restent lisibles.
- Les faits doivent être vérifiés : l'app les présente comme vrais.

## Politique de confidentialité

Les pages [`confidentialite.html`](confidentialite.html) (FR) et [`privacy.html`](privacy.html) (EN) sont la politique de confidentialité de l'app, ouverte depuis ses Réglages et indiquée dans la Play Console :
`https://bonne-nouvelle.caffeinsoft.com/confidentialite.html`
