import { useState, type FormEvent } from 'react';
import { WEEKDAYS } from '../../data/starterData';
import { generateStudyPlanApi } from '../../lib/api';
import type { MockInterviewRecord, StudentProfile, StudyTask } from '../../types/planner';

interface StudyPlannerViewProps {
  profile: StudentProfile;
  tasks: StudyTask[];
  mockHistory: MockInterviewRecord[];
  onToggleTask: (id: string) => void;
  onAddTask: (task: StudyTask) => void;
  onDeleteTask: (id: string) => void;
  onReplaceTasks: (tasks: StudyTask[]) => void;
}

export function StudyPlannerView({
  profile,
  tasks,
  mockHistory,
  onToggleTask,
  onAddTask,
  onDeleteTask,
  onReplaceTasks,
}: StudyPlannerViewProps) {
  const [selectedDay, setSelectedDay] = useState<string>('All');
  const [newTitle, setNewTitle] = useState('');
  const [newDay, setNewDay] = useState('Monday');
  const [newMinutes, setNewMinutes] = useState(45);

  const [generating, setGenerating] = useState(false);
  const [errorMsg, setErrorMsg] = useState<string | null>(null);

  const weakTopics = Array.from(new Set(mockHistory.flatMap((m) => m.weakTopics)));
  const completedMinutes = tasks.filter((t) => t.completed).reduce((s, t) => s + t.durationMinutes, 0);
  const completedCount = tasks.filter((t) => t.completed).length;

  const filteredTasks = selectedDay === 'All' ? tasks : tasks.filter((t) => t.day === selectedDay);

  const handleAddTask = (e: FormEvent) => {
    e.preventDefault();
    if (!newTitle.trim()) return;
    onAddTask({
      id: `task-${Date.now()}`,
      day: newDay,
      title: newTitle.trim(),
      topic: profile.targetRole,
      category: 'Technical',
      durationMinutes: Math.max(15, Math.min(240, newMinutes)),
      priority: 'Medium',
      completed: false,
    });
    setNewTitle('');
  };

  const handleGenerateAiPlan = async () => {
    setErrorMsg(null);
    setGenerating(true);
    try {
      const generated = await generateStudyPlanApi({
        targetRole: profile.targetRole,
        difficulty: profile.difficulty,
        weakTopics,
        weeklyHoursGoal: profile.weeklyHoursGoal,
        degreeTrack: profile.degreeTrack,
      });
      onReplaceTasks(generated);
      setSelectedDay('All');
    } catch (err) {
      setErrorMsg(err instanceof Error ? err.message : 'Unable to generate AI weekly plan.');
    } finally {
      setGenerating(false);
    }
  };

  return (
    <div className="flex flex-col gap-gutter-lg">
      {/* Header & Progress */}
      <div className="bg-light-surface-container-lowest dark:bg-dark-surface-container-low border border-light-outline-variant dark:border-dark-outline-variant rounded-md p-gutter-lg flex flex-col gap-gutter-md">
        <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-4">
          <div>
            <h1 className="font-headline text-headline-md text-light-on-surface dark:text-dark-on-surface">
              Weekly Study Planner
            </h1>
            <p className="font-body text-body-md text-light-on-surface-variant dark:text-dark-on-surface-variant tabular-nums">
              {(completedMinutes / 60).toFixed(1)} of {profile.weeklyHoursGoal} hrs completed · {completedCount}/
              {tasks.length} tasks done
            </p>
          </div>

          <button
            type="button"
            disabled={generating}
            onClick={handleGenerateAiPlan}
            className="self-start sm:self-auto inline-flex items-center gap-2 px-gutter-md py-2.5 rounded bg-light-primary dark:bg-dark-primary text-light-on-primary dark:text-dark-on-primary font-label text-label-lg hover:bg-light-primary-container disabled:opacity-60 transition-colors cursor-pointer whitespace-nowrap shrink-0"
          >
            <span className="material-symbols-outlined text-[18px]" aria-hidden="true">
              {generating ? 'hourglass_top' : 'auto_awesome'}
            </span>
            <span>{generating ? 'Creating Plan...' : 'Generate AI Plan'}</span>
          </button>
        </div>

        {/* Simple Quick Add Bar */}
        <form onSubmit={handleAddTask} className="grid grid-cols-1 sm:grid-cols-12 gap-2 pt-3 border-t border-light-outline-variant dark:border-dark-outline-variant">
          <input
            type="text"
            required
            value={newTitle}
            onChange={(e) => setNewTitle(e.target.value)}
            placeholder="Add a study task (e.g., Revise SQL Joins)"
            className="sm:col-span-6 px-3 py-2 rounded border border-light-outline-variant dark:border-dark-outline-variant bg-light-surface-container-lowest dark:bg-dark-surface-container text-light-on-surface dark:text-dark-on-surface font-body text-body-md"
          />
          <select
            aria-label="Day"
            value={newDay}
            onChange={(e) => setNewDay(e.target.value)}
            className="sm:col-span-2 px-3 py-2 rounded border border-light-outline-variant dark:border-dark-outline-variant bg-light-surface-container-lowest dark:bg-dark-surface-container text-light-on-surface dark:text-dark-on-surface font-body text-body-md"
          >
            {WEEKDAYS.map((d) => (
              <option key={d} value={d}>
                {d}
              </option>
            ))}
          </select>
          <input
            aria-label="Minutes"
            type="number"
            min={15}
            max={240}
            step={15}
            value={newMinutes}
            onChange={(e) => setNewMinutes(Number(e.target.value) || 45)}
            className="sm:col-span-2 px-3 py-2 rounded border border-light-outline-variant dark:border-dark-outline-variant bg-light-surface-container-lowest dark:bg-dark-surface-container text-light-on-surface dark:text-dark-on-surface font-body text-body-md tabular-nums"
          />
          <button
            type="submit"
            className="sm:col-span-2 px-3 py-2 rounded border border-light-outline-variant dark:border-dark-outline-variant bg-light-surface-container-low dark:bg-dark-surface-container text-light-primary dark:text-dark-primary font-label text-label-lg hover:border-light-primary cursor-pointer"
          >
            Add
          </button>
        </form>
      </div>

      {errorMsg && (
        <div
          role="alert"
          className="px-gutter-md py-3 rounded bg-light-error-container text-light-on-error-container border border-light-error/30 flex items-center gap-2 font-body text-body-md"
        >
          <span className="material-symbols-outlined text-[18px]" aria-hidden="true">
            error
          </span>
          <span>{errorMsg}</span>
        </div>
      )}

      {/* Task Schedule */}
      <div className="bg-light-surface-container-lowest dark:bg-dark-surface-container-low border border-light-outline-variant dark:border-dark-outline-variant rounded-md p-gutter-lg flex flex-col gap-gutter-md">
        <div className="flex items-center gap-1.5 overflow-x-auto pb-2 border-b border-light-outline-variant dark:border-dark-outline-variant">
          {['All', ...WEEKDAYS].map((day) => (
            <button
              key={day}
              type="button"
              onClick={() => setSelectedDay(day)}
              className={`px-3 py-1.5 rounded font-label text-label-md transition-colors whitespace-nowrap shrink-0 cursor-pointer ${
                selectedDay === day
                  ? 'bg-light-primary dark:bg-dark-primary text-light-on-primary dark:text-dark-on-primary'
                  : 'text-light-on-surface-variant dark:text-dark-on-surface-variant hover:bg-light-surface-container-low dark:hover:bg-dark-surface-container'
              }`}
            >
              {day === 'All' ? 'All Days' : day.slice(0, 3)}
            </button>
          ))}
        </div>

        {filteredTasks.length === 0 ? (
          <p className="py-8 text-center font-body text-body-md text-light-on-surface-variant dark:text-dark-on-surface-variant">
            No tasks scheduled for {selectedDay}.
          </p>
        ) : (
          <div className="divide-y divide-light-outline-variant dark:divide-dark-outline-variant">
            {filteredTasks.map((task) => (
              <div key={task.id} className="py-3 flex items-center justify-between gap-4">
                <label className="flex items-start gap-3 flex-1 cursor-pointer min-w-0">
                  <input
                    type="checkbox"
                    checked={task.completed}
                    onChange={() => onToggleTask(task.id)}
                    className="mt-1 h-4 w-4 rounded border-light-outline-variant text-light-primary focus:ring-light-primary"
                  />
                  <div className="min-w-0">
                    <p
                      className={`font-title text-title-sm ${
                        task.completed
                          ? 'line-through text-light-on-surface-variant dark:text-dark-on-surface-variant'
                          : 'text-light-on-surface dark:text-dark-on-surface'
                      }`}
                    >
                      {task.title}
                    </p>
                    <p className="font-body text-body-sm text-light-on-surface-variant dark:text-dark-on-surface-variant tabular-nums">
                      {task.day} · {task.durationMinutes} min
                    </p>
                  </div>
                </label>

                <button
                  type="button"
                  aria-label={`Remove ${task.title}`}
                  onClick={() => onDeleteTask(task.id)}
                  className="p-1.5 rounded text-light-on-surface-variant dark:text-dark-on-surface-variant hover:text-light-error transition-colors cursor-pointer shrink-0"
                >
                  <span className="material-symbols-outlined text-[18px]" aria-hidden="true">
                    delete
                  </span>
                </button>
              </div>
            ))}
          </div>
        )}
      </div>
    </div>
  );
}
