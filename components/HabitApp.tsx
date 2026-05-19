"use client";

import {
  Bell,
  CalendarDays,
  Check,
  ChevronLeft,
  ChevronRight,
  Clock,
  Edit3,
  Flame,
  History,
  Plus,
  RotateCcw,
  Save,
  Trash2,
  TrendingUp,
  X
} from "lucide-react";
import { FormEvent, useEffect, useMemo, useState } from "react";

type Frequency = "daily" | "weekdays" | "weekly";

type HabitLog = {
  completed: boolean;
  note?: string;
};

type Habit = {
  id: string;
  name: string;
  category: string;
  frequency: Frequency;
  weeklyTarget: number;
  reminderTime: string;
  reminderEnabled: boolean;
  createdAt: string;
  logs: Record<string, HabitLog>;
};

type HabitForm = {
  name: string;
  category: string;
  frequency: Frequency;
  weeklyTarget: number;
  reminderTime: string;
  reminderEnabled: boolean;
};

const categories = ["学习", "运动", "健康", "生活", "工作", "情绪"];

const starterHabits: Habit[] = [
  {
    id: "study-words",
    name: "背单词 20 分钟",
    category: "学习",
    frequency: "daily",
    weeklyTarget: 7,
    reminderTime: "21:00",
    reminderEnabled: true,
    createdAt: todayKey(),
    logs: {
      [todayKey(-2)]: { completed: true, note: "睡前完成，状态不错" },
      [todayKey(-1)]: { completed: true }
    }
  },
  {
    id: "evening-read",
    name: "阅读 15 分钟",
    category: "生活",
    frequency: "weekdays",
    weeklyTarget: 5,
    reminderTime: "22:20",
    reminderEnabled: true,
    createdAt: todayKey(),
    logs: {
      [todayKey(-3)]: { completed: true },
      [todayKey(-1)]: { completed: true }
    }
  },
  {
    id: "workout",
    name: "本周运动",
    category: "运动",
    frequency: "weekly",
    weeklyTarget: 3,
    reminderTime: "19:30",
    reminderEnabled: false,
    createdAt: todayKey(),
    logs: {
      [todayKey(-4)]: { completed: true },
      [todayKey(-2)]: { completed: true }
    }
  }
];

const defaultForm: HabitForm = {
  name: "",
  category: "学习",
  frequency: "daily",
  weeklyTarget: 3,
  reminderTime: "21:00",
  reminderEnabled: true
};

function todayKey(offset = 0) {
  const date = new Date();
  date.setDate(date.getDate() + offset);
  return toDateKey(date);
}

function toDateKey(date: Date) {
  const year = date.getFullYear();
  const month = `${date.getMonth() + 1}`.padStart(2, "0");
  const day = `${date.getDate()}`.padStart(2, "0");
  return `${year}-${month}-${day}`;
}

function fromDateKey(key: string) {
  const [year, month, day] = key.split("-").map(Number);
  return new Date(year, month - 1, day);
}

function formatShortDate(key: string) {
  const date = fromDateKey(key);
  return `${date.getMonth() + 1}月${date.getDate()}日`;
}

function isPlannedForDate(habit: Habit, key: string) {
  const date = fromDateKey(key);
  const day = date.getDay();

  if (habit.frequency === "daily") return true;
  if (habit.frequency === "weekdays") return day >= 1 && day <= 5;
  return true;
}

function getWeekKeys(reference = new Date()) {
  const start = new Date(reference);
  const day = start.getDay() || 7;
  start.setDate(start.getDate() - day + 1);

  return Array.from({ length: 7 }, (_, index) => {
    const date = new Date(start);
    date.setDate(start.getDate() + index);
    return toDateKey(date);
  });
}

function getLastNDays(days: number) {
  return Array.from({ length: days }, (_, index) => todayKey(index - days + 1));
}

function getFrequencyText(habit: Habit | HabitForm) {
  if (habit.frequency === "daily") return "每天";
  if (habit.frequency === "weekdays") return "工作日";
  return `每周 ${habit.weeklyTarget} 次`;
}

function getHabitStats(habit: Habit) {
  const weekKeys = getWeekKeys();
  const plannedWeek = weekKeys.filter((key) => isPlannedForDate(habit, key));
  const completedWeek = plannedWeek.filter((key) => habit.logs[key]?.completed);
  const weeklyGoal =
    habit.frequency === "weekly" ? habit.weeklyTarget : plannedWeek.length;

  let streak = 0;
  for (let offset = 0; offset > -90; offset -= 1) {
    const key = todayKey(offset);
    if (!isPlannedForDate(habit, key)) continue;
    if (!habit.logs[key]?.completed) break;
    streak += 1;
  }

  const totalCompleted = Object.values(habit.logs).filter(
    (log) => log.completed
  ).length;

  return {
    streak,
    totalCompleted,
    weeklyCompleted: completedWeek.length,
    weeklyGoal,
    weeklyRate:
      weeklyGoal === 0
        ? 0
        : Math.min(100, Math.round((completedWeek.length / weeklyGoal) * 100))
  };
}

export default function HabitApp() {
  const [habits, setHabits] = useState<Habit[]>(starterHabits);
  const [form, setForm] = useState<HabitForm>(defaultForm);
  const [editingId, setEditingId] = useState<string | null>(null);
  const [selectedDate, setSelectedDate] = useState(todayKey());
  const [activeHabitId, setActiveHabitId] = useState(starterHabits[0].id);
  const [noteDrafts, setNoteDrafts] = useState<Record<string, string>>({});
  const [isLoaded, setIsLoaded] = useState(false);

  useEffect(() => {
    const saved = window.localStorage.getItem("habit-tracker-state");
    if (saved) {
      const parsed = JSON.parse(saved) as Habit[];
      if (Array.isArray(parsed) && parsed.length > 0) {
        setHabits(parsed);
        setActiveHabitId(parsed[0].id);
      }
    }
    setIsLoaded(true);
  }, []);

  useEffect(() => {
    if (isLoaded) {
      window.localStorage.setItem("habit-tracker-state", JSON.stringify(habits));
    }
  }, [habits, isLoaded]);

  const activeHabit = useMemo(
    () => habits.find((habit) => habit.id === activeHabitId) ?? habits[0],
    [activeHabitId, habits]
  );

  const todayHabits = useMemo(
    () => habits.filter((habit) => isPlannedForDate(habit, selectedDate)),
    [habits, selectedDate]
  );

  const overall = useMemo(() => {
    const stats = habits.map(getHabitStats);
    const totalGoal = stats.reduce((sum, item) => sum + item.weeklyGoal, 0);
    const totalDone = stats.reduce((sum, item) => sum + item.weeklyCompleted, 0);
    const bestStreak = Math.max(0, ...stats.map((item) => item.streak));

    return {
      totalGoal,
      totalDone,
      completion: totalGoal ? Math.round((totalDone / totalGoal) * 100) : 0,
      bestStreak
    };
  }, [habits]);

  const recentDays = useMemo(() => getLastNDays(21), []);

  function handleSubmit(event: FormEvent<HTMLFormElement>) {
    event.preventDefault();
    if (!form.name.trim()) return;

    if (editingId) {
      setHabits((current) =>
        current.map((habit) =>
          habit.id === editingId
            ? {
                ...habit,
                ...form,
                name: form.name.trim(),
                weeklyTarget:
                  form.frequency === "weekly" ? form.weeklyTarget : habit.weeklyTarget
              }
            : habit
        )
      );
      setEditingId(null);
    } else {
      const habit: Habit = {
        id: crypto.randomUUID(),
        ...form,
        name: form.name.trim(),
        weeklyTarget: form.frequency === "weekly" ? form.weeklyTarget : 7,
        createdAt: todayKey(),
        logs: {}
      };
      setHabits((current) => [habit, ...current]);
      setActiveHabitId(habit.id);
    }

    setForm(defaultForm);
  }

  function toggleHabit(habitId: string, dateKey: string) {
    setHabits((current) =>
      current.map((habit) => {
        if (habit.id !== habitId) return habit;
        const currentLog = habit.logs[dateKey];
        return {
          ...habit,
          logs: {
            ...habit.logs,
            [dateKey]: {
              ...currentLog,
              completed: !currentLog?.completed
            }
          }
        };
      })
    );
  }

  function saveNote(habitId: string, dateKey: string) {
    const key = `${habitId}:${dateKey}`;
    const note = noteDrafts[key]?.trim() ?? "";

    setHabits((current) =>
      current.map((habit) => {
        if (habit.id !== habitId) return habit;
        return {
          ...habit,
          logs: {
            ...habit.logs,
            [dateKey]: {
              completed: habit.logs[dateKey]?.completed ?? false,
              note
            }
          }
        };
      })
    );
  }

  function editHabit(habit: Habit) {
    setEditingId(habit.id);
    setForm({
      name: habit.name,
      category: habit.category,
      frequency: habit.frequency,
      weeklyTarget: habit.weeklyTarget,
      reminderTime: habit.reminderTime,
      reminderEnabled: habit.reminderEnabled
    });
  }

  function deleteHabit(habitId: string) {
    setHabits((current) => {
      const next = current.filter((habit) => habit.id !== habitId);
      if (activeHabitId === habitId && next[0]) setActiveHabitId(next[0].id);
      return next;
    });
  }

  function shiftSelectedDate(days: number) {
    const date = fromDateKey(selectedDate);
    date.setDate(date.getDate() + days);
    setSelectedDate(toDateKey(date));
  }

  return (
    <main className="min-h-screen">
      <header className="border-b border-ink/10 bg-[#f7f4ee]/90 backdrop-blur">
        <div className="mx-auto flex max-w-7xl flex-col gap-6 px-4 py-6 sm:px-6 lg:flex-row lg:items-end lg:justify-between lg:px-8">
          <div>
            <p className="text-sm font-semibold text-leaf">习惯追踪器 MVP</p>
            <h1 className="mt-2 text-3xl font-bold tracking-normal text-ink sm:text-4xl">
              把想坚持的事，变成今天能完成的一步
            </h1>
            <p className="mt-3 max-w-2xl text-base leading-7 text-ink/70">
              为压力大的学生和忙碌职场人设计的轻量习惯工作台：创建、提醒、打卡、复盘，一条路径完成。
            </p>
          </div>

          <div className="grid grid-cols-3 gap-3 text-center">
            <Metric label="本周完成" value={`${overall.totalDone}/${overall.totalGoal}`} />
            <Metric label="完成率" value={`${overall.completion}%`} />
            <Metric label="最佳连续" value={`${overall.bestStreak}天`} />
          </div>
        </div>
      </header>

      <section className="mx-auto grid max-w-7xl gap-6 px-4 py-6 sm:px-6 lg:grid-cols-[360px_1fr] lg:px-8">
        <aside className="space-y-6">
          <form
            onSubmit={handleSubmit}
            className="rounded-lg border border-ink/10 bg-white p-5 shadow-soft"
          >
            <div className="flex items-center justify-between gap-3">
              <div>
                <h2 className="text-lg font-bold text-ink">
                  {editingId ? "编辑习惯" : "创建习惯"}
                </h2>
                <p className="mt-1 text-sm text-ink/60">1 分钟内建立第一个可执行目标。</p>
              </div>
              {editingId ? (
                <button
                  type="button"
                  aria-label="取消编辑"
                  title="取消编辑"
                  onClick={() => {
                    setEditingId(null);
                    setForm(defaultForm);
                  }}
                  className="flex h-10 w-10 items-center justify-center rounded-md border border-ink/10 text-ink/60 hover:bg-ink/5"
                >
                  <X size={18} />
                </button>
              ) : (
                <Plus className="text-leaf" size={24} aria-hidden="true" />
              )}
            </div>

            <label className="mt-5 block text-sm font-semibold text-ink" htmlFor="name">
              习惯名称
            </label>
            <input
              id="name"
              value={form.name}
              onChange={(event) => setForm({ ...form, name: event.target.value })}
              placeholder="例如：背单词 20 分钟"
              className="mt-2 w-full rounded-md border border-ink/15 bg-white px-3 py-3 text-sm text-ink"
            />

            <div className="mt-4 grid grid-cols-2 gap-3">
              <label className="block text-sm font-semibold text-ink">
                分类
                <select
                  value={form.category}
                  onChange={(event) => setForm({ ...form, category: event.target.value })}
                  className="mt-2 w-full rounded-md border border-ink/15 bg-white px-3 py-3 text-sm"
                >
                  {categories.map((category) => (
                    <option key={category}>{category}</option>
                  ))}
                </select>
              </label>

              <label className="block text-sm font-semibold text-ink">
                频率
                <select
                  value={form.frequency}
                  onChange={(event) =>
                    setForm({ ...form, frequency: event.target.value as Frequency })
                  }
                  className="mt-2 w-full rounded-md border border-ink/15 bg-white px-3 py-3 text-sm"
                >
                  <option value="daily">每天</option>
                  <option value="weekdays">工作日</option>
                  <option value="weekly">每周</option>
                </select>
              </label>
            </div>

            {form.frequency === "weekly" ? (
              <label className="mt-4 block text-sm font-semibold text-ink">
                每周目标次数
                <input
                  type="number"
                  min={1}
                  max={7}
                  value={form.weeklyTarget}
                  onChange={(event) =>
                    setForm({ ...form, weeklyTarget: Number(event.target.value) })
                  }
                  className="mt-2 w-full rounded-md border border-ink/15 bg-white px-3 py-3 text-sm"
                />
              </label>
            ) : null}

            <div className="mt-4 grid grid-cols-[1fr_auto] items-end gap-3">
              <label className="block text-sm font-semibold text-ink">
                提醒时间
                <input
                  type="time"
                  value={form.reminderTime}
                  onChange={(event) => setForm({ ...form, reminderTime: event.target.value })}
                  className="mt-2 w-full rounded-md border border-ink/15 bg-white px-3 py-3 text-sm"
                />
              </label>
              <label className="flex h-[46px] items-center gap-2 rounded-md border border-ink/15 px-3 text-sm font-semibold text-ink">
                <input
                  type="checkbox"
                  checked={form.reminderEnabled}
                  onChange={(event) =>
                    setForm({ ...form, reminderEnabled: event.target.checked })
                  }
                  className="h-4 w-4 accent-leaf"
                />
                开启
              </label>
            </div>

            <button
              type="submit"
              className="mt-5 flex w-full items-center justify-center gap-2 rounded-md bg-leaf px-4 py-3 text-sm font-bold text-white shadow-sm hover:bg-moss"
            >
              {editingId ? <Save size={18} /> : <Plus size={18} />}
              {editingId ? "保存修改" : "添加习惯"}
            </button>
          </form>

          <section className="rounded-lg border border-ink/10 bg-white p-5 shadow-soft">
            <div className="flex items-center gap-2">
              <Bell className="text-coral" size={20} aria-hidden="true" />
              <h2 className="text-lg font-bold text-ink">今日提醒</h2>
            </div>
            <div className="mt-4 space-y-3">
              {habits
                .filter((habit) => habit.reminderEnabled)
                .sort((a, b) => a.reminderTime.localeCompare(b.reminderTime))
                .map((habit) => (
                  <div
                    key={habit.id}
                    className="flex items-center justify-between gap-3 border-b border-ink/10 pb-3 last:border-b-0 last:pb-0"
                  >
                    <div>
                      <p className="text-sm font-semibold text-ink">{habit.name}</p>
                      <p className="text-xs text-ink/60">{getFrequencyText(habit)}</p>
                    </div>
                    <span className="inline-flex items-center gap-1 rounded-md bg-mint px-2 py-1 text-xs font-bold text-moss">
                      <Clock size={14} />
                      {habit.reminderTime}
                    </span>
                  </div>
                ))}
            </div>
          </section>
        </aside>

        <div className="space-y-6">
          <section className="rounded-lg border border-ink/10 bg-white p-5 shadow-soft">
            <div className="flex flex-col gap-4 sm:flex-row sm:items-center sm:justify-between">
              <div>
                <h2 className="text-xl font-bold text-ink">今日任务</h2>
                <p className="mt-1 text-sm text-ink/60">
                  选择日期可补打卡，偶尔中断也能重新接上节奏。
                </p>
              </div>
              <div className="flex items-center gap-2">
                <button
                  type="button"
                  aria-label="前一天"
                  title="前一天"
                  onClick={() => shiftSelectedDate(-1)}
                  className="flex h-10 w-10 items-center justify-center rounded-md border border-ink/10 text-ink hover:bg-ink/5"
                >
                  <ChevronLeft size={18} />
                </button>
                <input
                  type="date"
                  value={selectedDate}
                  onChange={(event) => setSelectedDate(event.target.value)}
                  className="h-10 rounded-md border border-ink/10 px-3 text-sm font-semibold text-ink"
                />
                <button
                  type="button"
                  aria-label="后一天"
                  title="后一天"
                  onClick={() => shiftSelectedDate(1)}
                  className="flex h-10 w-10 items-center justify-center rounded-md border border-ink/10 text-ink hover:bg-ink/5"
                >
                  <ChevronRight size={18} />
                </button>
              </div>
            </div>

            <div className="mt-5 divide-y divide-ink/10">
              {todayHabits.map((habit) => {
                const stats = getHabitStats(habit);
                const completed = habit.logs[selectedDate]?.completed;
                const noteKey = `${habit.id}:${selectedDate}`;
                const note = noteDrafts[noteKey] ?? habit.logs[selectedDate]?.note ?? "";

                return (
                  <article key={habit.id} className="py-4 first:pt-0 last:pb-0">
                    <div className="flex flex-col gap-4 xl:flex-row xl:items-center xl:justify-between">
                      <button
                        type="button"
                        onClick={() => setActiveHabitId(habit.id)}
                        className="text-left"
                      >
                        <div className="flex flex-wrap items-center gap-2">
                          <span className="rounded-md bg-mint px-2 py-1 text-xs font-bold text-moss">
                            {habit.category}
                          </span>
                          <span className="text-xs font-semibold text-ink/55">
                            {getFrequencyText(habit)}
                          </span>
                          {habit.reminderEnabled ? (
                            <span className="inline-flex items-center gap-1 text-xs font-semibold text-coral">
                              <Bell size={13} />
                              {habit.reminderTime}
                            </span>
                          ) : null}
                        </div>
                        <h3 className="mt-2 text-lg font-bold text-ink">{habit.name}</h3>
                        <p className="mt-1 text-sm text-ink/60">
                          连续 {stats.streak} 天 · 本周 {stats.weeklyCompleted}/
                          {stats.weeklyGoal}
                        </p>
                      </button>

                      <div className="flex flex-wrap items-center gap-2">
                        <button
                          type="button"
                          onClick={() => toggleHabit(habit.id, selectedDate)}
                          className={`flex min-h-11 items-center gap-2 rounded-md px-4 py-2 text-sm font-bold ${
                            completed
                              ? "bg-leaf text-white"
                              : "border border-ink/15 bg-white text-ink hover:bg-mint"
                          }`}
                        >
                          <Check size={18} />
                          {completed ? "已完成" : "打卡"}
                        </button>
                        <button
                          type="button"
                          aria-label={`编辑${habit.name}`}
                          title="编辑"
                          onClick={() => editHabit(habit)}
                          className="flex h-11 w-11 items-center justify-center rounded-md border border-ink/10 text-ink/70 hover:bg-ink/5"
                        >
                          <Edit3 size={17} />
                        </button>
                        <button
                          type="button"
                          aria-label={`删除${habit.name}`}
                          title="删除"
                          onClick={() => deleteHabit(habit.id)}
                          className="flex h-11 w-11 items-center justify-center rounded-md border border-ink/10 text-coral hover:bg-coral/10"
                        >
                          <Trash2 size={17} />
                        </button>
                      </div>
                    </div>

                    <div className="mt-3 grid gap-2 sm:grid-cols-[1fr_auto]">
                      <input
                        value={note}
                        onChange={(event) =>
                          setNoteDrafts({ ...noteDrafts, [noteKey]: event.target.value })
                        }
                        placeholder="添加一句备注，例如：今天状态不错"
                        className="min-h-10 rounded-md border border-ink/10 px-3 text-sm"
                      />
                      <button
                        type="button"
                        onClick={() => saveNote(habit.id, selectedDate)}
                        className="flex min-h-10 items-center justify-center gap-2 rounded-md border border-ink/10 px-3 text-sm font-bold text-ink hover:bg-ink/5"
                      >
                        <Save size={16} />
                        保存备注
                      </button>
                    </div>
                  </article>
                );
              })}
            </div>
          </section>

          <section className="grid gap-6 xl:grid-cols-[1fr_340px]">
            <div className="rounded-lg border border-ink/10 bg-white p-5 shadow-soft">
              <div className="flex items-center gap-2">
                <CalendarDays className="text-leaf" size={20} aria-hidden="true" />
                <h2 className="text-xl font-bold text-ink">历史日历</h2>
              </div>
              <div className="mt-5 grid grid-cols-7 gap-2">
                {recentDays.map((key) => {
                  const planned = habits.filter((habit) => isPlannedForDate(habit, key));
                  const completedCount = planned.filter(
                    (habit) => habit.logs[key]?.completed
                  ).length;
                  const rate = planned.length
                    ? Math.round((completedCount / planned.length) * 100)
                    : 0;
                  const isSelected = key === selectedDate;

                  return (
                    <button
                      type="button"
                      key={key}
                      onClick={() => setSelectedDate(key)}
                      title={`${formatShortDate(key)} 完成率 ${rate}%`}
                      className={`aspect-square rounded-md border p-1 text-center transition ${
                        isSelected
                          ? "border-leaf bg-mint"
                          : "border-ink/10 bg-white hover:border-leaf/40"
                      }`}
                    >
                      <span className="block text-xs font-bold text-ink/60">
                        {fromDateKey(key).getDate()}
                      </span>
                      <span
                        className={`mx-auto mt-2 block h-3 w-3 rounded-full ${
                          rate >= 80
                            ? "bg-leaf"
                            : rate >= 40
                              ? "bg-sun"
                              : rate > 0
                                ? "bg-coral"
                                : "bg-ink/15"
                        }`}
                      />
                    </button>
                  );
                })}
              </div>
            </div>

            <div className="rounded-lg border border-ink/10 bg-white p-5 shadow-soft">
              <div className="flex items-center gap-2">
                <TrendingUp className="text-sun" size={20} aria-hidden="true" />
                <h2 className="text-xl font-bold text-ink">习惯详情</h2>
              </div>

              {activeHabit ? (
                <div className="mt-5">
                  <div className="flex flex-wrap items-center gap-2">
                    <span className="rounded-md bg-mint px-2 py-1 text-xs font-bold text-moss">
                      {activeHabit.category}
                    </span>
                    <span className="text-xs font-bold text-ink/55">
                      {getFrequencyText(activeHabit)}
                    </span>
                  </div>
                  <h3 className="mt-3 text-2xl font-bold text-ink">{activeHabit.name}</h3>

                  <div className="mt-5 grid grid-cols-3 gap-2 text-center">
                    <DetailMetric
                      icon={<Flame size={18} />}
                      label="连续"
                      value={`${getHabitStats(activeHabit).streak}天`}
                    />
                    <DetailMetric
                      icon={<History size={18} />}
                      label="累计"
                      value={`${getHabitStats(activeHabit).totalCompleted}次`}
                    />
                    <DetailMetric
                      icon={<RotateCcw size={18} />}
                      label="本周"
                      value={`${getHabitStats(activeHabit).weeklyRate}%`}
                    />
                  </div>

                  <div className="mt-5">
                    <p className="text-sm font-bold text-ink">近 7 天</p>
                    <div className="mt-3 grid grid-cols-7 gap-2">
                      {getLastNDays(7).map((key) => (
                        <button
                          type="button"
                          key={key}
                          onClick={() => setSelectedDate(key)}
                          className={`min-h-14 rounded-md border text-xs font-bold ${
                            activeHabit.logs[key]?.completed
                              ? "border-leaf bg-leaf text-white"
                              : "border-ink/10 bg-white text-ink/45"
                          }`}
                        >
                          {fromDateKey(key).getDate()}
                        </button>
                      ))}
                    </div>
                  </div>
                </div>
              ) : null}
            </div>
          </section>
        </div>
      </section>
    </main>
  );
}

function Metric({ label, value }: { label: string; value: string }) {
  return (
    <div className="min-w-[88px] rounded-lg border border-ink/10 bg-white px-3 py-3 shadow-sm">
      <p className="text-lg font-bold text-ink">{value}</p>
      <p className="mt-1 text-xs font-semibold text-ink/55">{label}</p>
    </div>
  );
}

function DetailMetric({
  icon,
  label,
  value
}: {
  icon: React.ReactNode;
  label: string;
  value: string;
}) {
  return (
    <div className="rounded-md bg-[#f4f7f2] p-3">
      <div className="mx-auto flex h-8 w-8 items-center justify-center rounded-md bg-white text-leaf">
        {icon}
      </div>
      <p className="mt-2 text-base font-bold text-ink">{value}</p>
      <p className="text-xs font-semibold text-ink/55">{label}</p>
    </div>
  );
}
