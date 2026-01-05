# Environment Setup

Create a `.env` file in the root directory with the following content:

```
DATABASE_URL="file:./dev.db"
```

For production with Postgres, use:

```
DATABASE_URL="postgresql://user:password@localhost:5432/habit_heatmap?schema=public"
```

The `.env` file is gitignored and should not be committed to version control.
