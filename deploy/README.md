# Deploying Margin

Margin runs as its own service next to anything else on the server. Nothing existing is edited.

1. Read-only check: `bash deploy/inspect.sh`
2. Files: app in `/opt/margin` (read-only to the service), data in `/var/lib/margin`, system user `margin`
3. Service: copy `margin.service` to `/etc/systemd/system/`, then `systemctl daemon-reload && systemctl enable --now margin`
4. Web server: add `apache-margin.conf` or `nginx-margin.conf` as a new site, run `apache2ctl configtest` or `nginx -t`, then a graceful reload (never a restart)
5. HTTPS: `certbot --apache -d margin.sbbm.co.uk` or `certbot --nginx -d margin.sbbm.co.uk` (this domain only)
6. Accounts: `sudo -u margin env DATA_DIR=/var/lib/margin node /opt/margin/server/manage.js add <username> "<Name>"`

Undo: `systemctl disable --now margin`, remove the site file and reload the web server, delete `/opt/margin` and `/var/lib/margin`.
