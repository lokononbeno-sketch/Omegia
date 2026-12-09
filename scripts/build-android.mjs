import fs from 'node:fs';
import path from 'node:path';
import sharp from 'sharp';
import { execFileSync } from 'node:child_process';

const root = process.cwd();
const distDir = path.join(root, 'dist');
const webDir = path.join(root, 'www');
if (!fs.existsSync(path.join(distDir, 'index.html'))) {
  throw new Error('dist/ introuvable : lancez d’abord « npm run build ».');
}
fs.rmSync(webDir, { recursive: true, force: true });
fs.cpSync(distDir, webDir, { recursive: true });

// Une seule source de vérité pour le numéro de version : public/version.json.
const appVersion = JSON.parse(fs.readFileSync(path.join(root, 'public', 'version.json'), 'utf8')).version;

execFileSync('npx', ['cap', 'add', 'android'], { stdio: 'inherit' });
execFileSync('npx', ['cap', 'sync', 'android'], { stdio: 'inherit' });
execFileSync(process.execPath, ['scripts/patch-android-native.mjs'], { stdio: 'inherit' });

const res = path.join(root, 'android/app/src/main/res');
// Icône de Noël pour les APK compilés avant le 3 janvier 2027.
const noel = Date.now() < Date.UTC(2027, 0, 3);
const iconSvg = path.join(root, noel ? 'assets/omega-noel.svg' : 'assets/omega.svg');
const legacy = {
  'mipmap-mdpi': 48,
  'mipmap-hdpi': 72,
  'mipmap-xhdpi': 96,
  'mipmap-xxhdpi': 144,
  'mipmap-xxxhdpi': 192
};
for (const [folder, size] of Object.entries(legacy)) {
  const dir = path.join(res, folder);
  fs.mkdirSync(dir, { recursive: true });
  for (const name of ['ic_launcher.png', 'ic_launcher_round.png', 'ic_launcher_foreground.png']) {
    await sharp(iconSvg).resize(size, size).png().toFile(path.join(dir, name));
  }
}
const anydpi = path.join(res, 'mipmap-anydpi-v26');
if (fs.existsSync(anydpi)) {
  for (const name of ['ic_launcher.xml', 'ic_launcher_round.xml']) {
    const file = path.join(anydpi, name);
    if (fs.existsSync(file)) fs.rmSync(file);
  }
}

const gradleFile = path.join(root, 'android/app/build.gradle');
if (fs.existsSync(gradleFile)) {
  let gradle = fs.readFileSync(gradleFile, 'utf8');
  gradle = gradle.replace(/versionCode\s+1\b/, 'versionCode ' + (Number(process.env.CI_PIPELINE_IID) || 100));
  gradle = gradle.replace(/versionName\s+"[^"]+"/, `versionName "${appVersion}"`);
  fs.writeFileSync(gradleFile, gradle);
}

// Autorisations nécessaires aux notes vocales, à la caméra et à l'empreinte digitale dans la WebView Android.
const manifestFile = path.join(root, 'android/app/src/main/AndroidManifest.xml');
if (fs.existsSync(manifestFile)) {
  let manifest = fs.readFileSync(manifestFile, 'utf8');
  const perms = ['android.permission.RECORD_AUDIO', 'android.permission.CAMERA', 'android.permission.MODIFY_AUDIO_SETTINGS', 'android.permission.USE_BIOMETRIC', 'android.permission.USE_FINGERPRINT', 'android.permission.ACCESS_FINE_LOCATION', 'android.permission.ACCESS_COARSE_LOCATION'];
  const add = perms.filter((p) => !manifest.includes(p)).map((p) => `    <uses-permission android:name="${p}" />`).join('\n');
  if (add) manifest = manifest.replace('</manifest>', add + '\n</manifest>');
  // Bonnes pratiques Android : pas de sauvegarde automatique des données du compte, pas de trafic HTTP non chiffré.
  manifest = manifest.replace(/<application\b([^>]*)>/, (m, attrs) => {
    let a = attrs;
    for (const [k, v] of [['allowBackup', 'false'], ['usesCleartextTraffic', 'false']]) {
      const re = new RegExp('android:' + k + '="[^"]*"');
      a = re.test(a) ? a.replace(re, `android:${k}="${v}"`) : a + ` android:${k}="${v}"`;
    }
    return '<application' + a + '>';
  });
  fs.writeFileSync(manifestFile, manifest);
}

// Signature fixe de l'APK : active seulement si les variables GitLab ANDROID_KEYSTORE_* sont définies.
// Sans elle, chaque build est signé avec une clé aléatoire et Android refuse la mise à jour par-dessus l'APK installé.
if (process.env.ANDROID_KEYSTORE_BASE64 && fs.existsSync(gradleFile)) {
  fs.writeFileSync(path.join(root, 'android/omegia.keystore'), Buffer.from(process.env.ANDROID_KEYSTORE_BASE64, 'base64'));
  let signedGradle = fs.readFileSync(gradleFile, 'utf8');
  if (!signedGradle.includes('signingConfigs.omegia')) {
    signedGradle = signedGradle.replace(/android\s*\{/, `android {\n    signingConfigs {\n        omegia {\n            storeFile file("../omegia.keystore")\n            storePassword System.getenv("ANDROID_KEYSTORE_PASSWORD")\n            keyAlias System.getenv("ANDROID_KEY_ALIAS")\n            keyPassword System.getenv("ANDROID_KEYSTORE_PASSWORD")\n        }\n    }`);
    signedGradle = signedGradle.replace(/buildTypes\s*\{/, `buildTypes {\n        debug {\n            signingConfig signingConfigs.omegia\n        }`);
    fs.writeFileSync(gradleFile, signedGradle);
  }
}
