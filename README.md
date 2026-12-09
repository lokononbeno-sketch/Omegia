# OMEGIA

Réseau social et messagerie OMEGIA : **React + Vite + Tailwind + Supabase**, empaqueté en APK Android avec **Capacitor**.

## Fonctions
- Connexion / inscription par e-mail, mot de passe oublié
- Fil d’actualité (publications texte, photo, vidéo ; réactions, commentaires), stories 24 h
- Messagerie privée en temps réel (texte, fichiers, messages vocaux)
- Réponse automatique par IA, toujours signalée « 🤖 Réponse automatique » (voir `supabase/auto_reply.sql`)
- Profil, demandes d’amis, espace admin (totaux uniquement)

## Développement
```bash
npm install
npm run dev      # http://localhost:5173
npm run build    # génère dist/
```
Les variables `VITE_SUPABASE_URL` et `VITE_SUPABASE_ANON_KEY` (clé « publishable ») sont facultatives : des valeurs par défaut sont dans `src/lib/supabase.js`. **Ne jamais mettre la clé `service_role` dans l’appli.**

## Base de données
Schéma et règles de sécurité : `supabase/schema.sql` puis `supabase/react_v2.sql` (rôles `is_admin` / `is_verified` et statistiques admin).
Pour te donner le rôle admin, exécute (SQL Editor) :
```sql
update public.profiles set is_admin = true, is_verified = true
  where id = (select id from auth.users where email = 'TON_EMAIL');
```

## APK Android
Le pipeline GitLab (`.gitlab-ci.yml`) compile l’appli (`web-build`), puis génère `dist/OMEGIA.apk` (`android-apk`) sur la branche `main`.
Numéro de version : `public/version.json`.

### Mise à jour dans l'appli
L'APK installé compare son numéro de build (= numéro du pipeline qui l'a compilé) au dernier pipeline réussi sur `main`. S'il y en a un plus récent, la bannière « Mise à jour disponible » propose de télécharger le nouvel APK (`src/lib/update.js`).
Pour qu'Android installe le nouvel APK **par-dessus** l'ancien sans désinstaller, tous les APK doivent être signés avec la même clé : définir les variables CI/CD `ANDROID_KEYSTORE_BASE64`, `ANDROID_KEYSTORE_PASSWORD` et `ANDROID_KEY_ALIAS` (Paramètres → CI/CD → Variables).

### Connexion par empreinte
Sur l'APK, l'écran de connexion propose d'activer l'empreinte digitale. L'e-mail et le mot de passe sont chiffrés dans le Keystore Android et ne sont relus qu'après une vérification biométrique (`src/lib/biometric.js`).
