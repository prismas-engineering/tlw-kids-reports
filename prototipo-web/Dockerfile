# Serve só o index.html autocontido (gerado por build.py). Nada de referencias/ entra na imagem.
FROM caddy:2-alpine
COPY Caddyfile /etc/caddy/Caddyfile
COPY index.html /srv/index.html
