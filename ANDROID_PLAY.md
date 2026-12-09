# OMEGIA : Android, Play Protect et Google Play

## Déjà en place
- Permissions limitées à ce que l'app utilise (micro, caméra, empreinte, position).
- Sauvegarde automatique Android désactivée et trafic HTTP non chiffré interdit (injecté par `scripts/build-android.mjs`).
- Toutes les données passent par HTTPS (Supabase).

## Pour que Play Protect ne signale pas l'APK
1. Signer **toujours avec la même clé** : définir dans GitLab (Settings > CI/CD > Variables) `ANDROID_KEYSTORE_BASE64`, `ANDROID_KEYSTORE_PASSWORD`, `ANDROID_KEY_ALIAS`.
2. Passer à un build **release** (non débogable) : `./gradlew assembleRelease` ou `bundleRelease`, signé avec cette clé. Le build debug est marqué débogable, ce qui est moins bien vu.
3. Pour une APK installée hors Play Store, Android affiche l'avertissement « source inconnue » : normal. Publier sur Google Play le supprime.

## Avant de publier sur Google Play
- Fichier **AAB** (`bundleRelease`), `targetSdk` à jour.
- **Politique de confidentialité** publique (lien dans la fiche et dans l'app).
- Formulaire **Sécurité des données** : compte, profil, messages, photos/vidéos, vocaux, position.
- **Suppression de compte** dans l'app (et page web) : obligatoire pour les apps avec comptes.
- Modération : signalement et blocage (déjà présents), règles contre contenus illicites.
- Mise à jour automatique par lien APK : interdite sur Google Play ; la retirer pour la version Play.
