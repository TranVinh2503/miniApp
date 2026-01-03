#!/bin/sh
set -e

APP_DIR=/usr/share/nginx/html
API_BASE_URL="${API_BASE_URL:-}"

cat > "$APP_DIR/config.js" <<EOF
window.__APP_CONFIG__ = {
  BASE_URL: "${API_BASE_URL}"
};
EOF

exec nginx -g 'daemon off;'
