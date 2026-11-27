# deploy/

Docker Compose stack + helper script for our Docmost build.

**Full hosting guide (VM setup, HTTPS, backups, updates, recovery): [`../DEPLOY.md`](../DEPLOY.md).**

Quick reference (run here):

```bash
./docmost.sh setup <APP_URL> [DATA_DIR]   # once: writes .env with fresh secrets
./docmost.sh start | stop | status | logs
./docmost.sh backup                        # → backups/
./docmost.sh update                        # git pull + rebuild + restart
./docmost.sh restore <db.sql.gz> <files.tgz>
```

Local try-out: `./docmost.sh setup http://localhost:3000 && ./docmost.sh start` → http://localhost:3000
