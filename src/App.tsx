import { useEffect, useMemo, useRef, useState } from "react";
import type { DropdownProps, Filter, Priority, Todo } from "./types";
import {
  CATEGORIES,
  CATEGORY_COLORS,
  MOCK_TODOS,
  PRIORITY_CONFIG,
} from "./data";

function Dropdown({ label, open, onToggle, onClose, children }: DropdownProps) {
  const ref = useRef<HTMLDivElement>(null);

  useEffect(() => {
    if (!open) return;
    function handleClick(e: MouseEvent) {
      if (ref.current && !ref.current.contains(e.target as Node)) onClose();
    }
    document.addEventListener("mousedown", handleClick);
    return () => document.removeEventListener("mousedown", handleClick);
  }, [open, onClose]);

  return (
    <div ref={ref} className="relative">
      <button
        onClick={onToggle}
        className="flex items-center gap-1.5 bg-white border border-slate-200 rounded-xl px-3 py-1.5 hover:border-violet-300 transition"
      >
        <span className="text-xs text-slate-600 font-medium">{label}</span>
        <svg
          className="w-3 h-3 text-slate-400"
          fill="none"
          viewBox="0 0 24 24"
          stroke="currentColor"
        >
          <path
            strokeLinecap="round"
            strokeLinejoin="round"
            strokeWidth={2}
            d="M19 9l-7 7-7-7"
          />
        </svg>
      </button>

      {open && (
        <div className="absolute top-full left-0 z-10 mt-1 min-w-full bg-white border border-slate-200 shadow-lg rounded-xl overflow-hidden">
          {children}
        </div>
      )}
    </div>
  );
}

export default function App() {
  const [todos, setTodos] = useState<Todo[]>(MOCK_TODOS);
  const [filter, setFilter] = useState<Filter>("all");
  const [inputValue, setInputValue] = useState("");
  const [searchQuery, setSearchQuery] = useState("");

  const [selectedPriority, setSelectedPriority] = useState<Priority | null>(
    null,
  );
  const [selectedCategory, setSelectedCategory] = useState<string | null>(null);

  const [editingId, setEditingId] = useState<number | null>(null);
  const isEditing = editingId !== null;

  const [priorityBoxOpen, setPriorityBoxOpen] = useState(false);
  const [categoryBoxOpen, setCategoryBoxOpen] = useState(false);

  function handleAddOrUpdate() {
    const trimmed = inputValue.trim();
    if (!trimmed) return;

    if (isEditing) {
      setTodos((prev) =>
        prev.map((t) => (t.id === editingId ? { ...t, text: trimmed } : t)),
      );
      setEditingId(null);
    } else {
      // Generate next ID based on existing todos - Extract all ids using map, find the max, and add 1. If no todos exist, start with 1.
      const nextId =
        todos.length > 0 ? Math.max(...todos.map((t) => t.id)) + 1 : 1;
      setTodos((prev) => [
        ...prev,
        {
          id: nextId,
          text: trimmed,
          completed: false,
          priority: "high",
          category: "Health",
        },
      ]);
    }

    setInputValue("");
  }

  function handleKeyDown(e: React.KeyboardEvent<HTMLInputElement>) {
    if (e.key === "Enter") handleAddOrUpdate();
    if (e.key === "Escape" && isEditing) {
      setEditingId(null);
      setInputValue("");
    }
  }

  function startEditing(id: number) {
    const todo = todos.find((t) => t.id === id);
    if (!todo) return;
    setEditingId(id);
    setInputValue(todo.text);
  }

  function cancelEditing() {
    setEditingId(null);
    setInputValue("");
  }

  function toggleCompleted(id: number) {
    setTodos((prev) =>
      prev.map((t) => (t.id === id ? { ...t, completed: !t.completed } : t)),
    );
  }

  function deleteTodo(id: number) {
    setTodos((prev) => prev.filter((t) => t.id !== id));
  }

  function clearCompleted() {
    setTodos((prev) => prev.filter((t) => !t.completed));
  }

  const filtered = useMemo(() => {
    return todos.filter((t) => {
      if (filter === "active" && t.completed) return false;
      if (filter === "completed" && !t.completed) return false;
      if (selectedPriority && t.priority !== selectedPriority) return false;
      if (selectedCategory && t.category !== selectedCategory) return false;
      if (
        searchQuery &&
        !t.text.toLowerCase().includes(searchQuery.toLowerCase())
      )
        return false;
      return true;
    });
  }, [todos, filter, selectedPriority, selectedCategory, searchQuery]);

  const { completedCount, progress, remainingCount } = useMemo(() => {
    const completed = todos.filter((t) => t.completed).length;
    return {
      completedCount: completed,
      remainingCount: todos.length - completed,
      progress: todos.length ? Math.round((completed / todos.length) * 100) : 0,
      //
    };
  }, [todos]);

  return (
    <div
      className="min-h-screen flex items-center justify-center p-4"
      style={{ fontFamily: "'Georgia', serif" }}
    >
      <div className="w-full max-w-3xl">
        {/* Header */}
        <div className="mb-8">
          <div className="flex items-end justify-between mb-1">
            <h1
              className="text-2xl sm:text-4xl font-bold tracking-tight text-slate-800"
              style={{ letterSpacing: "-0.03em" }}
            >
              My Tasks
            </h1>
            <span className="text-sm text-slate-400 font-light mb-1">
              {new Date().toLocaleDateString("en-US", {
                weekday: "long",
                month: "short",
                day: "numeric",
              })}
            </span>
          </div>

          {/* Progress bar */}
          <div className="mt-4">
            <div className="flex justify-between text-xs text-slate-500 mb-1.5">
              <span>
                {completedCount} of {todos.length} completed
              </span>
              <span className="font-semibold text-violet-600">{progress}%</span>
            </div>
            <div className="h-1.5 bg-slate-200 rounded-full overflow-hidden">
              <div
                className="h-full rounded-full transition-all duration-700 bg-violet-600"
                style={{ width: `${progress}%` }}
              />
            </div>
          </div>
        </div>

        {/* Card */}
        <div className="bg-white rounded-3xl shadow-xl shadow-slate-200/60 overflow-hidden border border-slate-100">
          {/* Input section */}
          <div className="p-5 border-b border-slate-100 bg-slate-50/60">
            <div className="flex flex-wrap items-center gap-2 mb-3">
              <div className="flex-1 relative">
                <svg
                  className="absolute left-3.5 top-1/2 -translate-y-1/2 w-4 h-4 text-slate-400"
                  fill="none"
                  viewBox="0 0 24 24"
                  stroke="currentColor"
                >
                  <path
                    strokeLinecap="round"
                    strokeLinejoin="round"
                    strokeWidth={2}
                    d="M12 4v16m8-8H4"
                  />
                </svg>
                <input
                  type="text"
                  value={inputValue}
                  onChange={(e) => setInputValue(e.target.value)}
                  onKeyDown={handleKeyDown}
                  placeholder={
                    isEditing ? "Edit task… (Esc to cancel)" : "Add a new task…"
                  }
                  className="min-w-58 w-full pl-10 pr-4 py-2.5 bg-white text-sm text-slate-700 placeholder-slate-400 rounded-xl border border-slate-200 focus:outline-none focus:ring-2 focus:ring-violet-300 focus:border-violet-400 transition"
                />
              </div>

              <button
                onClick={handleAddOrUpdate}
                disabled={!inputValue.trim()}
                className="px-4 py-2.5 bg-violet-600 hover:bg-violet-700 disabled:opacity-40 disabled:cursor-not-allowed text-white text-sm font-semibold rounded-xl transition-colors shadow-sm shadow-violet-200"
              >
                {isEditing ? "Update" : "Add"}
              </button>

              {/* Cancel edit button — only shown in edit mode */}
              {isEditing && (
                <button
                  onClick={cancelEditing}
                  className="px-3 py-2.5 text-slate-500 hover:text-slate-700 text-sm font-medium rounded-xl border border-slate-200 hover:bg-slate-100 transition"
                >
                  Cancel
                </button>
              )}
            </div>

            {/* Priority & Category filter dropdowns */}
            <div className="flex gap-2">
              {/* Priority dropdown */}
              <Dropdown
                label={
                  selectedPriority
                    ? PRIORITY_CONFIG[selectedPriority].label
                    : "Priority"
                }
                open={priorityBoxOpen}
                onToggle={() => setPriorityBoxOpen((o) => !o)}
                onClose={() => setPriorityBoxOpen(false)}
              >
                {[null, ...(Object.keys(PRIORITY_CONFIG) as Priority[])].map(
                  (p) => (
                    <button
                      key={p ?? "all"}
                      onClick={() => {
                        setSelectedPriority(p);
                        setPriorityBoxOpen(false);
                      }}
                      className="flex w-full items-center gap-2 px-3 py-1.5 text-left hover:bg-slate-50 text-xs text-slate-600 font-medium"
                    >
                      {p ? (
                        <>
                          <span
                            className={`w-2 h-2 rounded-full ${PRIORITY_CONFIG[p].dot}`}
                          />
                          {PRIORITY_CONFIG[p].label}
                        </>
                      ) : (
                        <span className="text-slate-400">All priorities</span>
                      )}
                    </button>
                  ),
                )}
              </Dropdown>

              {/* Category dropdown */}
              <Dropdown
                label={selectedCategory ?? "All Categories"}
                open={categoryBoxOpen}
                onToggle={() => setCategoryBoxOpen((o) => !o)}
                onClose={() => setCategoryBoxOpen(false)}
              >
                {[null, ...CATEGORIES].map((cat) => (
                  <button
                    key={cat ?? "all"}
                    onClick={() => {
                      setSelectedCategory(cat);
                      setCategoryBoxOpen(false);
                    }}
                    className={`w-full px-3 py-1.5 text-left text-xs text-slate-600 font-medium hover:bg-slate-50 ${!cat ? "border-b border-slate-100" : ""}`}
                  >
                    {cat ?? (
                      <span className="text-slate-400">All Categories</span>
                    )}
                  </button>
                ))}
              </Dropdown>
            </div>
          </div>

          {/* Filter tabs + search */}
          <div className="flex max-sm:flex-col max-sm:gap-1.5 border-b border-slate-100 px-5">
            <div className="flex">
              {(["all", "active", "completed"] as Filter[]).map((f) => (
                <button
                  key={f}
                  onClick={() => setFilter(f)}
                  className={`relative py-3 px-4 text-xs font-semibold capitalize transition-colors ${
                    filter === f
                      ? "text-violet-600"
                      : "text-slate-400 hover:text-slate-600"
                  }`}
                >
                  {f}
                  {filter === f && (
                    <span className="absolute bottom-0 left-2 right-2 h-0.5 bg-violet-500 rounded-full" />
                  )}
                </button>
              ))}
            </div>
            <div className="ml-auto max-sm:mb-1.5 flex items-center">
              <div className="relative">
                <svg
                  className="absolute left-2.5 top-1/2 -translate-y-1/2 w-3.5 h-3.5 text-slate-400"
                  fill="none"
                  viewBox="0 0 24 24"
                  stroke="currentColor"
                >
                  <path
                    strokeLinecap="round"
                    strokeLinejoin="round"
                    strokeWidth={2}
                    d="M21 21l-4.35-4.35M17 11A6 6 0 1 1 5 11a6 6 0 0 1 12 0z"
                  />
                </svg>
                <input
                  type="text"
                  value={searchQuery}
                  onChange={(e) => setSearchQuery(e.target.value)}
                  placeholder="Search…"
                  className="pl-8 pr-3 py-1.5 text-xs text-slate-600 placeholder-slate-400 bg-slate-50 border border-slate-200 rounded-lg focus:outline-none focus:ring-1 focus:ring-violet-300 w-36 transition"
                />
              </div>
            </div>
          </div>

          {/* Todo list */}
          <ul className="divide-y divide-slate-50">
            {filtered.map((todo) => (
              <li
                key={todo.id}
                className={`flex items-start gap-3 px-5 py-4 hover:bg-slate-50/70 transition-colors group ${
                  editingId === todo.id ? "bg-violet-50/40" : ""
                }`}
              >
                {/* Checkbox */}
                <button
                  onClick={() => toggleCompleted(todo.id)}
                  aria-label={
                    todo.completed ? "Mark incomplete" : "Mark complete"
                  }
                  className={`mt-0.5 shrink-0 w-5 h-5 rounded-full border-2 flex items-center justify-center transition-all ${
                    todo.completed
                      ? "bg-violet-500 border-violet-500"
                      : "border-slate-300 hover:border-violet-400"
                  }`}
                >
                  {todo.completed && (
                    <svg
                      className="w-3 h-3 text-white"
                      fill="none"
                      viewBox="0 0 24 24"
                      stroke="currentColor"
                    >
                      <path
                        strokeLinecap="round"
                        strokeLinejoin="round"
                        strokeWidth={2.5}
                        d="M5 13l4 4L19 7"
                      />
                    </svg>
                  )}
                </button>

                {/* Text & badges */}
                <div className="flex-1 min-w-0">
                  <p
                    className={`text-sm leading-snug ${todo.completed ? "line-through text-slate-400" : "text-slate-700"}`}
                  >
                    {todo.text}
                  </p>
                  <div className="flex items-center gap-1.5 mt-1.5">
                    <span
                      className={`text-[10px] font-semibold px-2 py-0.5 rounded-full ${CATEGORY_COLORS[todo.category] ?? CATEGORY_COLORS["Other"]}`}
                    >
                      {todo.category}
                    </span>
                    <span
                      className={`text-[10px] font-semibold px-2 py-0.5 rounded-full ${PRIORITY_CONFIG[todo.priority].badge}`}
                    >
                      {PRIORITY_CONFIG[todo.priority].label}
                    </span>
                  </div>
                </div>

                {/* Actions */}
                <div className="flex items-center gap-1 opacity-0 group-hover:opacity-100 transition-opacity">
                  <button
                    onClick={() => startEditing(todo.id)}
                    aria-label="Edit task"
                    className="p-1.5 rounded-lg hover:bg-slate-200 text-slate-400 hover:text-slate-600 transition"
                  >
                    <svg
                      className="w-3.5 h-3.5"
                      fill="none"
                      viewBox="0 0 24 24"
                      stroke="currentColor"
                    >
                      <path
                        strokeLinecap="round"
                        strokeLinejoin="round"
                        strokeWidth={2}
                        d="M11 5H6a2 2 0 00-2 2v11a2 2 0 002 2h11a2 2 0 002-2v-5m-1.414-9.414a2 2 0 112.828 2.828L11.828 15H9v-2.828l8.586-8.586z"
                      />
                    </svg>
                  </button>
                  <button
                    onClick={() => deleteTodo(todo.id)}
                    aria-label="Delete task"
                    className="p-1.5 rounded-lg hover:bg-rose-100 text-slate-400 hover:text-rose-500 transition"
                  >
                    <svg
                      className="w-3.5 h-3.5"
                      fill="none"
                      viewBox="0 0 24 24"
                      stroke="currentColor"
                    >
                      <path
                        strokeLinecap="round"
                        strokeLinejoin="round"
                        strokeWidth={2}
                        d="M19 7l-.867 12.142A2 2 0 0116.138 21H7.862a2 2 0 01-1.995-1.858L5 7m5 4v6m4-6v6m1-10V4a1 1 0 00-1-1h-4a1 1 0 00-1 1v3M4 7h16"
                      />
                    </svg>
                  </button>
                </div>
              </li>
            ))}
          </ul>

          {/* Empty state */}
          {filtered.length === 0 && (
            <div className="flex flex-col items-center justify-center py-16 text-slate-400">
              <svg
                className="w-12 h-12 mb-3 opacity-40"
                fill="none"
                viewBox="0 0 24 24"
                stroke="currentColor"
              >
                <path
                  strokeLinecap="round"
                  strokeLinejoin="round"
                  strokeWidth={1.5}
                  d="M9 5H7a2 2 0 00-2 2v12a2 2 0 002 2h10a2 2 0 002-2V7a2 2 0 00-2-2h-2M9 5a2 2 0 002 2h2a2 2 0 002-2M9 5a2 2 0 012-2h2a2 2 0 012 2"
                />
              </svg>
              <p className="text-sm font-medium">No tasks here</p>
              <p className="text-xs mt-1">Add something to get started</p>
            </div>
          )}

          {/* Footer */}
          <div className="flex items-center justify-between px-5 py-3 bg-slate-50/60 border-t border-slate-100">
            <span className="text-xs text-slate-400">
              {remainingCount} tasks remaining
            </span>
            <button
              onClick={clearCompleted}
              disabled={completedCount === 0}
              className="text-xs text-rose-400 hover:text-rose-600 disabled:opacity-30 disabled:cursor-not-allowed font-medium transition-colors"
            >
              Clear completed
            </button>
          </div>
        </div>

        {/* Category legend */}
        <div className="flex flex-wrap gap-2 mt-4 justify-center">
          {CATEGORIES.map((cat) => (
            <button
              key={cat}
              onClick={() =>
                setSelectedCategory((prev) => (prev === cat ? null : cat))
              }
              className={`text-[10px] font-semibold px-2.5 py-1 rounded-full transition hover:opacity-80 ${
                CATEGORY_COLORS[cat]
              } ${selectedCategory === cat ? "ring-2 ring-offset-1 ring-violet-400" : ""}`}
            >
              {cat}
            </button>
          ))}
        </div>
      </div>
    </div>
  );
}
