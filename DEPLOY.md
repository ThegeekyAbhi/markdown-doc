# Hosting our Docmost on a VM

This is a customised build of [Docmost](https://docmost.com) (open-source wiki/docs). It runs as
one Docker Compose stack: **Docmost + Postgres 18 + Redis 8 + Caddy** (automatic HTTPS).
Everything is driven by one script: `deploy/docmost.sh`.

Written for both people and AI agents: follow the sections in order. Steps marked
**⚠️ REQUIRED** must not be skipped.

---

## 0. TL;DR (experienced operator)

```bash
# On a fresh Ubuntu 24.04 VM, DNS for docs.example.com already pointing at it, ports 80/443 open:
curl -fsSL https://get.docker.com | sudo sh
sudo git clone https://github.com/ThegeekyAbhi/markdown-doc.git /opt/docmost
cd /opt/docmost/deploy
sudo ./docmost.sh setup https://docs.example.com /data/docmost
sudo ./docmost.sh start          # first build takes 5–10 min
# → open https://docs.example.com IMMEDIATELY and create the owner account
# → copy deploy/.env into the team password manager
# → add the nightly backup cron (section 6)
```

---

## 1. What's different from upstream Docmost

| Change | Why it matters for hosting |
|---|---|
| **No email/SMTP needed.** Admins add people with **Add members → Create account** (email + password, random password generator) or create an **invite link** and send it themselves. | Don't configure `MAIL_*`. Invite emails are never sent. |
| **Admin password reset**: Settings → Members → ⋯ → **Reset password**. Logs the member out everywhere. | This is the "forgot password" flow. There is no self-service reset email. |
| Restyled UI (Tailwind 4 + shadcn alongside Mantine), new sidebar/top bar, comments, dark mode. | Nothing to configure. |
| Files are stored on **local disk** (`STORAGE_DRIVER=local`), not S3. | The data disk *is* the storage. Back it up (section 6). |

---

## 2. ⚠️ REQUIRED before you start

1. **The code you deploy must be pushed.** The VM builds the image from the git repo, so
   uncommitted local changes are *not* deployed. Check with `git status` on your laptop before
   deploying.
2. **A VM** (any cloud):

   | | Minimum | Recommended (team of ~5–20) |
   |---|---|---|
   | CPU | 2 vCPU | 2–4 vCPU |
   | RAM | 2 GB **+ 4 GB swap** (the image build needs ~3–4 GB) | 4 GB (+2 GB swap) |
   | OS disk | 20 GB | 30 GB |
   | Data disk | 20 GB | 50 GB+, separate volume, snapshots on |
   | OS | Ubuntu 22.04/24.04 LTS (Debian 12 also fine) | |

3. **A domain name** (e.g. `docs.example.com`) with an **A record → the VM's public IP**, set up
   **before** `start`. Caddy needs it to get the HTTPS certificate. Without HTTPS, passwords travel
   in clear text. See section 8 for IP-only/VPN setups.
4. **Firewall / security group:** inbound **22** (SSH, ideally only from your IP), **80** and
   **443**. Nothing else; Docmost's port 3000 is bound to localhost only.
5. **Access to the repo from the VM.** If the GitHub repo is **private**, the VM needs a
   read-only **deploy key** (GitHub → repo → Settings → Deploy keys) or a fine-grained token.
   Clone with plain `git clone`, **not** `--recursive`: the `apps/server/src/ee` submodule is
   upstream's private enterprise code. It is not needed and the build works without it.

---

## 3. Prepare the VM (once)

```bash
# Updates + automatic security updates
sudo apt update && sudo apt -y upgrade
sudo apt -y install git unattended-upgrades
sudo dpkg-reconfigure -plow unattended-upgrades   # answer "Yes"

# Docker (official script; installs docker + compose plugin)
curl -fsSL https://get.docker.com | sudo sh
docker compose version     # must print v2.x

# Swap (needed on ≤2 GB RAM machines, harmless otherwise)
sudo fallocate -l 4G /swapfile && sudo chmod 600 /swapfile
sudo mkswap /swapfile && sudo swapon /swapfile
echo '/swapfile none swap sw 0 0' | sudo tee -a /etc/fstab

# Data disk: format & mount at /data (skip if your provider mounted it already).
# Find the device with `lsblk` (e.g. /dev/sdb). ⚠️ mkfs ERASES that disk.
sudo mkfs.ext4 /dev/sdb
sudo mkdir -p /data
echo "UUID=$(sudo blkid -s UUID -o value /dev/sdb) /data ext4 defaults,nofail 0 2" | sudo tee -a /etc/fstab
sudo mount -a && df -h /data

# Optional host firewall (cloud security groups are usually enough)
sudo ufw allow OpenSSH && sudo ufw allow 80,443/tcp && sudo ufw --force enable
```

> Docker-published ports bypass `ufw`. That's fine here: only Caddy publishes 80/443, and
> Docmost's 3000 is bound to `127.0.0.1`.

---

## 4. Install & start

```bash
sudo git clone https://github.com/ThegeekyAbhi/markdown-doc.git /opt/docmost
cd /opt/docmost/deploy

# One-time config: writes deploy/.env with freshly generated secrets.
#   arg 1 = public URL (https:// → Caddy + automatic TLS)
#   arg 2 = where ALL data lives (put it on the data disk)
sudo ./docmost.sh setup https://docs.example.com /data/docmost

# Build the image and start everything (first build: 5–10 min)
sudo ./docmost.sh start
sudo ./docmost.sh logs        # wait for "Nest application successfully started" (Ctrl-C to exit)
```

Verify:
```bash
curl -fsS http://127.0.0.1:3000/api/health && echo OK     # app is up
curl -fsSI https://docs.example.com | head -1              # HTTPS works (HTTP/2 200)
sudo ./docmost.sh status                                   # 3–4 containers "Up"/"healthy"
```

### ⚠️ REQUIRED right after the first start

1. **Open the URL immediately and create the owner account + workspace.** Until the first
   workspace exists, *anyone* who reaches the URL can create it and become owner. After that,
   the setup page is closed.
2. **Save `deploy/.env` in the team password manager.** It holds `APP_SECRET` and `DB_PASSWORD`.
   Without them a backup cannot be fully restored, and changing `APP_SECRET` logs everyone out.
   ```bash
   sudo cat /opt/docmost/deploy/.env
   ```
3. **Set up backups** (section 6). Don't wait until there's content.

---

## 5. Adding people (no email involved)

- **Create account (recommended):** top-left workspace menu or sidebar → **Add members** →
  *Create account* → name, email, role (a random password is pre-filled) → **Create member** →
  **Copy all** → send the login details over Slack/WhatsApp. Members change their password in
  **Settings → Account**.
- **Invite link:** Add members → *Invite link* → **Create invite** → Settings → Members →
  *Pending* → ⋯ → **Copy link** → send it. They choose their own password.
- **Forgot password:** Settings → Members → ⋯ → **Reset password** → Generate → copy → send.
- **Roles:** Owner (one; can delete the workspace) · Admin (manage members/settings) · Member.
- **Remove:** ⋯ → Deactivate (reversible) or Delete.

---

## 6. Backups ⚠️ REQUIRED

`./docmost.sh backup` writes a DB dump plus an uploads archive to `deploy/backups/` and keeps 14 days.

```bash
sudo crontab -e
# add (03:00 every night):
0 3 * * * /opt/docmost/deploy/docmost.sh backup >> /var/log/docmost-backup.log 2>&1
```

A backup on the same VM is **not** enough. Also do both of these:
- **Copy backups off the VM** nightly, e.g. with [rclone](https://rclone.org) to S3/R2/B2/Google
  Drive:
  `30 3 * * * rclone copy /opt/docmost/deploy/backups remote:docmost-backups --max-age 48h`
- **Turn on disk snapshots** for the data disk in your cloud console (daily, keep 7+).

**Test a restore** once (e.g. on a throwaway VM) so you know it works. See section 7.

---

## 7. Day-to-day operations

| Command (run in `/opt/docmost/deploy`, with `sudo`) | What it does |
|---|---|
| `./docmost.sh status` | Container status |
| `./docmost.sh logs` | Follow Docmost logs |
| `./docmost.sh stop` / `start` | Stop / start (data is kept) |
| `./docmost.sh backup` | DB + uploads → `backups/` |
| `./docmost.sh update` | `git pull`, rebuild, restart (DB migrations run automatically) |
| `./docmost.sh restore <db.sql.gz> <files.tgz>` | **Replaces all data** with a backup (asks to confirm) |

**Updating** (always take a backup first):
```bash
sudo ./docmost.sh backup && sudo ./docmost.sh update
```
To pull in new upstream Docmost releases: on your laptop, merge `docmost/docmost` into this repo,
test locally (section 9), push, then run `update` on the VM.

**Move to a new VM / disaster recovery:**
1. Prepare the new VM (section 3) and clone the repo.
2. Copy the **old `deploy/.env`** to `/opt/docmost/deploy/.env`. Don't run `setup`; it would
   generate new secrets. Fix `DATA_DIR` in it if the path changed.
3. `sudo ./docmost.sh start`, wait until healthy, then
   `sudo ./docmost.sh restore backups/db-XXXX.sql.gz backups/files-XXXX.tgz`.
4. Point DNS at the new IP.

**Where things are:**
```
/opt/docmost/deploy/.env        secrets + config (chmod 600)
/opt/docmost/deploy/backups/    nightly backups
$DATA_DIR/storage/              uploaded files & attachments
$DATA_DIR/postgres/             database (all pages)
$DATA_DIR/redis/                cache/queues (safe to lose)
$DATA_DIR/caddy/                TLS certificates
```

---

## 8. Variants

- **No domain, private network / VPN only (e.g. Tailscale):**
  `sudo ./docmost.sh setup http://10.0.0.5:3000 /data/docmost`. Caddy is skipped and port 3000 is
  published on all interfaces (`BIND_ADDRESS=0.0.0.0`). Traffic is **unencrypted**, so only do this
  on a private network, and never open port 3000 to the internet.
- **Already have a reverse proxy (nginx/Traefik):** run `setup` with the public `https://` URL,
  then in `deploy/.env` set `COMPOSE_PROFILES=` (empty) so Caddy doesn't start. Proxy to
  `127.0.0.1:3000`, and **pass WebSocket upgrades** (real-time editing needs them).
- **Bigger uploads:** edit `FILE_UPLOAD_SIZE_LIMIT` in `deploy/.env` (default `100mb`), then `start`.

---

## 9. Trying it locally first (Mac/Linux with Docker Desktop)

```bash
cd deploy
./docmost.sh setup http://localhost:3000
./docmost.sh start               # → http://localhost:3000
# wipe & start over:
docker compose down && rm -rf data .env
```

---

## 10. Troubleshooting

| Symptom | Fix |
|---|---|
| Build killed / `exit code 137` | Out of memory: add swap (section 3) and retry `start`. |
| HTTPS doesn't work, Caddy logs `challenge failed` | DNS A record isn't pointing at the VM yet, or ports 80/443 are blocked. Fix it, then `docker compose restart caddy`. |
| `502` / blank page right after start | Migrations still running; watch `./docmost.sh logs`. |
| Real-time editing / "connecting…" stuck | A proxy in front is dropping WebSockets (only with your own proxy). |
| Uploads fail with permission errors | `sudo chown -R 1000:1000 $DATA_DIR/storage` (`start` does this on Linux). |
| Everyone logged out after a change | `APP_SECRET` changed. Restore the original `.env`. |
| `No deploy/.env yet` | Run `setup` once, or restore your saved `.env`. |

---

## 11. Notes for AI agents

- Run everything from `/opt/docmost/deploy` with `sudo`. Use `./docmost.sh`, not raw
  `docker compose`, except for `docker compose ps/logs/restart <service>`.
- **Never** run `setup` when `deploy/.env` exists (it refuses anyway). **Never** delete
  `$DATA_DIR`, `deploy/.env` or `deploy/backups`. **Never** run `restore` without explicit
  human confirmation; it wipes current data.
- Ask the human for: the domain, confirmation that DNS points at the VM, the data disk device or
  path, repo access if private, and the off-site backup destination.
- After `start`, verify with the commands in section 4. Then tell the human to **create the owner
  account immediately** and to **store `deploy/.env` in a password manager**.
- Don't configure SMTP, S3 or SSO unless asked. This deployment intentionally uses none of them.
- Licence: Docmost is AGPL-3.0. Our modifications must stay available to the people using this
  instance (they are, via this repo).
