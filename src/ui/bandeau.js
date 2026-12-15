import { el } from './dom.js';
import { exporterEtat } from '../storage.js';

const JOURS_AVANT_RAPPEL = 14;

export function telechargerSauvegarde(etat, majEtat) {
  const maintenant = new Date().toISOString();
  const aSauver = { ...etat, dernierExport: maintenant };
  const lien = el('a', { href: URL.createObjectURL(new Blob([exporterEtat(aSauver)], { type: 'application/json' })), download: `ma-nutrition-${maintenant.slice(0, 10)}.json` });
  lien.click();
  URL.revokeObjectURL(lien.href);
  majEtat(aSauver);
}

export function afficherBandeau(etat, { majEtat }) {
  const b = document.getElementById('bandeau');
  const reference = etat.dernierExport ?? etat.profil?.creeLe;
  const ancien = reference && Date.now() - new Date(reference).getTime() > JOURS_AVANT_RAPPEL * 864e5;
  b.hidden = !ancien;
  b.replaceChildren(...(ancien ? [
    'Pense à sauvegarder tes données (dernière sauvegarde il y a plus de 14 jours).',
    el('button', { class: 'petit', onclick: () => telechargerSauvegarde(etat, majEtat) }, 'Sauvegarder'),
  ] : []));
}
