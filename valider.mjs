// Vérifie contenus.json avec les mêmes règles que l'app (src/content/remote.ts).
// Usage : node valider.mjs — sort en erreur au moindre problème, pour qu'un
// fichier cassé ne soit jamais publié.
import { readFileSync } from 'node:fs';

const CATEGORIES = ['motivation', 'humour', 'bien-etre', 'developpement', 'curiosite', 'defi', 'planete', 'monde', 'sagesse'];
const TYPES = ['quote', 'fact', 'challenge', 'actu'];
const LANGS = ['fr', 'en', 'es', 'de'];
// Facultatives (app 2.0.7) : sans elles, l'app traduit depuis l'anglais sur le téléphone.
// Présentes mais vides ou trop longues, l'app les ignore : ici, on les refuse.
const OPTIONAL_LANGS = ['it', 'pt'];
const DAY = /^\d{4}-\d{2}-\d{2}$/;
// Au-delà, l'app ignore le contenu (texte) ou la fin du fichier (nombre).
const MAX_TEXT_LENGTH = 280;
const MAX_ITEMS = 1000;

// Champ facultatif « events » : jours de fête ajoutés ou corrigés en ligne,
// mêmes règles que validateRemoteEvents (src/events/calendar.ts, v2.0.5).
// L'app ignore un événement invalide sans rien dire : ici, on le refuse.
const DECORS = ['fireworks', 'snow', 'sparkle', 'hearts', 'confetti', 'lanterns', 'notes', 'leaves', 'petals', 'clovers', 'dove', 'halloween', 'calm'];
// Fêtes intégrées à l'app, qu'on peut retirer avec { "id": "…", "off": true } (à tenir à jour avec calendar.ts).
const BUILTIN_EVENTS = [
  'newYear', 'epiphany', 'lunarNewYear', 'chandeleur', 'valentine', 'carnival', 'leapDay', 'stPatrick', 'happiness', 'aprilFool',
  'easter', 'earthDay', 'mayDay', 'bees', 'mothersDay', 'argentinaDay', 'musicDay', 'fathersDay', 'luxembourgDay', 'quebecDay',
  'canadaDay', 'independenceDay', 'bastilleDay', 'belgianDay', 'friendship', 'swissDay', 'catDay', 'perseids', 'mexicoDay', 'peace',
  'coffee', 'germanUnity', 'spainDay', 'thanksgiving', 'austriaDay', 'diwali', 'halloween', 'muertos', 'kindness', 'stNicholas',
  'lyonLights', 'christmas', 'newYearsEve', 'anniversary',
];
const EVENT_ID = /^[a-zA-Z0-9-]{1,40}$/;
const COLOR = /^#[0-9a-fA-F]{6}$/;
const REGION = /^[A-Z]{2}$/;
const MAX_EVENTS = 200;
const MAX_TITLE = 60;

const errors = [];
let data;
try {
  data = JSON.parse(readFileSync(new URL('./contenus.json', import.meta.url), 'utf8'));
} catch (e) {
  console.error(`❌ contenus.json n'est pas un JSON valide : ${e.message}`);
  process.exit(1);
}

if (data.version !== 1) errors.push('« version » doit valoir 1');
if (!Array.isArray(data.items)) errors.push('« items » doit être une liste');
else if (data.items.length > MAX_ITEMS) errors.push(`${data.items.length} contenus : ${MAX_ITEMS} au maximum`);

const seen = new Set();
(data.items ?? []).forEach((it, i) => {
  const where = `élément ${i + 1}${it?.id ? ` (${it.id})` : ''}`;
  if (typeof it?.id !== 'string' || !it.id.startsWith('r-')) errors.push(`${where} : l'id doit commencer par « r- »`);
  else if (seen.has(it.id)) errors.push(`${where} : id en double`);
  else seen.add(it.id);
  if (!CATEGORIES.includes(it?.category)) errors.push(`${where} : catégorie inconnue « ${it?.category} » (attendu : ${CATEGORIES.join(', ')})`);
  if (!TYPES.includes(it?.type)) errors.push(`${where} : type inconnu « ${it?.type} » (attendu : ${TYPES.join(', ')})`);
  for (const l of LANGS) {
    if (typeof it?.text?.[l] !== 'string' || !it.text[l].trim()) errors.push(`${where} : texte « ${l} » manquant`);
    else if (it.text[l].trim().length > MAX_TEXT_LENGTH)
      errors.push(`${where} : texte « ${l} » trop long (${it.text[l].trim().length} caractères, ${MAX_TEXT_LENGTH} au maximum)`);
  }
  for (const l of OPTIONAL_LANGS) {
    const t = it?.text?.[l];
    if (t === undefined) continue;
    if (typeof t !== 'string' || !t.trim()) errors.push(`${where} : texte « ${l} » vide (facultatif : retirer la clé plutôt)`);
    else if (t.trim().length > MAX_TEXT_LENGTH) errors.push(`${where} : texte « ${l} » trop long (${t.trim().length} caractères, ${MAX_TEXT_LENGTH} au maximum)`);
  }
  for (const k of ['from', 'until']) {
    if (it?.[k] !== undefined && !(typeof it[k] === 'string' && DAY.test(it[k]))) errors.push(`${where} : « ${k} » doit être au format AAAA-MM-JJ`);
  }
  if (it?.from && it?.until && it.from > it.until) errors.push(`${where} : « from » est après « until »`);
});

if (data.events !== undefined) {
  if (!Array.isArray(data.events)) errors.push('« events » doit être une liste');
  else if (data.events.length > MAX_EVENTS) errors.push(`${data.events.length} événements : ${MAX_EVENTS} au maximum (l'app ignore la suite)`);
  else {
    const seenEvents = new Set();
    data.events.forEach((ev, i) => {
      const where = `événement ${i + 1}${ev?.id ? ` (${ev.id})` : ''}`;
      if (typeof ev?.id !== 'string' || !EVENT_ID.test(ev.id)) return errors.push(`${where} : id manquant ou invalide (lettres, chiffres et tirets, 40 caractères au plus)`);
      if (seenEvents.has(ev.id)) errors.push(`${where} : id en double`);
      seenEvents.add(ev.id);
      if (ev.off === true) {
        if (!BUILTIN_EVENTS.includes(ev.id)) errors.push(`${where} : « off » ne retire qu'une fête intégrée (${BUILTIN_EVENTS.join(', ')})`);
        return;
      }
      if (typeof ev.date !== 'string' || !DAY.test(ev.date)) errors.push(`${where} : « date » doit être au format AAAA-MM-JJ`);
      if (!DECORS.includes(ev.decor)) errors.push(`${where} : décor inconnu « ${ev.decor} » (attendu : ${DECORS.join(', ')})`);
      for (const l of LANGS) {
        const t = ev.title?.[l];
        if (typeof t !== 'string' || !t.trim()) errors.push(`${where} : titre « ${l} » manquant`);
        else if (t.length > MAX_TITLE) errors.push(`${where} : titre « ${l} » trop long (${t.length} caractères, ${MAX_TITLE} au maximum)`);
      }
      for (const l of OPTIONAL_LANGS) {
        const t = ev.title?.[l];
        if (t === undefined) continue;
        if (typeof t !== 'string' || !t.trim()) errors.push(`${where} : titre « ${l} » vide (facultatif : retirer la clé plutôt)`);
        else if (t.length > MAX_TITLE) errors.push(`${where} : titre « ${l} » trop long (${t.length} caractères, ${MAX_TITLE} au maximum)`);
      }
      if (ev.colors !== undefined && !(Array.isArray(ev.colors) && ev.colors.length <= 6 && ev.colors.every((c) => typeof c === 'string' && COLOR.test(c))))
        errors.push(`${where} : « colors » doit être une liste de 6 couleurs au plus, au format #RRGGBB`);
      if (ev.regions !== undefined && !(Array.isArray(ev.regions) && ev.regions.every((r) => typeof r === 'string' && REGION.test(r))))
        errors.push(`${where} : « regions » doit être une liste de codes pays en majuscules (FR, BE…)`);
    });
  }
}

if (errors.length) {
  console.error(`❌ ${errors.length} problème(s) :\n- ${errors.join('\n- ')}`);
  process.exit(1);
}
console.log(`✅ contenus.json valide : ${data.items.length} contenus${data.events?.length ? `, ${data.events.length} événements` : ''}.`);
