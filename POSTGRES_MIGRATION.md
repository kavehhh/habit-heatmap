# Postgres Migration Guide

This guide explains how to migrate from SQLite (development) to PostgreSQL (production).

## Prerequisites

- PostgreSQL database (local or hosted)
- Database connection string
- Prisma CLI installed

## Step 1: Update Prisma Schema

Edit `prisma/schema.prisma` and change the datasource:

```prisma
datasource db {
  provider = "postgresql"
  url      = env("DATABASE_URL")
}
```

## Step 2: Update Environment Variables

Update your `.env` file with your PostgreSQL connection string:

```env
DATABASE_URL="postgresql://username:password@localhost:5432/habit_heatmap?schema=public"
```

For hosted databases (e.g., Supabase, Railway, Neon):

```env
DATABASE_URL="postgresql://user:password@host:5432/dbname?sslmode=require"
```

## Step 3: Create Migration

Generate a migration from your existing schema:

```bash
npx prisma migrate dev --name init
```

This will:
- Create a new migration file in `prisma/migrations/`
- Apply the migration to your database
- Generate the Prisma Client

## Step 4: Verify Migration

Check that all tables were created:

```bash
npx prisma studio
```

Or connect to your database and verify:

```sql
SELECT table_name 
FROM information_schema.tables 
WHERE table_schema = 'public';
```

You should see:
- `Habit`
- `HabitEntry`
- `HabitStats`
- `_prisma_migrations`

## Step 5: Migrate Existing Data (Optional)

If you have existing SQLite data you want to migrate:

### Option A: Export/Import with Prisma

1. Export data from SQLite:
```bash
# Use Prisma Studio or a SQLite tool to export data
```

2. Import to PostgreSQL:
```bash
# Use Prisma Studio or psql to import data
```

### Option B: Manual SQL Migration

1. Export SQLite data to CSV or SQL
2. Transform data format if needed
3. Import into PostgreSQL using `psql` or a database tool

## Step 6: Update Application

No code changes are needed! The Prisma Client abstracts the database differences.

However, you may want to:

1. **Update connection pooling** for production:
```typescript
// lib/db.ts
export const prisma = new PrismaClient({
  log: process.env.NODE_ENV === 'development' ? ['query', 'error', 'warn'] : ['error'],
  datasources: {
    db: {
      url: process.env.DATABASE_URL,
    },
  },
})
```

2. **Add connection pooling** (recommended for serverless):
   - Use a connection pooler like PgBouncer
   - Or use Prisma's connection pooling (built-in for some providers)

## Step 7: Deploy

When deploying to production:

1. Set `DATABASE_URL` in your hosting environment variables
2. Run migrations during deployment:
```bash
npx prisma migrate deploy
```

3. Generate Prisma Client:
```bash
npx prisma generate
```

## Common Issues

### SSL Connection Required

If your database requires SSL:

```env
DATABASE_URL="postgresql://user:password@host:5432/dbname?sslmode=require"
```

### Connection Pooling

For serverless environments (Vercel, Netlify), use a connection pooler:

```env
# Example with Supabase
DATABASE_URL="postgresql://user:password@host:5432/dbname?pgbouncer=true&connection_limit=1"
```

### Migration Conflicts

If you have migration conflicts:

```bash
# Reset migrations (WARNING: This will drop all data)
npx prisma migrate reset

# Or manually resolve conflicts
npx prisma migrate resolve --applied <migration_name>
```

## Recommended Hosting Providers

- **Supabase**: Free tier, easy setup, built-in connection pooling
- **Railway**: Simple deployment, automatic SSL
- **Neon**: Serverless Postgres, great for Next.js
- **Vercel Postgres**: Integrated with Vercel deployments
- **AWS RDS**: Enterprise-grade, more configuration needed

## Rollback to SQLite

If you need to switch back to SQLite:

1. Update `prisma/schema.prisma`:
```prisma
datasource db {
  provider = "sqlite"
  url      = env("DATABASE_URL")
}
```

2. Update `.env`:
```env
DATABASE_URL="file:./dev.db"
```

3. Run:
```bash
npx prisma migrate dev --name switch_to_sqlite
```

## Next Steps

- Set up automated backups
- Configure connection pooling for production
- Monitor database performance
- Set up database migrations in CI/CD
