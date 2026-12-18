# Database & Media Backup Guidance

## 1. Automated PostgreSQL Backups
- **Managed PostgreSQL (Supabase / RDS)**: Enable daily automated snapshots and Point-in-Time Recovery (PITR).
- **Self-Hosted Daily Logical Backup (`pg_dump`)**:
```bash
pg_dump "$DATABASE_URL" --format=custom --compress=9 --file="pst_backup_$(date +%Y%m%d_%H%M%S).dump"
```
Store encrypted `.dump` files in off-site object storage (S3/GCS/Backblaze) with 30-day retention.

## 2. Restoring from Backup
```bash
pg_restore --clean --if-exists --no-owner --dbname="$DATABASE_URL" pst_backup_YYYYMMDD_HHMMSS.dump
```

## 3. Media Storage Backups
- **Cloudinary**: Enable Cloudinary Auto-Backup to S3/GCS in Cloudinary Console.
- **Supabase Storage**: Schedule periodic bucket sync (`rclone` / S3-compatible endpoint) alongside database backups so `media_assets.storage_key` references stay consistent.

## 4. Quarterly Recovery Drill
Restore the latest backup to a staging PostgreSQL instance quarterly and run `npm run test:e2e` to confirm data and login integrity.
