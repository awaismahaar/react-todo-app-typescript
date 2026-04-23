import type { Priority, Todo } from "../types";

const MOCK_TODOS: Todo[] = [
  {
    id: 1,
    text: "Design new landing page wireframes",
    completed: false,
    priority: "high",
    category: "Work",
  },
  {
    id: 2,
    text: "Buy groceries for the week",
    completed: true,
    priority: "medium",
    category: "Personal",
  },
  {
    id: 3,
    text: "Read 'Atomic Habits' chapter 4",
    completed: false,
    priority: "low",
    category: "Learning",
  },
  {
    id: 4,
    text: "Fix authentication bug in dashboard",
    completed: false,
    priority: "high",
    category: "Work",
  },
  {
    id: 5,
    text: "Morning run — 5km",
    completed: true,
    priority: "medium",
    category: "Health",
  },
];

const CATEGORIES: string[] = [
  "Work",
  "Personal",
  "Learning",
  "Health",
  "Other",
];

const PRIORITY_CONFIG: Record<
  Priority,
  { label: string; dot: string; badge: string }
> = {
  high: {
    label: "High",
    dot: "bg-rose-500",
    badge: "bg-rose-50 text-rose-600 border border-rose-200",
  },
  medium: {
    label: "Med",
    dot: "bg-amber-400",
    badge: "bg-amber-50 text-amber-600 border border-amber-200",
  },
  low: {
    label: "Low",
    dot: "bg-emerald-400",
    badge: "bg-emerald-50 text-emerald-600 border border-emerald-200",
  },
};

const CATEGORY_COLORS: Record<string, string> = {
  Work: "bg-violet-100 text-violet-700",
  Personal: "bg-sky-100 text-sky-700",
  Learning: "bg-orange-100 text-orange-700",
  Health: "bg-teal-100 text-teal-700",
  Other: "bg-slate-100 text-slate-600",
};

export { MOCK_TODOS, PRIORITY_CONFIG, CATEGORY_COLORS, CATEGORIES };
