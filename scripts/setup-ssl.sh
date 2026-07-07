#!/bin/bash
# IMS Platform - SSL Certificate Setup with Let's Encrypt
# Run this on the production server with a registered domain

set -euo pipefail

DOMAIN="${1:-}"  # First argument: your domain (e.g., ims.yourcompany.com)
EMAIL="${2:-admin@${DOMAIN}}"  # Second argument: email for Let's Encrypt

if [ -z "$DOMAIN" ]; then
  echo "Usage: $0 <domain> [email]"
  echo "Example: $0 ims.yourcompany.com admin@yourcompany.com"
  exit 1
fi

echo "=== Setting up SSL for $DOMAIN ==="

# 1. Install certbot
if command -v apt-get &>/dev/null; then
  sudo apt-get update
  sudo apt-get install -y certbot
elif command -v yum &>/dev/null; then
  sudo yum install -y certbot
else
  echo "WARNING: Please install certbot manually for your OS"
fi

# 2. Obtain certificate (standalone mode - temporarily stops nginx)
sudo certbot certonly --standalone \
  -d "$DOMAIN" \
  --email "$EMAIL" \
  --agree-tos \
  --non-interactive

# 3. Copy certificates to the nginx ssl directory
CERT_DIR="/etc/letsencrypt/live/$DOMAIN"
sudo mkdir -p ./docker/ssl
sudo cp "$CERT_DIR/fullchain.pem" ./docker/ssl/
sudo cp "$CERT_DIR/privkey.pem" ./docker/ssl/
sudo chown -R "$(whoami)" ./docker/ssl/

# 4. Auto-renewal (runs twice daily via systemd timer)
# certbot installs this automatically, but verify:
if command -v systemctl &>/dev/null; then
  sudo systemctl enable certbot.timer
  sudo systemctl start certbot.timer
fi

echo ""
echo "=== SSL Setup Complete ==="
echo "Certificates: ./docker/ssl/"
echo "Use docker/nginx.ssl.conf (update paths if needed)"
echo "Auto-renewal: certbot.timer is active"
echo ""
echo "Next steps:"
echo "  1. Update nginx.ssl.conf with your domain"
echo "  2. Deploy: docker compose -f docker/docker-compose.prod.yml up -d"
