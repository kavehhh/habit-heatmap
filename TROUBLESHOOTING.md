# Troubleshooting Guide

## Common Errors and Solutions

### Error: Cannot find module '@radix-ui/react-toast'

**Solution:** Install the missing dependency:

```bash
npm install @radix-ui/react-toast
```

Or install all dependencies:

```bash
npm install
```

### Error: Module not found or import errors

**Solution:** Make sure all dependencies are installed:

```bash
npm install
npm run db:generate
```

### Error: Prisma Client not generated

**Solution:** Generate the Prisma Client:

```bash
npm run db:generate
```

### Error: Database connection issues

**Solution:** 
1. Make sure `.env` file exists with `DATABASE_URL`
2. For SQLite: `DATABASE_URL="file:./dev.db"`
3. Run `npm run db:push` to create the database

### Error: TypeScript errors

**Solution:**
1. Make sure all dependencies are installed
2. Restart your TypeScript server in your IDE
3. Run `npm run build` to check for type errors

### Error: Toast component not working

**Solution:**
1. The app uses a custom toast implementation (no external dependencies required)
2. Check that `<Toaster />` is in your root layout (`app/layout.tsx`)
3. Make sure the component is marked with `"use client"` directive
4. If toasts aren't showing, check the browser console for errors

### Error: Build fails

**Solution:**
1. Clear `.next` folder: `rm -rf .next`
2. Clear `node_modules`: `rm -rf node_modules`
3. Reinstall: `npm install`
4. Regenerate Prisma: `npm run db:generate`
5. Try building again: `npm run build`

## Quick Setup Checklist

If you're getting errors, follow these steps:

1. ✅ Install dependencies: `npm install`
2. ✅ Create `.env` file with `DATABASE_URL="file:./dev.db"`
3. ✅ Generate Prisma Client: `npm run db:generate`
4. ✅ Push database schema: `npm run db:push`
5. ✅ Start dev server: `npm run dev`

## Still Having Issues?

1. Check the browser console for specific error messages
2. Check the terminal where `npm run dev` is running
3. Verify all files are saved
4. Try restarting the dev server
