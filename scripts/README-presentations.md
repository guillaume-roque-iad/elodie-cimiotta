# Présentations du réseau iad sur Team Lucky

Les sept pages d’accueil reprennent automatiquement les visios ouvertes à l’inscription sur [Tribu Immo](https://tribu-immo.com/presentation-opportunites-affaires). Pour annoncer, décaler ou retirer une visio, mettre à jour sur Tribu Immo la carte de la séance et le choix correspondant du formulaire. Aucune deuxième saisie sur Team Lucky n’est nécessaire.

## Affichage public

À la consultation, Cloudflare Pages appelle `functions/_middleware.js` sur les sept routes d’accueil. Le module `scripts/visios.mjs` lit la page publique française de Tribu Immo et croise les cartes en ligne avec les dates proposées par le formulaire. Les événements signalés comme annulés ou reportés sont exclus. Seuls les horaires en heure de Paris sont repris. Les liens d’inscription sont reconstruits sur le domaine officiel avec la date présélectionnée. Pour le catalan, l’inscription s’effectue en espagnol et le bouton le précise.

La dernière lecture est partagée entre les langues pendant trois minutes par point de présence. Le HTML est mis en cache jusqu’à 90 secondes, au plus tard jusqu’à la prochaine séance. La date de vérification affichée correspond à la dernière lecture réussie. En cas d’indisponibilité, le site réutilise la dernière réponse valide conservée en cache jusqu’à 24 heures ou le calendrier de secours intégré aux pages. Le serveur et le navigateur retirent les cartes et les choix du formulaire dès le début de la séance.

Les réunions de Narbonne et l’historique restent gérés dans `editorial/presentations.json`. Le formulaire Team Lucky sert à contacter Élodie. Les inscriptions aux visios se font sur le formulaire de Tribu Immo. Les liens Billetweb des rencontres en salle sont conservés en français.

## Calendrier de secours et réunions en salle

Modifier le JSON pour les dates en salle, l’historique ou le renouvellement des dates de secours après vérification. Exécuter les commandes suivantes à la racine du dépôt. Le générateur accepte aussi `--as-of` suivi d’une date ISO pour les tests reproductibles.

```sh
python3 scripts/generate_presentations.py
python3 scripts/generate_presentations.py --check
python3 scripts/test_presentations.py
node --test scripts/test_visios.mjs
node --check team-lucky-v7.js
python3 scripts/generate_sitemap.py --modified "$(TZ=Europe/Paris date +%F)"
python3 scripts/check_seo.py --allow-agenda-options
```

Les tests s’exécutent hors ligne et ne créent aucune inscription. Vérifier ensuite les cartes et la présélection sur la page publique sans soumettre le formulaire.
