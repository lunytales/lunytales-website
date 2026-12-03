# LUNY-GROWTH-001 · Redirección de www al dominio canónico

El 3 de diciembre de 2026 se añadió una regla **Single Redirect** en la zona `lunytales.com` de la cuenta de Luny Tales. Antes del cambio, HTTP en `www` redirigía a HTTPS en el mismo host y las solicitudes HTTPS a `www` devolvían 404.

## Configuración aplicada

| Campo | Valor |
| --- | --- |
| Fase | `http_request_dynamic_redirect` |
| Nombre | `LUNY-GROWTH-001 Redirect www to lunytales.com` |
| Referencia | `luny_growth_001_www_to_apex` |
| Condición | `(http.host eq "www.lunytales.com")` |
| Destino dinámico | `concat("https://lunytales.com", http.request.uri.path)` |
| Código HTTP | `301` |
| Conservar cadena de consulta | Sí |

El CNAME existente de `www` conserva el proxy activo. Cloudflare aplica la redirección en el edge antes de contactar al origen. La opción de zona Always Use HTTPS y la regla histórica de `/lunytales-v2/` conservaron sus valores. El alias raíz de Pages queda fuera del alcance de esta regla. [Documentación de Single Redirects](https://developers.cloudflare.com/rules/url-forwarding/examples/redirect-www-to-root/)

## Verificación HTTP

| Solicitud | Primer estado | Location | Estado final |
| --- | --- | --- | --- |
| `http://www.lunytales.com/` | 301 | `https://lunytales.com/` | 200 |
| `https://www.lunytales.com/` | 301 | `https://lunytales.com/` | 200 |
| `https://www.lunytales.com/en/` | 301 | `https://lunytales.com/en/` | 200 |
| `https://www.lunytales.com/faq/?source=qa` | 301 | `https://lunytales.com/faq/?source=qa` | 200 |
| `http://www.lunytales.com/en/?source=qa&tag=a%2Bb&tag=c` | 301 | `https://lunytales.com/en/?source=qa&tag=a%2Bb&tag=c` | 200 |

Cada solicitud tuvo un solo salto. La verificación TLS de curl terminó con código `0`. La raíz canónica respondió 200 directamente y `/lunytales-v2/` siguió redirigiendo a la portada. Para repetir la comprobación desde una red pública:

```bash
curl --fail --silent --show-error --location --max-redirs 3 \
  --dump-header - --output /dev/null \
  --write-out 'final=%{url_effective} code=%{http_code} redirects=%{num_redirects} tls=%{ssl_verify_result}\n' \
  'https://www.lunytales.com/faq/?source=qa'
```

Para revertir, deshabilitar únicamente la regla identificada por la referencia indicada y verificar la respuesta pública. Mantener el resto del conjunto de reglas y los registros DNS existentes.
