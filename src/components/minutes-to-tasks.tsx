import * as Dialog from "@radix-ui/react-dialog";
import {
  ArrowLeft,
  Braces,
  CalendarDays,
  Check,
  CheckCheck,
  CheckCircle2,
  CircleHelp,
  Download,
  FileText,
  ListChecks,
  PencilLine,
  RotateCcw,
  ShieldCheck,
  Trash2,
  UserRound,
  X,
} from "lucide-react";
import { useEffect, useMemo, useState } from "react";

import {
  formatArabicDate,
  parseMeetingMinutes,
  SAMPLE_MINUTES,
  TOOL_OPTIONS,
  toArabicDigits,
  type MeetingTask,
  type ToolId,
} from "@/lib/meeting-parser";

const INITIAL_TASKS = parseMeetingMinutes(SAMPLE_MINUTES);
const TOOL_TONES: Record<ToolId, string> = {
  jira: "bg-tool-jira/10 text-tool-jira",
  asana: "bg-tool-asana/10 text-tool-asana",
  trello: "bg-tool-trello/10 text-tool-trello",
  notion: "bg-tool-notion/10 text-tool-notion",
};

type DialogView = "integrations" | "rules" | null;

function ToolMark({ tool, size = "default" }: { tool: ToolId; size?: "small" | "default" }) {
  const option = TOOL_OPTIONS.find((item) => item.id === tool) ?? TOOL_OPTIONS[0];
  return (
    <span
      aria-hidden="true"
      className={`inline-flex shrink-0 items-center justify-center rounded-lg font-sans font-bold ${TOOL_TONES[tool]} ${
        size === "small" ? "size-7 text-xs" : "size-10 text-sm"
      }`}
    >
      {option?.shortName}
    </span>
  );
}

function saveFile(content: string, type: string, filename: string) {
  const blob = new Blob([content], { type });
  const url = URL.createObjectURL(blob);
  const anchor = document.createElement("a");
  anchor.href = url;
  anchor.download = filename;
  document.body.appendChild(anchor);
  anchor.click();
  anchor.remove();
  URL.revokeObjectURL(url);
}

function csvCell(value: string) {
  return `"${value.replace(/"/g, '""')}"`;
}

export function MinutesToTasks() {
  const [minutes, setMinutes] = useState(SAMPLE_MINUTES);
  const [tasks, setTasks] = useState<MeetingTask[]>(INITIAL_TASKS);
  const [dialog, setDialog] = useState<DialogView>(null);
  const [editingId, setEditingId] = useState<string | null>(null);
  const [notice, setNotice] = useState("");

  const selectedTasks = useMemo(() => tasks.filter((task) => task.selected), [tasks]);
  const readyCount = tasks.filter((task) => task.assignee !== "غير محدد" && task.dueDate).length;
  const allSelected = tasks.length > 0 && selectedTasks.length === tasks.length;

  useEffect(() => {
    if (!notice) return;
    const timeout = window.setTimeout(() => setNotice(""), 3600);
    return () => window.clearTimeout(timeout);
  }, [notice]);

  function patchTask(id: string, patch: Partial<MeetingTask>) {
    setTasks((current) => current.map((task) => (task.id === id ? { ...task, ...patch } : task)));
  }

  function extractTasks() {
    if (!minutes.trim()) {
      setNotice("ألصق محضر الاجتماع أولًا لاستخراج المهام.");
      return;
    }
    const extracted = parseMeetingMinutes(minutes);
    setTasks(extracted);
    setEditingId(null);
    setNotice(
      extracted.length
        ? `تم استخراج ${toArabicDigits(extracted.length)} مهام بالقواعد المحددة.`
        : "لم نجد سطور مهام. ابدأ كل مهمة بعلامة — ثم الاسم والوصف.",
    );
  }

  function resetSample() {
    setMinutes(SAMPLE_MINUTES);
    setTasks(parseMeetingMinutes(SAMPLE_MINUTES));
    setEditingId(null);
    setNotice("تمت استعادة المحضر التجريبي.");
  }

  function exportTasks(format: "csv" | "json") {
    if (!selectedTasks.length) return;
    const rows = selectedTasks.map((task) => ({
      المهمة: task.title,
      المسؤول: task.assignee,
      الموعد_النهائي: task.dueDate,
      الأولوية: task.priority,
      الأداة: TOOL_OPTIONS.find((tool) => tool.id === task.tool)?.name ?? task.tool,
      نص_المحضر: task.source,
    }));
    if (format === "csv") {
      const headers = Object.keys(rows[0] ?? {});
      const csv = [
        headers.map(csvCell).join(","),
        ...rows.map((row) =>
          headers.map((header) => csvCell(String(row[header as keyof typeof row] ?? ""))).join(","),
        ),
      ].join("\n");
      saveFile(`\uFEFF${csv}`, "text/csv;charset=utf-8", "monjaz-tasks.csv");
    } else {
      saveFile(
        JSON.stringify(rows, null, 2),
        "application/json;charset=utf-8",
        "monjaz-tasks.json",
      );
    }
    setDialog(null);
    setNotice(
      `تم تجهيز ${toArabicDigits(selectedTasks.length)} مهام في ملف ${format.toUpperCase()}.`,
    );
  }

  return (
    <div className="min-h-screen bg-background">
      <header className="sticky top-0 z-40 border-b border-border/80 bg-background/90 backdrop-blur-xl">
        <div className="mx-auto flex h-[72px] max-w-[1480px] items-center justify-between gap-4 px-4 sm:px-6 lg:px-10">
          <div className="flex items-center gap-3">
            <div className="flex size-10 items-center justify-center rounded-xl bg-primary text-primary-foreground shadow-panel">
              <CheckCheck className="size-5" strokeWidth={2.5} />
            </div>
            <div>
              <div className="font-display text-xl font-bold tracking-tight">مُنجَز</div>
              <div className="hidden text-[11px] text-muted-foreground sm:block">
                من الاجتماع إلى الإنجاز
              </div>
            </div>
            <div className="mx-2 hidden h-7 w-px bg-border md:block" />
            <span className="hidden rounded-lg bg-secondary px-3 py-1.5 text-xs font-semibold text-secondary-foreground md:inline-flex">
              مساحة فريق المنتج
            </span>
          </div>

          <nav className="flex items-center gap-1" aria-label="التنقل الرئيسي">
            <span className="hidden rounded-lg bg-muted px-4 py-2 text-sm font-semibold text-foreground sm:block">
              مساحة العمل
            </span>
            <button
              type="button"
              onClick={() => setDialog("integrations")}
              className="rounded-lg px-3 py-2 text-sm font-medium text-muted-foreground transition-colors hover:bg-muted hover:text-foreground sm:px-4"
            >
              التكاملات
            </button>
            <button
              type="button"
              aria-label="طريقة الاستخدام"
              onClick={() => setDialog("rules")}
              className="icon-button size-9"
            >
              <CircleHelp className="size-[18px]" />
            </button>
            <div className="mr-1 flex size-9 items-center justify-center rounded-full bg-accent text-xs font-bold text-accent-foreground">
              س
            </div>
          </nav>
        </div>
      </header>

      <main className="mx-auto max-w-[1480px] px-4 pb-16 pt-8 sm:px-6 sm:pt-11 lg:px-10">
        <section className="animate-enter flex flex-col justify-between gap-6 lg:flex-row lg:items-end">
          <div className="max-w-3xl">
            <div className="mb-4 flex flex-wrap items-center gap-2 text-xs font-medium text-muted-foreground">
              <span>مساحة العمل</span>
              <span aria-hidden="true">/</span>
              <span className="text-foreground">محضر جديد</span>
            </div>
            <div className="mb-4 inline-flex items-center gap-2 rounded-full border border-primary/15 bg-secondary px-3 py-1.5 text-xs font-semibold text-secondary-foreground">
              <ShieldCheck className="size-3.5" />
              قواعد واضحة، بلا ذكاء اصطناعي
            </div>
            <h1 className="font-display text-3xl font-bold leading-[1.35] tracking-tight sm:text-4xl lg:text-[2.65rem]">
              حوّل الاجتماع إلى إنجاز.
            </h1>
            <p className="mt-3 max-w-2xl text-sm leading-7 text-muted-foreground sm:text-base">
              ألصق المحضر، راجع ما استُخرج منه، ثم جهّز المهام لأدوات فريقك. أنت تتحكم في كل تفصيلة.
            </p>
          </div>
          <button
            type="button"
            onClick={resetSample}
            className="control inline-flex w-fit items-center gap-2 px-4 py-2.5 text-sm font-semibold hover:bg-card"
          >
            <RotateCcw className="size-4" />
            استعادة النموذج التجريبي
          </button>
        </section>

        <section
          className="animate-enter mt-8 grid grid-cols-3 gap-2 rounded-2xl border border-border/80 bg-card/70 p-2 sm:max-w-2xl sm:gap-4 sm:p-3"
          aria-label="مراحل العمل"
        >
          {[
            { number: 1, label: "المحضر", done: tasks.length > 0 },
            { number: 2, label: "مراجعة المهام", done: false },
            { number: 3, label: "وجهات الإرسال", done: false },
          ].map((step, index) => (
            <div
              key={step.number}
              className="relative flex items-center gap-2 rounded-xl px-2 py-2 sm:px-3"
            >
              {index > 0 && (
                <span className="absolute -right-2 top-1/2 hidden h-px w-4 bg-border sm:block" />
              )}
              <span
                className={`flex size-7 shrink-0 items-center justify-center rounded-full text-xs font-bold ${
                  step.done || step.number === 2
                    ? "bg-primary text-primary-foreground"
                    : "bg-muted text-muted-foreground"
                }`}
              >
                {step.done ? <Check className="size-3.5" /> : toArabicDigits(step.number)}
              </span>
              <span
                className={`text-[11px] font-semibold sm:text-sm ${step.number === 3 ? "text-muted-foreground" : ""}`}
              >
                {step.label}
              </span>
            </div>
          ))}
        </section>

        <div className="mt-6 grid items-start gap-6 xl:grid-cols-[minmax(0,0.82fr)_minmax(0,1.18fr)]">
          <section
            className="panel animate-enter overflow-hidden xl:sticky xl:top-24"
            aria-labelledby="minutes-title"
          >
            <div className="flex items-start justify-between gap-4 border-b border-border/80 p-5 sm:p-6">
              <div className="flex items-center gap-3">
                <div className="flex size-10 items-center justify-center rounded-xl bg-secondary text-secondary-foreground">
                  <FileText className="size-5" />
                </div>
                <div>
                  <h2 id="minutes-title" className="font-display text-base font-semibold">
                    محضر الاجتماع
                  </h2>
                  <p className="mt-1 text-xs text-muted-foreground">سطر مستقل لكل مهمة</p>
                </div>
              </div>
              <span className="rounded-full bg-muted px-2.5 py-1 text-[11px] font-medium text-muted-foreground">
                {toArabicDigits(minutes.length)} حرفًا
              </span>
            </div>

            <div className="p-4 sm:p-5">
              <label htmlFor="meeting-minutes" className="sr-only">
                نص محضر الاجتماع
              </label>
              <textarea
                id="meeting-minutes"
                value={minutes}
                onChange={(event) => setMinutes(event.target.value)}
                spellCheck="false"
                className="control min-h-[350px] w-full resize-y p-4 text-[13px] leading-8 text-foreground/90 outline-none placeholder:text-muted-foreground sm:min-h-[390px] sm:text-sm"
                placeholder={
                  "اجتماع فريق المنتج\n- الاسم: وصف المهمة في Jira يوم الخميس ٣ ديسمبر ٢٠٢٦."
                }
              />
              <div className="mt-3 flex items-center justify-between gap-3 text-[11px] text-muted-foreground">
                <span>
                  {toArabicDigits(minutes.split(/\r?\n/).filter(Boolean).length)} سطور في المحضر
                </span>
                <button
                  type="button"
                  onClick={() => {
                    setMinutes("");
                    setTasks([]);
                    setEditingId(null);
                  }}
                  className="rounded-md px-2 py-1 font-medium transition-colors hover:bg-destructive/10 hover:text-destructive"
                >
                  مسح المحضر
                </button>
              </div>

              <details className="group mt-4 rounded-xl bg-muted/70 px-4 py-3">
                <summary className="flex cursor-pointer list-none items-center gap-2 text-xs font-semibold text-secondary-foreground">
                  <ListChecks className="size-4" />
                  كيف نقرأ المهام؟
                  <span className="mr-auto text-lg leading-none transition-transform group-open:rotate-45">
                    +
                  </span>
                </summary>
                <div className="mt-3 space-y-2 border-t border-border/70 pt-3 text-xs leading-6 text-muted-foreground">
                  <p>• يبدأ السطر بعلامة (-) أو ترقيم.</p>
                  <p>• يُقرأ الاسم قبل النقطتين، والوصف بعدها.</p>
                  <p>• تُلتقط التواريخ العربية وأسماء الأدوات تلقائيًا.</p>
                </div>
              </details>

              <button
                type="button"
                onClick={extractTasks}
                className="mt-5 flex w-full items-center justify-center gap-2 rounded-xl bg-primary px-5 py-3.5 text-sm font-bold text-primary-foreground shadow-panel transition-all hover:-translate-y-0.5 hover:bg-primary/92"
              >
                <ListChecks className="size-[18px]" />
                استخراج المهام بالقواعد
                <ArrowLeft className="mr-auto size-4" />
              </button>
            </div>
          </section>

          <section className="panel animate-enter overflow-hidden" aria-labelledby="tasks-title">
            <div className="flex flex-wrap items-center justify-between gap-4 border-b border-border/80 p-5 sm:p-6">
              <div className="flex items-center gap-3">
                <div className="flex size-10 items-center justify-center rounded-xl bg-accent text-accent-foreground">
                  <CheckCheck className="size-5" />
                </div>
                <div>
                  <div className="flex items-center gap-2">
                    <h2 id="tasks-title" className="font-display text-base font-semibold">
                      المهام المستخرجة
                    </h2>
                    <span className="rounded-full bg-primary px-2 py-0.5 text-[11px] font-bold text-primary-foreground">
                      {toArabicDigits(tasks.length)}
                    </span>
                  </div>
                  <p className="mt-1 text-xs text-muted-foreground">راجع التفاصيل وعدّل ما يلزم</p>
                </div>
              </div>
              {tasks.length > 0 && (
                <div className="flex items-center gap-2 rounded-full bg-success px-3 py-1.5 text-[11px] font-semibold text-success-foreground">
                  <CheckCircle2 className="size-3.5" />
                  {toArabicDigits(readyCount)} جاهزة للإرسال
                </div>
              )}
            </div>

            {tasks.length > 0 ? (
              <>
                <div className="flex items-center justify-between border-b border-border/70 bg-muted/35 px-5 py-3 sm:px-6">
                  <label className="flex items-center gap-2 text-xs font-semibold">
                    <input
                      type="checkbox"
                      checked={allSelected}
                      onChange={() =>
                        setTasks((current) =>
                          current.map((task) => ({ ...task, selected: !allSelected })),
                        )
                      }
                      className="size-4 accent-primary"
                    />
                    تحديد كل المهام
                  </label>
                  <span className="text-[11px] text-muted-foreground">
                    {toArabicDigits(selectedTasks.length)} محددة للتصدير
                  </span>
                </div>

                <div className="divide-y divide-border/75">
                  {tasks.map((task, index) => (
                    <article
                      key={task.id}
                      className={`animate-task p-4 transition-colors sm:px-6 sm:py-5 ${task.selected ? "" : "opacity-55"}`}
                      style={{ animationDelay: `${Math.min(index * 55, 250)}ms` }}
                    >
                      <div className="flex items-start gap-3">
                        <input
                          type="checkbox"
                          aria-label={`تحديد مهمة ${task.title}`}
                          checked={task.selected}
                          onChange={(event) =>
                            patchTask(task.id, { selected: event.target.checked })
                          }
                          className="mt-1 size-4 shrink-0 accent-primary"
                        />
                        <div className="min-w-0 flex-1">
                          <div className="flex items-start justify-between gap-3">
                            <button
                              type="button"
                              onClick={() => setEditingId(editingId === task.id ? null : task.id)}
                              className="group min-w-0 text-right"
                              aria-label={`تعديل ${task.title}`}
                            >
                              <span className="block text-sm font-semibold leading-7 transition-colors group-hover:text-primary sm:text-[15px]">
                                {task.title}
                              </span>
                            </button>
                            <div className="flex shrink-0 items-center gap-0.5">
                              <button
                                type="button"
                                aria-label={`تعديل تفاصيل ${task.title}`}
                                onClick={() => setEditingId(editingId === task.id ? null : task.id)}
                                className={`icon-button size-8 ${editingId === task.id ? "bg-muted text-foreground" : ""}`}
                              >
                                <PencilLine className="size-3.5" />
                              </button>
                              <button
                                type="button"
                                aria-label={`حذف مهمة ${task.title}`}
                                onClick={() =>
                                  setTasks((current) =>
                                    current.filter((item) => item.id !== task.id),
                                  )
                                }
                                className="icon-button size-8 hover:bg-destructive/10 hover:text-destructive"
                              >
                                <Trash2 className="size-3.5" />
                              </button>
                            </div>
                          </div>

                          <div className="mt-2 flex flex-wrap items-center gap-x-4 gap-y-2 text-[11px] text-muted-foreground sm:text-xs">
                            <span className="inline-flex items-center gap-1.5">
                              <UserRound className="size-3.5" />
                              {task.assignee}
                            </span>
                            <span
                              className={`inline-flex items-center gap-1.5 ${task.dueDate ? "" : "text-warning-foreground"}`}
                            >
                              <CalendarDays className="size-3.5" />
                              {task.dueLabel}
                            </span>
                            {task.priority === "عالية" && (
                              <span className="rounded-full bg-warning px-2 py-0.5 text-[10px] font-bold text-warning-foreground">
                                أولوية عالية
                              </span>
                            )}
                          </div>

                          <div className="mt-4 flex items-center justify-between gap-3">
                            <div className="flex items-center gap-2">
                              <ToolMark tool={task.tool} size="small" />
                              <label className="sr-only" htmlFor={`tool-${task.id}`}>
                                وجهة المهمة
                              </label>
                              <select
                                id={`tool-${task.id}`}
                                dir="ltr"
                                value={task.tool}
                                onChange={(event) =>
                                  patchTask(task.id, { tool: event.target.value as ToolId })
                                }
                                className="control px-2 py-1.5 text-left text-[11px] font-semibold outline-none"
                              >
                                {TOOL_OPTIONS.map((tool) => (
                                  <option key={tool.id} value={tool.id}>
                                    {tool.name}
                                  </option>
                                ))}
                              </select>
                            </div>
                            <span className="text-[10px] text-muted-foreground">
                              مهمة {toArabicDigits(index + 1)}
                            </span>
                          </div>

                          {editingId === task.id && (
                            <div className="mt-4 grid gap-3 rounded-xl border border-border bg-muted/45 p-4 sm:grid-cols-2">
                              <label className="space-y-1.5 text-[11px] font-semibold sm:col-span-2">
                                وصف المهمة
                                <input
                                  value={task.title}
                                  onChange={(event) =>
                                    patchTask(task.id, { title: event.target.value })
                                  }
                                  className="control mt-1 w-full px-3 py-2 text-xs font-normal outline-none"
                                />
                              </label>
                              <label className="space-y-1.5 text-[11px] font-semibold">
                                المسؤول
                                <input
                                  value={task.assignee}
                                  onChange={(event) =>
                                    patchTask(task.id, { assignee: event.target.value })
                                  }
                                  className="control mt-1 w-full px-3 py-2 text-xs font-normal outline-none"
                                />
                              </label>
                              <label className="space-y-1.5 text-[11px] font-semibold">
                                الموعد النهائي
                                <input
                                  type="date"
                                  dir="ltr"
                                  value={task.dueDate}
                                  onChange={(event) =>
                                    patchTask(task.id, {
                                      dueDate: event.target.value,
                                      dueLabel: formatArabicDate(event.target.value),
                                    })
                                  }
                                  className="control mt-1 w-full px-3 py-2 text-left text-xs font-normal outline-none"
                                />
                              </label>
                              <label className="space-y-1.5 text-[11px] font-semibold">
                                الأولوية
                                <select
                                  value={task.priority}
                                  onChange={(event) =>
                                    patchTask(task.id, {
                                      priority: event.target.value as MeetingTask["priority"],
                                    })
                                  }
                                  className="control mt-1 w-full px-3 py-2 text-xs font-normal outline-none"
                                >
                                  <option value="عادية">عادية</option>
                                  <option value="عالية">عالية</option>
                                </select>
                              </label>
                              <div className="flex items-end">
                                <button
                                  type="button"
                                  onClick={() => setEditingId(null)}
                                  className="flex w-full items-center justify-center gap-2 rounded-md bg-secondary px-3 py-2 text-xs font-bold text-secondary-foreground"
                                >
                                  <Check className="size-3.5" />
                                  تمت المراجعة
                                </button>
                              </div>
                            </div>
                          )}
                        </div>
                      </div>
                    </article>
                  ))}
                </div>

                <div className="flex flex-col gap-4 border-t border-border/80 bg-muted/35 p-5 sm:flex-row sm:items-center sm:justify-between sm:p-6">
                  <div>
                    <p className="text-sm font-bold">
                      {toArabicDigits(selectedTasks.length)} مهام جاهزة للخطوة التالية
                    </p>
                    <p className="mt-1 text-[11px] text-muted-foreground">
                      يمكنك تعديل الوجهة من القائمة داخل كل مهمة
                    </p>
                  </div>
                  <button
                    type="button"
                    disabled={!selectedTasks.length}
                    onClick={() => setDialog("integrations")}
                    className="flex shrink-0 items-center justify-center gap-2 rounded-xl bg-primary px-5 py-3 text-sm font-bold text-primary-foreground shadow-panel transition-all hover:-translate-y-0.5 hover:bg-primary/92 disabled:opacity-45"
                  >
                    متابعة للإرسال
                    <ArrowLeft className="size-4" />
                  </button>
                </div>
              </>
            ) : (
              <div className="flex min-h-[420px] flex-col items-center justify-center px-6 text-center">
                <div className="flex size-16 items-center justify-center rounded-2xl bg-muted text-muted-foreground">
                  <ListChecks className="size-7" />
                </div>
                <h3 className="mt-5 font-display text-lg font-semibold">بانتظار محضر الاجتماع</h3>
                <p className="mt-2 max-w-xs text-sm leading-7 text-muted-foreground">
                  أضف المحضر ثم اضغط «استخراج المهام بالقواعد» لتظهر النتائج هنا.
                </p>
              </div>
            )}
          </section>
        </div>

        <section className="mt-6 flex flex-col gap-4 rounded-2xl border border-border/80 px-5 py-4 sm:flex-row sm:items-center sm:justify-between">
          <div className="flex items-center gap-3">
            <ShieldCheck className="size-5 text-primary" />
            <div>
              <p className="text-xs font-bold">المحتوى تحت سيطرتك</p>
              <p className="mt-1 text-[11px] text-muted-foreground">
                لا تُرسل بياناتك لأي نموذج ذكاء اصطناعي أو خدمة خارجية.
              </p>
            </div>
          </div>
          <div className="flex items-center gap-2" aria-label="الأدوات المدعومة">
            {TOOL_OPTIONS.map((tool) => (
              <ToolMark key={tool.id} tool={tool.id} size="small" />
            ))}
            <span className="mr-2 text-[11px] font-medium text-muted-foreground">
              ٤ وجهات مدعومة
            </span>
          </div>
        </section>
      </main>

      <Dialog.Root
        open={dialog === "integrations"}
        onOpenChange={(open) => !open && setDialog(null)}
      >
        <Dialog.Portal>
          <Dialog.Overlay className="fixed inset-0 z-50 bg-foreground/35 backdrop-blur-sm data-[state=open]:animate-in data-[state=open]:fade-in-0" />
          <Dialog.Content className="fixed left-1/2 top-1/2 z-50 max-h-[90vh] w-[calc(100%-2rem)] max-w-lg -translate-x-1/2 -translate-y-1/2 overflow-y-auto rounded-2xl border border-border bg-popover p-5 text-popover-foreground shadow-float outline-none data-[state=open]:animate-in data-[state=open]:zoom-in-95 sm:p-7">
            <div className="flex items-start justify-between gap-4">
              <div>
                <Dialog.Title className="font-display text-xl font-bold">وجهات المهام</Dialog.Title>
                <Dialog.Description className="mt-2 text-sm leading-6 text-muted-foreground">
                  راجع توزيع المهام قبل تجهيز ملف الاستيراد.
                </Dialog.Description>
              </div>
              <Dialog.Close className="icon-button size-9" aria-label="إغلاق">
                <X className="size-4" />
              </Dialog.Close>
            </div>

            <div className="mt-6 space-y-3">
              {TOOL_OPTIONS.map((tool) => {
                const count = selectedTasks.filter((task) => task.tool === tool.id).length;
                return (
                  <div
                    key={tool.id}
                    className={`flex items-center gap-3 rounded-xl border border-border p-3.5 ${count ? "bg-card" : "bg-muted/40 opacity-55"}`}
                  >
                    <ToolMark tool={tool.id} />
                    <div className="min-w-0 flex-1">
                      <p dir="ltr" className="text-right text-sm font-bold">
                        {tool.name}
                      </p>
                      <p className="mt-1 text-[11px] text-muted-foreground">{tool.description}</p>
                    </div>
                    <span
                      className={`rounded-full px-2.5 py-1 text-[11px] font-bold ${count ? "bg-secondary text-secondary-foreground" : "bg-muted text-muted-foreground"}`}
                    >
                      {toArabicDigits(count)} مهام
                    </span>
                  </div>
                );
              })}
            </div>

            <div className="mt-5 rounded-xl bg-muted/70 p-4 text-xs leading-6 text-muted-foreground">
              التصدير متاح الآن. يصبح الإرسال المباشر متاحًا بعد ربط حسابات أدوات شركتك.
            </div>
            <div className="mt-5 grid gap-3 sm:grid-cols-2">
              <button
                type="button"
                onClick={() => exportTasks("csv")}
                className="flex items-center justify-center gap-2 rounded-xl bg-primary px-4 py-3 text-sm font-bold text-primary-foreground"
              >
                <Download className="size-4" />
                تنزيل CSV
              </button>
              <button
                type="button"
                onClick={() => exportTasks("json")}
                className="control flex items-center justify-center gap-2 px-4 py-3 text-sm font-bold hover:bg-muted"
              >
                <Braces className="size-4" />
                تنزيل JSON
              </button>
            </div>
          </Dialog.Content>
        </Dialog.Portal>
      </Dialog.Root>

      <Dialog.Root open={dialog === "rules"} onOpenChange={(open) => !open && setDialog(null)}>
        <Dialog.Portal>
          <Dialog.Overlay className="fixed inset-0 z-50 bg-foreground/35 backdrop-blur-sm data-[state=open]:animate-in data-[state=open]:fade-in-0" />
          <Dialog.Content className="fixed left-1/2 top-1/2 z-50 max-h-[90vh] w-[calc(100%-2rem)] max-w-lg -translate-x-1/2 -translate-y-1/2 overflow-y-auto rounded-2xl border border-border bg-popover p-5 text-popover-foreground shadow-float outline-none data-[state=open]:animate-in data-[state=open]:zoom-in-95 sm:p-7">
            <div className="flex items-start justify-between gap-4">
              <div>
                <Dialog.Title className="font-display text-xl font-bold">
                  ثلاث قواعد، نتيجة واضحة
                </Dialog.Title>
                <Dialog.Description className="mt-2 text-sm leading-6 text-muted-foreground">
                  لا تخمين ولا ذكاء اصطناعي؛ النظام يقرأ ما تكتبه فقط.
                </Dialog.Description>
              </div>
              <Dialog.Close className="icon-button size-9" aria-label="إغلاق">
                <X className="size-4" />
              </Dialog.Close>
            </div>
            <ol className="mt-6 space-y-4">
              {[
                ["ابدأ بسطر مهمة", "استخدم علامة (-) أو رقمًا قبل كل مهمة."],
                ["اكتب المسؤول أولًا", "ضع الاسم قبل النقطتين، ثم اكتب وصف المهمة."],
                ["أضف الموعد والوجهة", "مثال: قبل الخميس ٣ ديسمبر ٢٠٢٦، في Jira."],
              ].map(([title, description], index) => (
                <li key={title} className="flex gap-3 rounded-xl bg-muted/55 p-4">
                  <span className="flex size-7 shrink-0 items-center justify-center rounded-full bg-primary text-xs font-bold text-primary-foreground">
                    {toArabicDigits(index + 1)}
                  </span>
                  <div>
                    <p className="text-sm font-bold">{title}</p>
                    <p className="mt-1 text-xs leading-6 text-muted-foreground">{description}</p>
                  </div>
                </li>
              ))}
            </ol>
            <div
              dir="ltr"
              className="mt-5 rounded-xl bg-primary p-4 text-left font-mono text-xs leading-6 text-primary-foreground"
            >
              - Sarah: Approve the pricing page in Jira before ٣ ديسمبر ٢٠٢٦
            </div>
            <Dialog.Close className="mt-5 w-full rounded-xl bg-secondary px-4 py-3 text-sm font-bold text-secondary-foreground">
              فهمت، لنبدأ
            </Dialog.Close>
          </Dialog.Content>
        </Dialog.Portal>
      </Dialog.Root>

      {notice && (
        <div
          role="status"
          className="fixed bottom-5 left-1/2 z-[70] flex w-[calc(100%-2rem)] max-w-md -translate-x-1/2 items-center gap-3 rounded-xl border border-primary/15 bg-primary px-4 py-3 text-sm font-semibold text-primary-foreground shadow-float"
        >
          <CheckCircle2 className="size-5 shrink-0" />
          <span className="flex-1">{notice}</span>
          <button
            type="button"
            aria-label="إغلاق التنبيه"
            onClick={() => setNotice("")}
            className="rounded-md p-1 hover:bg-primary-foreground/10"
          >
            <X className="size-4" />
          </button>
        </div>
      )}
    </div>
  );
}
