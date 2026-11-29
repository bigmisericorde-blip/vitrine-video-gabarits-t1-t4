# Vitrine Vidéo — gabarits Web T1 à T4

Quatre moteurs Web avec formulaires, parcours de quatre prises (12 états), montage et rotation musicale commune. L'application finale n'existe pas encore ; ce dépôt n'est pas une intégration Android et ne garantit pas la compatibilité avec un moteur externe particulier.

## Dossiers

- `T1/` : T1, fiche et moteur ; démarrer à `T1/index.html`.
- `T2/` : T2 ; `T2/index.html`.
- `T3/coiffure-t3/` : T3 ; `T3/coiffure-t3/index.html`.
- `T4/coiffure-t4/` : T4 ; `T4/coiffure-t4/index.html`.
- `QUESTIONS.md` : questions exactes de la fiche avant les prises et particularités.
- `tests-publics/` : contrôle de rotation, et test navigateur de bout en bout avec prises et réponses synthétiques.

Servir la racine par un serveur Web sur une même origine sécurisée (HTTPS ou localhost) : `python3 -m http.server 8000`. Ouvrir les chemins indiqués dans un navigateur compatible Web Locks, WebCodecs et stockage local. La sélection avance après succès et est commune seulement au même profil et à la même origine ; pas de synchronisation inter-appareils ou origines. Le montage silencieux n'avance pas la rotation. Quatre pistes différentes du même profil Afrobeat/Amapiano, pas quatre styles vérifiés. Le dépôt partenaire des pistes est https://github.com/j9028379-hue/vitrine-video-t1-pilot, commit `9d761f4f1f1f3ce1b0a3e9b66c76a5adab92a68b`. Crédits et licences dans les gabarits ; vérifier les conditions avant diffusion.

## Confidentialité et provenance

Cette version publique exclut les dossiers `cas-validation` des ZIP Drive : données commerciales des exemples client, numéros, prises et voix associées. Les démonstrations génériques déjà incluses dans les gabarits sont conservées pour ne pas casser leur fonctionnement ; elles ne constituent pas une autorisation générale de réutilisation. Les ZIP du Drive et cette version publique ne sont pas identiques octet pour octet. T2–T4 proviennent des ZIP mis à jour, T1 a été reconstitué depuis sa base et les correctifs sauvegardés, puis testé. Les anciennes sommes `SHA256SUMS` T3/T4 décrivent un état antérieur et sont conservées comme historique, pas comme preuve d'intégrité de cette version.

## Vérifications et limites

Un parcours Chromium sur la même origine, avec images synthétiques et réponses fictives, a produit T1, T2, T3 puis T4 : pistes 1 à 4, compteur 1 à 4, quatre MP4 décodables par FFmpeg. Le test n'utilise pas de voix et n'est pas un test sur téléphone. Les tests unitaires des contrats T1/T2/T3 et de la rotation ont réussi. T2 : le libellé parle d'un prix de départ alors que l'adaptation locale saisit un prix fixe ; éclaircir ce point. T3 : le worker préfixe le contact par « WhatsApp » : n'utiliser ce canal que s'il est confirmé. Revoir les conditions de prix, les droits et le rendu final avant publication.

## Tests

`node tests-publics/test-rotation.mjs` : cycle, concurrence, échec, annulation, rejeu et stockage. Pour le test de bout en bout : Python, Playwright/Chromium, FFmpeg, et un serveur Web en racine sont nécessaires. Voir `tests-publics/LISEZ-MOI.md`. Les anciens tests T2 de rotation testent l'ancien mécanisme, pas le cycle commun.
