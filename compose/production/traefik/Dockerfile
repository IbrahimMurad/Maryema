FROM docker.io/traefik:v3.8

# Let's Encrypt certificates are stored here (a volume in compose).
# Traefik refuses an acme.json that others can read.
RUN mkdir -p /etc/traefik/acme \
    && touch /etc/traefik/acme/acme.json \
    && chmod 600 /etc/traefik/acme/acme.json

COPY ./compose/production/traefik/dynamic.yml /etc/traefik/dynamic.yml
