# Synapse · el front dinámico
#
# Dos etapas: se construye con Node y se sirve con nginx. La imagen final **no
# lleva Node ni `node_modules`** — son 888 KB de estático y nada más.
#
#   docker build -t synapse-front .
#   docker run -p 8080:8080 -e API_ORIGIN=http://synapse-api:8080 synapse-front
#
# Ver `deploy/README.md` para lo que hay que decidir antes de desplegarlo.

# ── ETAPA 1 · construir ───────────────────────────────────────────────────────
#
# **Node 22 y no 20**: Vite 8 pide 20.19+ o 22.12+. Se fija la mayor porque es la
# que se usa para desarrollar —medido: `v22.18.0`— y una diferencia de mayor entre
# lo que se prueba y lo que se despliega es una clase de bug que nadie busca.
# **Por digest, no por etiqueta** · 2026-11-09 · ISO 27001 A.8.8. Una etiqueta
# se mueve: `22-alpine` hoy y mañana pueden ser dos imágenes distintas, y una
# imagen que no se puede reproducir no se puede auditar. La versión va al lado
# para leerla, pero manda el digest. **Lo renueva Dependabot**, con un PR por
# cambio · ver `.github/dependabot.yml`.
FROM node:22.23.5-alpine@sha256:1314fb30ec37592d5845e5a160d522c0e680972aa534549940b8d73bde88481a AS build

WORKDIR /app

# **El lockfile primero, y solo, a propósito.** Copiar todo el repo acá haría que
# cualquier cambio de código invalide la capa de dependencias y `npm ci` corra de
# nuevo en cada build. Con esto se reinstala sólo cuando cambia el lockfile.
COPY package.json package-lock.json ./

# `npm ci` y no `npm install`: instala exactamente el lockfile y falla si
# `package.json` no coincide con él, en vez de resolverlo en silencio.
RUN npm ci

COPY . .

# ── LAS TRES VARIABLES DE BUILD, Y POR QUÉ LAS TRES ESTÁN VACÍAS ──────────────
#
# Vite las hornea en el bundle, así que lo que se ponga acá queda fijo en el
# artefacto. **Vacías es el default deliberado**, no un olvido:
#
#   VITE_API_URL   sin ella, el cliente usa `/api/v1` relativo · y como nginx
#                  sirve la API en el mismo origen, funciona en todos los
#                  ambientes con UNA sola imagen. Ponerla obliga a construir una
#                  imagen por ambiente, que es lo que esto evita.
#   VITE_BUDGET    `=1` enciende el presupuesto de render en consola. Sólo para
#                  diagnosticar; en un ambiente de pruebas normal va apagada.
#
# **Sólo se ponen si la API NO puede servirse en el mismo origen.**
#
# **`VITE_AUTH_URL` existe en el código y NO se expone acá**, a propósito: es de
# cuando `/auth` y `/config` eran dos servicios, hoy es uno solo, y su fallback a
# `VITE_API_URL` ya hace lo correcto. Exponerla agregaba una perilla que nadie
# necesita y, además, `docker build` la marca como secreto por el nombre — una
# advertencia permanente sobre algo que es una URL.
ARG VITE_API_URL=""
ARG VITE_BUDGET=""
ENV VITE_API_URL=$VITE_API_URL \
    VITE_BUDGET=$VITE_BUDGET

# `npm run build` es `tsc -b && vite build`: **el typecheck es parte del build**,
# así que una imagen que se construye es una que tipa. No se saltea.
RUN npm run build

# ── ETAPA 2 · servir ──────────────────────────────────────────────────────────
# **La 1.30, que es la estable** · 2026-11-09. Estaba en la 1.27, una rama que
# ya no recibe parches. Por digest, igual que la de arriba.
FROM nginx:1.30.8-alpine@sha256:8eb04fe3b385090e9aa02961f77398ad09b6bf33ab07f6669a5bb7acce22c0d3 AS serve

# **OpenSSL y `libxml2` corregidos antes de que la base los traiga** ·
# 2026-12-01. Sobre este digest el escaneo del CI marcó CVE-2026-124709 (HIGH)
# en `libcrypto3` y `libssl3` `3.5.9-r1`, y seis HIGH en `libxml2` `2.13.9-r3`
# (CVE-2026-11979, -86138, -86139, -86140, -86142 y -86143); Alpine ya publica
# `3.5.9-r2` y `2.13.9-r5`.
# **Sólo esos paquetes y no `apk upgrade` entero**: la base sigue fijada por
# digest, y actualizar todo cambiaría la imagen en cada build sin que nadie lo
# pida. Cuando el digest nuevo traiga esas versiones, esta línea se borra.
#
# `libxslt` estaba acá desde el 2026-11-10 y **salió**: la 1.30.8 ya trae
# `1.1.43-r4`, medido el 2026-12-01 con `apk info -v` sobre este digest.
#
# **BusyBox, sumado el 2026-12-14**: el escaneo del CI marcó CVE-2026-140044
# (HIGH) en `busybox`, `busybox-binsh` y `ssl_client` `1.37.0-r31`, que salen
# del mismo paquete fuente; Alpine ya publica `1.37.0-r32`. Van los tres,
# porque subir sólo `busybox` deja a los otros dos en la versión vulnerable.
RUN apk upgrade --no-cache libcrypto3 libssl3 libxml2 busybox busybox-binsh ssl_client

# La imagen oficial corre `envsubst` sobre `/etc/nginx/templates/*.template` al
# arrancar y escribe el resultado en `/etc/nginx/conf.d/`. Por eso el destino es
# ese y no `conf.d` directo.
COPY deploy/nginx.conf.template /etc/nginx/templates/default.conf.template

# Las cabeceras de seguridad, aparte porque se incluyen en cada `location` ·
# ver `deploy/seguridad.conf`. No es template: no lleva variables.
COPY deploy/seguridad.conf /etc/nginx/snippets/synapse-seguridad.conf

COPY --from=build /app/dist /usr/share/nginx/html

# **`DOLLAR` existe para protegerse de `envsubst`**, que reemplaza TODO lo que
# parezca `$algo`. Sin esto, `$uri` y `$host` se sustituyen por vacío y nginx
# arranca sirviendo cualquier cosa sin dar un error claro.
ENV DOLLAR='$' \
    NGINX_PORT=8080 \
    API_ORIGIN=http://synapse-api:8080

# ── CORRE COMO NO-ROOT, Y ESO NO SALE SOLO ────────────────────────────────────
#
# **8080 y no 80** porque abajo de 1024 hace falta `NET_BIND_SERVICE`. Pero el
# puerto sólo lo PERMITE: hasta el 2026-09-28 este archivo decía «para poder
# correr como no-root» y la imagen **no podía** — se probó con `--user 101:101` y
# nginx muere con `mkdir() "/var/cache/nginx/client_temp" failed (13: Permission
# denied)`.
#
# Era una capacidad afirmada y no verificada, igual que la del buffering. Ahora
# está puesta: los directorios que nginx escribe se crean y se le dan al uid 101,
# que es el usuario `nginx` de la imagen oficial.
#
# **Importa para AWS**: muchas cuentas exigen tarea no-root, y con
# `readonlyRootFilesystem` hay que montar `/var/cache/nginx` y `/tmp` como
# volúmenes efímeros.
RUN set -eux; \
    mkdir -p /var/cache/nginx /var/run/nginx; \
    chown -R 101:101 /var/cache/nginx /var/run/nginx /etc/nginx/conf.d /usr/share/nginx/html; \
    sed -i 's!^pid .*!pid /var/run/nginx/nginx.pid;!' /etc/nginx/nginx.conf

USER 101:101

# El puerto publicado lo decide el compose (`SYNAPSE_PORT`, hoy 5173). No se
# declara 8080 acá: `EXPOSE` es solo documentación, y 8080 inédito es lo que
# hacía verse `80/tcp, 8080/tcp, 5173->5173` en `docker ps`. El `80` lo hereda
# la imagen de nginx y no se puede borrar.
EXPOSE 5173

# El chequeo mira `/` en el puerto en el que nginx ESTÁ escuchando, no uno fijo.
# Con `NGINX_PORT=5173` un wget a :8080 deja el contenedor `unhealthy` aunque
# sirva bien.
#
# **`$NGINX_PORT` con UN signo, no `$$`** · corregido el 2026-10-07. Docker no
# sustituye variables en `HEALTHCHECK CMD`: la línea llega tal cual al shell, y
# ahí `$$` es el PID. Medido: el wget pedía `127.0.0.1:46NGINX_PORT` y con
# `docker run` el contenedor quedaba `unhealthy` tras tres fallas. El `$$` es el
# escape de COMPOSE, y por eso el despliegue no lo notaba: `docker-compose.yml`
# sobrescribe este chequeo con `$${NGINX_PORT}`, que allá sí es correcto.
#
# **No apunta a `/api/v1`** a propósito: el front está sano aunque el backend no
# lo esté, y si el healthcheck dependiera de la API, un backend caído reiniciaría
# el front en un bucle sin arreglar nada.
HEALTHCHECK --interval=30s --timeout=3s --start-period=5s --retries=3 \
  CMD wget --quiet --tries=1 --spider http://127.0.0.1:$NGINX_PORT/ || exit 1
