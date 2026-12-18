// Memoria privada de la página. Mismas rutas que la app anterior, para copiar los documentos tal cual.
import { DEFAULTS } from './settings.js';

export function openStore(db, userId) {
  const settingsDoc = () => db.doc(`data/users/${userId}/settings`);
  return {
    async loadSettings() {
      const snap = await settingsDoc().get();
      return { ...structuredClone(DEFAULTS), ...(snap.exists ? structuredClone(snap.data()) : {}) };
    },
    saveSettings: value => settingsDoc().set(value),
    async loadDiary() {
      const snap = await db.doc(`data/users/${userId}/diary`).get();
      const entries = snap.exists ? snap.data().entries : null;
      return Array.isArray(entries) ? structuredClone(entries) : [];
    },
    saveDiary: entries => db.doc(`data/users/${userId}/diary`).set({ entries }),
    watchNews(cb, onError) {
      return db.doc('news/latest').onSnapshot(snap => cb(snap.exists ? snap.data() : undefined), onError);
    },
    watchResearch(cb, onError) {
      return db.doc('research/latest').onSnapshot(snap => cb(snap.exists ? snap.data() : undefined), onError);
    },
  };
}
