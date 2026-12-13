Le site elodie-cimiotta-iad.com est déployé automatiquement sur Cloudflare.

Les guides sont regroupés par thème dans /conseils/, /es/consejos/, /ca/consells/ et /en/guides/. Chaque accueil présente six articles sélectionnés et un lien vers le répertoire complet. Les adresses historiques sont conservées.

Pour un nouveau guide, préparer les versions française, espagnole, catalane et anglaise. Les pages anglaises utilisent une adresse descriptive sous /en/guides/. Ajouter chaque carte au bon thème et actualiser les compteurs ainsi que la liste structurée ItemList. Vérifier les liens réciproques de langue et les adresses canoniques dans les pages et le sitemap. La version française sert de x-default. Conserver les identifiants de section communs pour faciliter le changement de langue.

Les libellés des formulaires sont traduits. Les valeurs transmises au service /api/contact restent en français pour préserver le routage des demandes.

Dates éditoriales et référencement
-----------------------------------

Les pages et le sitemap sont statiques. Conserver la date de première publication de chaque traduction. Modifier la date affichée, article:modified_time, dateModified et lastmod uniquement pour une mise à jour réelle du contenu de la page concernée. Une livraison CSS, une correction de menu ou une optimisation des images ne justifient aucune réinitialisation des dates. Vérifier avant publication avec python3 scripts/check_dates.py HEAD depuis la copie de travail, ou avec la révision précédente après commit.

Pour les nouveaux guides, choisir des adresses localisées en ES, CA et EN, conserver les anciennes URL et ajouter dans _redirects la variante avec barre finale en 308 pour chaque page hors répertoire. Utiliser les images locales en WebP avec dimensions et crédits. Ne pas remplacer un avis client par un texte inventé.
