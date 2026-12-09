import { Capacitor } from '@capacitor/core';
import { App } from '@capacitor/app';

// Dernier APK compilé par le pipeline GitLab sur main.
export const APK_URL = 'https://gitlab.com/api/v4/projects/88621748/jobs/artifacts/main/raw/dist/OMEGIA.apk?job=android-apk';
const PIPELINES_URL = 'https://gitlab.com/api/v4/projects/88621748/pipelines?ref=main&status=success&per_page=1';

// Le numéro de build de l'APK (versionCode) est le numéro du pipeline qui l'a compilé (voir scripts/build-android.mjs).
// Si un pipeline plus récent a réussi sur main, une mise à jour est disponible.
export async function checkForUpdate() {
  if (!Capacitor.isNativePlatform()) return null;
  try {
    const info = await App.getInfo();
    const current = Number(info.build) || 0;
    const res = await fetch(PIPELINES_URL, { cache: 'no-store' });
    if (!res.ok) return null;
    const list = await res.json();
    const latest = Number(list?.[0]?.iid) || 0;
    return latest > current ? { current, latest } : null;
  } catch (e) {
    return null; // hors ligne ou GitLab injoignable : on ne dérange pas l'utilisateur
  }
}
