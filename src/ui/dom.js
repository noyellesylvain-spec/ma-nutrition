// Petit utilitaire : crée des éléments sans innerHTML (pas d'injection possible).
export function el(tag, attrs = {}, ...enfants) {
  const n = document.createElement(tag);
  for (const [k, v] of Object.entries(attrs)) {
    if (v == null || v === false) continue;
    if (k.startsWith('on')) n.addEventListener(k.slice(2), v);
    else if (k === 'class') n.className = v;
    else if (k === 'dataset') Object.assign(n.dataset, v);
    else if (k in n && typeof v !== 'string') n[k] = v;
    else n.setAttribute(k, v === true ? '' : v);
  }
  for (const e of enfants.flat()) if (e != null && e !== false) n.append(e instanceof Node ? e : String(e));
  return n;
}

export const NOMS_CRENEAUX = { 'petit-dej': 'Petit-déj', collation: 'Collation', dejeuner: 'Déjeuner', diner: 'Dîner' };
export const JOURS = ['Lundi', 'Mardi', 'Mercredi', 'Jeudi', 'Vendredi', 'Samedi', 'Dimanche'];
export const fmt = (n) => Math.round(n).toLocaleString('fr-FR').replace(/ | /g, ' ');

export function dateLocale(d = new Date()) {
  const z = (x) => String(x).padStart(2, '0');
  return `${d.getFullYear()}-${z(d.getMonth() + 1)}-${z(d.getDate())}`;
}
export function lundiDe(d = new Date()) {
  const l = new Date(d.getFullYear(), d.getMonth(), d.getDate());
  l.setDate(l.getDate() - ((l.getDay() + 6) % 7));
  return dateLocale(l);
}
export const indexJour = (d = new Date()) => (d.getDay() + 6) % 7;
