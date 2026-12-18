/*
 * Fenêtre de confirmation et petits messages, dessinés dans la scène.
 * window.confirm() est bloqué dans certains cadres (aperçu en ligne, ENT),
 * et une fenêtre intégrée reste lisible au vidéoprojecteur.
 */
import {app} from './app';
import {btn, h} from './dom';

/** Demande une confirmation. Échap ou « Annuler » : non. Le focus part sur « Annuler ». */
export const askConfirm = (title: string, text: string, okLabel: string): Promise<boolean> =>
  new Promise((resolve) => {
    const before = document.activeElement as HTMLElement | null;
    let closed = false;
    const done = (v: boolean) => {
      if (closed) return;
      closed = true;
      window.removeEventListener('keydown', onKey, true);
      el.classList.add('out');
      window.setTimeout(() => el.remove(), 200);
      before?.focus?.();
      resolve(v);
    };
    const cancel = btn('Annuler', () => done(false), 'btn-ghost');
    const ok = btn(okLabel, () => done(true), 'btn-danger');
    const el = h(
      'div.dlg',
      {role: 'alertdialog', 'aria-modal': 'true', 'aria-label': title},
      h('div.dlg-card', null, h('div.dlg-title', null, title), h('p.dlg-text', null, text), h('div.dlg-actions', null, cancel, ok)),
    );
    el.addEventListener('click', (e) => {
      if (e.target === el) done(false);
    });
    // Capture : le jeu ne reçoit aucune touche tant que la fenêtre est ouverte.
    const onKey = (e: KeyboardEvent) => {
      if (e.key === 'Escape') {
        e.preventDefault();
        done(false);
      } else if (e.key === 'Tab' || e.key === 'ArrowLeft' || e.key === 'ArrowRight') {
        e.preventDefault();
        (document.activeElement === ok ? cancel : ok).focus();
      }
      e.stopImmediatePropagation();
    };
    window.addEventListener('keydown', onKey, true);
    app.stage.append(el);
    cancel.focus();
  });

/** Message temporaire en bas de l'écran. */
export const toast = (text: string, ms = 7000) => {
  app.stage.querySelector('.toast')?.remove();
  const el = h('div.toast', {role: 'status'}, text);
  app.stage.append(el);
  window.setTimeout(() => el.classList.add('out'), ms);
  window.setTimeout(() => el.remove(), ms + 400);
};
