import { Capacitor } from '@capacitor/core';
import { NativeBiometric } from '@capgo/capacitor-native-biometric';

// Connexion par empreinte digitale (APK Android) : e-mail + mot de passe chiffrés dans le Keystore Android,
// relus seulement après une vérification biométrique réussie.
const SERVER = 'com.omegia.social';
const FLAG = 'omegia_bio_email';
const PROMPT = { reason: 'Se connecter à OMEGIA', title: 'OMEGIA', subtitle: 'Connexion', description: 'Pose ton doigt sur le capteur' };

export async function biometricAvailable() {
  if (!Capacitor.isNativePlatform()) return false;
  try {
    const r = await NativeBiometric.isAvailable();
    return !!r.isAvailable;
  } catch (e) {
    return false;
  }
}

export function savedBiometricEmail() {
  try { return localStorage.getItem(FLAG) || ''; } catch (e) { return ''; }
}

export async function enableBiometric(email, password) {
  await NativeBiometric.verifyIdentity({ ...PROMPT, reason: 'Activer la connexion par empreinte' });
  await NativeBiometric.setCredentials({ username: email, password, server: SERVER });
  try { localStorage.setItem(FLAG, email); } catch (e) { /* stockage indisponible */ }
}

export async function readBiometricLogin() {
  await NativeBiometric.verifyIdentity(PROMPT);
  const c = await NativeBiometric.getCredentials({ server: SERVER });
  return { email: c.username, password: c.password };
}

export async function disableBiometric() {
  try { await NativeBiometric.deleteCredentials({ server: SERVER }); } catch (e) { /* rien à supprimer */ }
  try { localStorage.removeItem(FLAG); } catch (e) { /* ignoré */ }
}
