# Configuration Cloudflare de Team Lucky

## Redirection de www

Dans la zone `team-lucky.com` du tableau de bord Cloudflare, ouvrez **Rules → Overview → Create rule → Redirect Rule**. Sélectionnez **Custom filter expression**, puis saisissez `(http.host eq "www.team-lucky.com")`. Dans **Then / URL redirect**, sélectionnez **Dynamic** et saisissez `concat("https://team-lucky.com", http.request.uri.path)`. Choisissez **301**, activez **Preserve query string**, puis déployez la règle. Placez-la avant les règles de redirection génériques de la zone.

Dans **DNS → Records**, vérifiez que le nom `www` est proxifié (nuage orange). Si l’entrée est absente, créez un enregistrement **A**, nom **www**, adresse **192.0.2.1**, **Proxied**, TTL **Auto**. Cette adresse est réservée à la documentation. La règle répond à la périphérie Cloudflare sans contacter l’adresse. Pour HTTPS, vérifiez dans **SSL/TLS → Edge Certificates** que le certificat actif couvre `www.team-lucky.com`.

Tests à effectuer après déploiement.

```sh
curl -sSI 'http://www.team-lucky.com/'
curl -sSI 'https://www.team-lucky.com/es/consejos/?utm_source=verification'
```

[Documentation Cloudflare sur les redirections](https://developers.cloudflare.com/rules/url-forwarding/examples/redirect-www-to-root/) et [exemple d’enregistrement DNS pour Cloudflare Pages](https://developers.cloudflare.com/pages/how-to/www-redirect/).

## Cache des pages de conseils

Dans la même zone, ouvrez **Caching → Cache Rules → Create rule**. Nommez la règle `Team Lucky - Guides HTML`, puis sélectionnez **Custom filter expression**.

```text
(http.host eq "team-lucky.com"
 and http.request.method in {"GET" "HEAD"}
 and http.request.uri.query eq ""
 and (starts_with(http.request.uri.path, "/conseils/")
   or starts_with(http.request.uri.path, "/es/consejos/")
   or starts_with(http.request.uri.path, "/ca/consells/")
   or starts_with(http.request.uri.path, "/pt/conselhos/")
   or starts_with(http.request.uri.path, "/it/consigli/")
   or starts_with(http.request.uri.path, "/de/ratgeber/")
   or starts_with(http.request.uri.path, "/en/guides/")))
```

Choisissez **Eligible for cache**. À **Edge TTL**, sélectionnez l’option qui utilise l’en-tête d’origine et contourne le cache si cet en-tête est absent. Laissez **Browser TTL** sur le respect de l’origine. Si **Serve stale content while revalidating** est configuré, laissez la diffusion du contenu périmé autorisée pendant sa revalidation. Le fichier `_headers` fixe le TTL à 300 secondes et la fenêtre de revalidation à 60 secondes via `Cloudflare-CDN-Cache-Control`. Les sept accueils passent par le filtrage de l’agenda avec revalidation navigateur et un cache partagé limité à cinq minutes ou au début de la prochaine séance si elle est plus proche. Les requêtes avec paramètres sont revalidées immédiatement. La règle cible uniquement les préfixes des guides et laisse le simulateur, les formulaires et les requêtes à paramètres hors de son périmètre.

[Documentation Cloudflare sur les règles de cache](https://developers.cloudflare.com/cache/how-to/cache-rules/) et [revalidation](https://developers.cloudflare.com/cache/concepts/revalidation/).

## Contrôles de publication

```sh
python3 scripts/check_live.py --check-www
```

Le script vérifie les URL du sitemap, les titres et les balises sociales, les redirections historiques, les réponses www et les icônes. Pour l’outil Google, tester un article et un accueil de chaque langue, puis les pages supplémentaires portant un balisage de résultats enrichis. La présence d’un balisage valide ne garantit pas l’affichage d’un résultat enrichi.
