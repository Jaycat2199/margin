#!/usr/bin/env bash
# Read-only look at the server before installing Margin. Changes nothing.
echo "== OS ==";            lsb_release -ds 2>/dev/null || head -2 /etc/os-release
echo "== Node / Python =="; node -v 2>/dev/null; python3 -V 2>/dev/null
echo "== Who listens on web ports =="; ss -ltnp 2>/dev/null | awk 'NR==1||/:80 |:443 /'
echo "== All listening ports =="; ss -ltn 2>/dev/null | awk 'NR>1{print $4}' | sort -u
echo "== Apache ==";  systemctl is-active apache2 2>/dev/null; ls /etc/apache2/sites-enabled 2>/dev/null; apache2ctl -M 2>/dev/null | grep -E 'proxy_module|proxy_http|headers|ssl' 
echo "== Nginx ==";   systemctl is-active nginx 2>/dev/null; ls /etc/nginx/sites-enabled 2>/dev/null
echo "== Certbot =="; certbot --version 2>/dev/null; certbot certificates 2>/dev/null | grep -E 'Certificate Name|Domains'
echo "== Running services (node, pm2, smoosh) =="; systemctl list-units --type=service --state=running --no-pager | grep -iE 'node|pm2|smoosh|gunicorn|uvicorn' ; pm2 ls 2>/dev/null | head -20
echo "== Disk / memory =="; df -h / | tail -1; free -h | head -2
echo "== Port 3100 free? =="; ss -ltn | grep -q ':3100 ' && echo "3100 IN USE" || echo "3100 free"
