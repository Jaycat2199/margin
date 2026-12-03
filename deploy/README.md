# Deploying Margin

Margin runs as its own service next to anything else on the server. Nothing existing is edited.

1. Read-only check: `bash deploy/inspect.sh`
2. Files: app in `/opt/margin` (read-only to the service), data in `/var/lib/margin`, system user `margin`
3. Service: copy `margin.service` to `/etc/systemd/system/`, then `systemctl daemon-reload && systemctl enable --now margin`
4. Web server: add `apache-margin.conf` or `nginx-margin.conf` as a new site, run `apache2ctl configtest` or `nginx -t`, then a graceful reload (never a restart)
5. HTTPS: `certbot --apache -d margin.sbbm.co.uk` or `certbot --nginx -d margin.sbbm.co.uk` (this domain only)
6. Briefing (optional): get a free key at aistudio.google.com (Get API key), then
   `install -d -m 700 /etc/margin && install -m 600 /dev/null /etc/margin/briefing.env` and put `GEMINI_API_KEY=<key>` in that file (on the server only, never in the repo).
   Test with `sudo -u margin env DATA_DIR=/var/lib/margin node /opt/margin/server/briefing.js --dry-run`, then copy `margin-briefing.service` and `margin-briefing.timer` to `/etc/systemd/system/`,
   `systemctl daemon-reload && systemctl enable --now margin-briefing.timer`, and run the first one now with `systemctl start margin-briefing`. Logs: `journalctl -u margin-briefing`
7. Accounts: `sudo -u margin env DATA_DIR=/var/lib/margin node /opt/margin/server/manage.js add <username> "<Name>"`

Undo: `systemctl disable --now margin margin-briefing.timer`, remove the two briefing unit files and `/etc/margin`, remove the site file and reload the web server, delete `/opt/margin` and `/var/lib/margin`.
