# Habit Heatmap - Architecture Overview

## Project Structure

```
habit-heatmap/
├── app/                          # Next.js App Router
│   ├── layout.tsx               # Root layout with providers
│   ├── page.tsx                 # Dashboard (/) - list habits + stats
│   ├── habits/
│   │   ├── new/
│   │   │   └── page.tsx         # Create habit form
│   │   ├── [id]/
│   │   │   ├── page.tsx         # Habit detail with heatmap
│   │   │   └── edit/
│   │   │       └── page.tsx     # Edit/archive habit
│   │   └── layout.tsx           # Habits section layout
│   └── api/
│       └── cron/
│           └── recompute-stats/
│               └── route.ts     # Background job endpoint
├── components/
│   ├── ui/                      # shadcn/ui components
│   ├── habit-card.tsx           # Habit card component for dashboard
│   ├── habit-heatmap.tsx        # GitHub-style heatmap calendar
│   ├── habit-stats.tsx          # Stats display component
│   └── create-habit-form.tsx    # Form for creating habits
├── lib/
│   ├── db.ts                    # Prisma client singleton
│   ├── validations.ts           # Zod schemas
│   ├── utils.ts                 # Utility functions (cn, etc.)
│   └── algorithms.ts            # Streak, completion rate, heatmap logic
├── server-actions/
│   ├── habits.ts                # Server actions for habit CRUD
│   └── entries.ts               # Server actions for habit entries
├── prisma/
│   ├── schema.prisma            # Prisma schema
│   └── migrations/              # Migration files
├── public/                      # Static assets
├── package.json
├── tsconfig.json
├── tailwind.config.ts
├── components.json              # shadcn/ui config
└── README.md
```

## Routes & Pages

### Client Routes (App Router)
- `/` - Dashboard: List all active habits, show stats, mark done today, create habit button, recompute stats button
- `/habits/new` - Create new habit form
- `/habits/[id]` - Habit detail: Heatmap (365 days), stats panel, recent entries list
- `/habits/[id]/edit` - Edit habit (name, color, archive/restore)

### API Routes
- `/api/cron/recompute-stats` - POST endpoint for background job (can be called manually or by cron)

## Server Actions vs Route Handlers

**Server Actions** (for mutations and data fetching):
- `createHabit()` - Create new habit
- `updateHabit()` - Update habit name, color, archive status
- `deleteHabit()` - Soft delete (archive) or hard delete
- `toggleHabitEntry()` - Mark habit done/undone for today
- `getHabits()` - Fetch all active habits with stats
- `getHabitById()` - Fetch single habit with entries and stats
- `getHabitHeatmapData()` - Fetch entries for last 365 days

**Route Handlers** (for background jobs):
- `/api/cron/recompute-stats` - Recompute all HabitStats for active habits

## Prisma Schema

```prisma
generator client {
  provider = "prisma-client-js"
}

datasource db {
  provider = "sqlite"
  url      = env("DATABASE_URL")
}

model Habit {
  id          String       @id @default(cuid())
  name        String
  color       String       @default("#3b82f6") // Tailwind blue-500 default
  isArchived  Boolean      @default(false)
  createdAt   DateTime     @default(now())
  updatedAt   DateTime     @updatedAt
  entries     HabitEntry[]
  stats       HabitStats?
  
  @@index([isArchived])
}

model HabitEntry {
  id          String   @id @default(cuid())
  habitId     String
  date        String   // YYYY-MM-DD format
  completed   Boolean  @default(false)
  note        String?
  createdAt   DateTime @default(now())
  updatedAt   DateTime @updatedAt
  habit       Habit    @relation(fields: [habitId], references: [id], onDelete: Cascade)
  
  @@unique([habitId, date])
  @@index([habitId, date])
  @@index([date])
}

model HabitStats {
  id                String   @id @default(cuid())
  habitId           String   @unique
  currentStreak     Int      @default(0)
  bestStreak        Int      @default(0)
  completionRate30d Float    @default(0.0) // 0.0 to 1.0
  lastComputedAt    DateTime @default(now())
  habit             Habit    @relation(fields: [habitId], references: [id], onDelete: Cascade)
  
  @@index([habitId])
}
```

## Algorithms

### 1. Current Streak Calculation
```typescript
function calculateCurrentStreak(entries: HabitEntry[]): number {
  // Sort entries by date descending (most recent first)
  const sorted = entries
    .filter(e => e.completed)
    .sort((a, b) => b.date.localeCompare(a.date));
  
  if (sorted.length === 0) return 0;
  
  // Check if streak includes today or yesterday
  const today = new Date().toISOString().split('T')[0];
  const yesterday = new Date(Date.now() - 86400000).toISOString().split('T')[0];
  
  let streak = 0;
  let expectedDate = today;
  
  // If most recent entry is today or yesterday, start counting
  if (sorted[0].date === today || sorted[0].date === yesterday) {
    for (const entry of sorted) {
      if (entry.date === expectedDate || entry.date === yesterday) {
        streak++;
        expectedDate = getPreviousDay(entry.date);
      } else {
        break;
      }
    }
  }
  
  return streak;
}
```

### 2. Best Streak Calculation
```typescript
function calculateBestStreak(entries: HabitEntry[]): number {
  const sorted = entries
    .filter(e => e.completed)
    .sort((a, b) => a.date.localeCompare(b.date)); // Ascending
  
  if (sorted.length === 0) return 0;
  
  let maxStreak = 0;
  let currentStreak = 1;
  
  for (let i = 1; i < sorted.length; i++) {
    const prevDate = new Date(sorted[i - 1].date);
    const currDate = new Date(sorted[i].date);
    const daysDiff = Math.floor((currDate.getTime() - prevDate.getTime()) / (1000 * 60 * 60 * 24));
    
    if (daysDiff === 1) {
      currentStreak++;
    } else {
      maxStreak = Math.max(maxStreak, currentStreak);
      currentStreak = 1;
    }
  }
  
  return Math.max(maxStreak, currentStreak);
}
```

### 3. 30-Day Completion Rate
```typescript
function calculateCompletionRate30d(entries: HabitEntry[]): number {
  const today = new Date();
  const thirtyDaysAgo = new Date(today);
  thirtyDaysAgo.setDate(today.getDate() - 30);
  
  const dateStr = thirtyDaysAgo.toISOString().split('T')[0];
  const todayStr = today.toISOString().split('T')[0];
  
  const relevantEntries = entries.filter(
    e => e.date >= dateStr && e.date <= todayStr
  );
  
  const completedCount = relevantEntries.filter(e => e.completed).length;
  const totalDays = 30; // Fixed 30-day window
  
  return completedCount / totalDays;
}
```

### 4. Heatmap Data Shaping (365 days)
```typescript
function generateHeatmapData(entries: HabitEntry[]): HeatmapDay[] {
  const today = new Date();
  const data: HeatmapDay[] = [];
  
  // Generate last 365 days
  for (let i = 364; i >= 0; i--) {
    const date = new Date(today);
    date.setDate(today.getDate() - i);
    const dateStr = date.toISOString().split('T')[0];
    
    const entry = entries.find(e => e.date === dateStr);
    
    data.push({
      date: dateStr,
      completed: entry?.completed ?? false,
      count: entry?.completed ? 1 : 0, // For intensity levels if needed
    });
  }
  
  return data;
}
```

## Implementation Phases

### ✅ Phase 1: CRUD + Toggle (Current)
- [x] Set up Next.js project with TypeScript, Tailwind, shadcn/ui
- [x] Set up Prisma with SQLite
- [x] Create Prisma schema and run migrations
- [x] Implement server actions for habit CRUD
- [x] Implement toggle habit entry for today
- [x] Create dashboard page with habit list
- [x] Create habit creation form
- [x] Create habit detail page (basic, no heatmap yet)
- [x] Create habit edit page

### ✅ Phase 2: Heatmap (Complete)
- [x] Implement heatmap component (GitHub-style calendar)
- [x] Add heatmap to habit detail page
- [x] Style heatmap with color intensity based on completion
- [x] Add tooltip showing date and completion status
- [x] Add month labels and day-of-week labels
- [x] Make heatmap responsive with horizontal scroll

### ✅ Phase 3: Stats + Background Job (Complete)
- [x] Implement streak calculation algorithms
- [x] Implement 30-day completion rate calculation
- [x] Create HabitStats model and migration
- [x] Implement stats recomputation logic
- [x] Create `/api/cron/recompute-stats` route handler
- [x] Add "Recompute stats now" button to dashboard
- [x] Display stats on dashboard and habit detail pages
- [x] Automatic stats computation when entries are toggled
- [x] Stats initialization when habits are created

### ✅ Phase 4: Polish (Complete)
- [x] Add loading states and error handling
- [x] Add optimistic updates for better UX
- [x] Add form validation with Zod and client-side validation
- [x] Add notes functionality to entries
- [x] Add recent entries list to habit detail page (with notes)
- [x] Improve responsive design for mobile devices
- [x] Add animations and transitions (loading spinners, hover effects)
- [x] Document Postgres migration steps
- [x] Add toast notifications for user feedback
- [x] Improve error messages and user feedback

## Future Enhancements (Post-v1)
- Authentication system (multi-user support)
- Habit templates
- Reminders/notifications
- Export data
- Dark mode toggle
- Mobile app
