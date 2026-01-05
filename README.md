# Habit Heatmap

A beautiful web application for tracking habits with GitHub-style heatmap visualizations. Build consistency by tracking your daily habits and viewing your progress over time.

## Features

- ✅ **Create and manage habits** - Add custom habits with personalized colors
- ✅ **Daily tracking** - Mark habits as complete with a simple toggle
- ✅ **GitHub-style heatmap** - Visualize your consistency over the last 365 days with interactive tooltips
- ✅ **Statistics tracking** - View current streak, best streak, and 30-day completion rate
- ✅ **Background job** - Automated daily stats recomputation with manual trigger
- ✅ **Archive habits** - Hide habits without deleting them
- ✅ **Auto-updating stats** - Stats automatically recompute when you toggle entries

## Tech Stack

- **Framework**: Next.js 14 (App Router) with TypeScript
- **Styling**: Tailwind CSS + shadcn/ui components
- **Database**: SQLite (local dev) with Prisma ORM
- **Validation**: Zod schemas
- **Deployment Ready**: Structured for easy Postgres migration

## Prerequisites

- Node.js 18+ and npm/yarn/pnpm
- Git

## Setup Instructions

### 1. Clone and Install Dependencies

```bash
cd habit-heatmap
npm install
```

**Note:** If you encounter any errors, see [TROUBLESHOOTING.md](./TROUBLESHOOTING.md) for common solutions.

### 2. Set Up Environment Variables

Create a `.env` file in the root directory:

```bash
cp .env.example .env
```

The default `.env` file contains:
```
DATABASE_URL="file:./dev.db"
```

For production with Postgres, update to:
```
DATABASE_URL="postgresql://user:password@localhost:5432/habit_heatmap?schema=public"
```

### 3. Set Up Database

Generate Prisma client and create the database:

```bash
npm run db:generate
npm run db:push
```

This will:
- Generate the Prisma Client
- Create the SQLite database file (`dev.db`) if it doesn't exist
- Create all tables based on the Prisma schema

### 4. Run Development Server

```bash
npm run dev
```

Open [http://localhost:3000](http://localhost:3000) in your browser.

## Database Migrations

### Initial Setup

The project uses Prisma's `db push` for development, which syncs your schema to the database without creating migration files. This is perfect for rapid development.

### For Production (Postgres)

See [POSTGRES_MIGRATION.md](./POSTGRES_MIGRATION.md) for detailed instructions on migrating to PostgreSQL.

Quick steps:
1. Update `prisma/schema.prisma` to use `postgresql` provider
2. Update `.env` with your Postgres connection string
3. Run `npx prisma migrate dev --name init`
4. Generate Prisma client: `npm run db:generate`

## Project Structure

```
habit-heatmap/
├── app/                    # Next.js App Router pages
│   ├── page.tsx           # Dashboard (home)
│   ├── habits/            # Habit routes
│   └── api/               # API routes
├── components/            # React components
│   ├── ui/               # shadcn/ui components
│   └── ...               # Custom components
├── lib/                   # Utilities
│   ├── db.ts             # Prisma client
│   ├── validations.ts    # Zod schemas
│   └── algorithms.ts     # Streak/heatmap calculations
├── server-actions/        # Next.js server actions
├── prisma/                # Prisma schema and migrations
└── public/                # Static assets
```

## Available Scripts

- `npm run dev` - Start development server
- `npm run build` - Build for production
- `npm run start` - Start production server
- `npm run lint` - Run ESLint
- `npm run db:push` - Push schema changes to database (dev)
- `npm run db:generate` - Generate Prisma Client
- `npm run db:studio` - Open Prisma Studio (database GUI)

## Background Job (Cron Route)

The app includes a background job endpoint that recomputes statistics for all active habits. This can be:

1. **Triggered manually** - Click "Recompute Stats" button on the dashboard
2. **Scheduled via cron** - Set up a cron job to call the endpoint daily

### Manual Trigger

Visit the dashboard and click the "Recompute Stats" button, or make a POST request to:
```
POST /api/cron/recompute-stats
```

### Automated Cron Setup

For production, you can set up a cron job or use a service like:
- **Vercel Cron** (if deploying to Vercel)
- **GitHub Actions** (scheduled workflows)
- **External cron service** (cron-job.org, EasyCron, etc.)

Example cron job (runs daily at 2 AM):
```bash
0 2 * * * curl -X POST https://your-domain.com/api/cron/recompute-stats
```

### Vercel Cron Configuration

If deploying to Vercel, create `vercel.json`:

```json
{
  "crons": [
    {
      "path": "/api/cron/recompute-stats",
      "schedule": "0 2 * * *"
    }
  ]
}
```

## Development Phases

### ✅ Phase 1: CRUD + Toggle (Complete)
- Create, read, update, delete habits
- Toggle habit completion for today
- Basic dashboard and habit detail pages

### ✅ Phase 2: Heatmap (Complete)
- GitHub-style calendar visualization
- 365-day heatmap display
- Color intensity based on completion
- Interactive tooltips with date and completion status
- Month and day-of-week labels
- Responsive design with horizontal scroll

### ✅ Phase 3: Stats + Background Job (Complete)
- Current streak calculation (consecutive days from today/yesterday)
- Best streak calculation (longest consecutive period)
- 30-day completion rate calculation
- Automatic stats computation when entries are toggled
- Manual "Recompute Stats" button on dashboard
- Background job endpoint for scheduled recomputation
- Stats displayed on dashboard and habit detail pages

### ✅ Phase 4: Polish (Complete)
- Loading states with spinners for all async operations
- Optimistic updates for instant UI feedback
- Enhanced form validation with error messages
- Notes functionality for habit entries
- Improved responsive design for mobile devices
- Toast notifications for user feedback
- Smooth animations and transitions
- Postgres migration documentation

### ⬜ Phase 3: Stats + Background Job
- Streak calculations (current & best)
- 30-day completion rate
- Automated stats recomputation
- Stats display on dashboard

### ⬜ Phase 4: Polish
- Loading states and error handling
- Optimistic updates
- Form validation
- Notes on entries
- Responsive design improvements

## Database Schema

### Habit
- `id` - Unique identifier
- `name` - Habit name
- `color` - Hex color code
- `isArchived` - Archive status
- `createdAt`, `updatedAt` - Timestamps

### HabitEntry
- `id` - Unique identifier
- `habitId` - Foreign key to Habit
- `date` - Date in YYYY-MM-DD format
- `completed` - Completion status
- `note` - Optional note
- Unique constraint on `(habitId, date)`

### HabitStats (Cached)
- `id` - Unique identifier
- `habitId` - Foreign key to Habit (unique)
- `currentStreak` - Current consecutive days
- `bestStreak` - Best consecutive days
- `completionRate30d` - Completion rate (0.0 to 1.0)
- `lastComputedAt` - Last computation timestamp

## Future Enhancements

- 🔐 Multi-user authentication
- 📱 Mobile app
- 🔔 Reminders and notifications
- 📊 Advanced analytics
- 📤 Data export
- 🌙 Dark mode
- 🎯 Habit templates

## Contributing

This is a personal project, but suggestions and improvements are welcome!

## License

MIT
