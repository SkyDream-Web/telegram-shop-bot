# Post-Deploy Checklist: RLS + SECURITY DEFINER

## Pre-deploy (before migration)

- [ ] 1. Back up database
  ```bash
  pg_dump -Fc your_database > backup_$(date +%Y%m%d_%H%M%S).dump
  ```

- [ ] 2. Get service_role key from Supabase Dashboard
  - Go to Settings > API > service_role (secret)
  - Copy the key

- [ ] 3. Add to .env
  ```
  SUPABASE_SERVICE_ROLE_KEY=eyJ...
  ```

- [ ] 4. Update supabase.ts
  ```typescript
  // Change from:
  createClient(env.supabaseUrl, env.supabaseAnonKey);
  // To:
  createClient(env.supabaseUrl, env.supabaseServiceRoleKey, { auth: { persistSession: false } });
  ```

- [ ] 5. Verify TypeScript compiles
  ```bash
  npx tsc --noEmit
  ```

- [ ] 6. Verify tests pass
  ```bash
  npx vitest run
  ```

## Deploy migration

- [ ] 7. Apply migration to production
  ```bash
  psql $DATABASE_URL < database/migrations/006_enable_rls_security_definer.sql
  ```

- [ ] 8. Verify RLS is enabled
  ```sql
  SELECT relname, relrowsecurity
  FROM pg_class
  WHERE relnamespace = 'public'::regnamespace AND relkind = 'r'
  ORDER BY relname;
  -- All should show relrowsecurity = 't'
  ```

- [ ] 9. Verify function is SECURITY DEFINER
  ```sql
  SELECT proname, prosecdef
  FROM pg_proc
  WHERE proname = 'create_order_atomic';
  -- Should show prosecdef = 't'
  ```

- [ ] 10. Verify anon cannot read PII tables
  ```sql
  -- Should return 0 rows or error
  SET ROLE anon;
  SELECT count(*) FROM users;
  RESET ROLE;
  ```

- [ ] 11. Verify anon CAN read public tables
  ```sql
  SET ROLE anon;
  SELECT count(*) FROM products;
  SELECT count(*) FROM categories;
  RESET ROLE;
  ```

## Deploy application

- [ ] 12. Commit changes
  ```bash
  git add -A
  git commit -m "security: enable RLS + SECURITY DEFINER for create_order_atomic"
  ```

- [ ] 13. Push to remote
  ```bash
  git push origin main
  ```

- [ ] 14. Deploy to hosting (Railway/Fly.io/etc.)

- [ ] 15. Verify deployment logs (no startup errors)

## Post-deploy verification

- [ ] 16. Smoke test: bot responds to /start
- [ ] 17. Smoke test: catalog shows products
- [ ] 18. Smoke test: add item to cart
- [ ] 19. Smoke test: complete checkout
- [ ] 20. Verify order in database
- [ ] 21. Verify stock decremented
- [ ] 22. Verify manager notification received

## Monitoring (first 24 hours)

- [ ] 23. Check application logs for errors
- [ ] 24. Check Supabase logs for permission denied errors
- [ ] 25. Monitor order creation rate (should be same as before)

## Rollback procedure (if needed)

If any step fails:
```bash
# 1. Rollback database migration
psql $DATABASE_URL < database/migrations/006_rollback_rls_security_definer.sql

# 2. Revert supabase.ts to use anon key
# 3. Redeploy previous version
```

## Success criteria

- [ ] All tables have RLS enabled (relrowsecurity = 't')
- [ ] create_order_atomic is SECURITY DEFINER
- [ ] Bot can read/write all tables (via service_role)
- [ ] Anon can only read: products, categories, tags, product_tags
- [ ] Anon cannot read: users, orders, addresses, managers, carts, etc.
- [ ] Checkout flow works end-to-end
- [ ] No errors in application logs
