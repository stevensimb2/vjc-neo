# Prisma Safety Skill

Protect production data and type safety when working with PostgreSQL and Prisma:

1. **No Destructive Commands**: Never run `prisma db push --force-reset`, `prisma migrate reset`, `DROP TABLE`, `TRUNCATE`, or delete production rows without explicit user confirmation.
2. **Always Use Typed Prisma Queries**: Use generated `prisma.<model>` methods and Prisma types (`Prisma.*`) instead of raw SQL strings. Never construct unparameterized queries.
3. **Schema Sync**: After modifying `prisma/schema.prisma`, run `npx prisma generate` to keep types in sync before running `npm run build`.
4. **Handle Secrets Safely**: Use `src/lib/settings.ts` for `isSecret` rows in `Setting` so sensitive tokens remain encrypted with AES-256-GCM.
