import { describe, expect, it } from "vitest";

import { formatArabicDate, parseMeetingMinutes, SAMPLE_MINUTES } from "@/lib/meeting-parser";

describe("قواعد استخراج مهام المحضر", () => {
  it("يستخرج المهام فقط ويتجاهل الحضور والقرارات", () => {
    const tasks = parseMeetingMinutes(SAMPLE_MINUTES);

    expect(tasks).toHaveLength(4);
    expect(tasks.map((task) => task.assignee)).toEqual([
      "سارة القحطاني",
      "محمد العتيبي",
      "نورة السالم",
      "خالد الحربي",
    ]);
    expect(tasks.some((task) => task.source.includes("إطلاق النسخة"))).toBe(false);
  });

  it("يحوّل التاريخ العربي ويحدد الأولوية والأداة المكتوبة", () => {
    const tasks = parseMeetingMinutes(SAMPLE_MINUTES);

    expect(tasks[0]).toMatchObject({ dueDate: "2026-12-03", priority: "عالية", tool: "asana" });
    expect(tasks[0]?.title).toBe("تعتمد النسخة النهائية من صفحة الأسعار بشكل عاجل");
    expect(tasks[1]).toMatchObject({ dueDate: "2026-12-06", tool: "jira" });
    expect(tasks[1]?.title).toBe("يجهّز تقرير اختبار الأداء ويرفعه");
    expect(tasks[2]).toMatchObject({ dueDate: "2026-12-09", tool: "notion" });
    expect(tasks[3]).toMatchObject({ dueDate: "2026-12-10", tool: "trello" });
  });

  it("يترك الموعد فارغًا عندما لا يوجد تاريخ صالح", () => {
    const [task] = parseMeetingMinutes("- ليان الزهراني: توثّق الأسئلة المتكررة في Asana.");

    expect(task).toMatchObject({ dueDate: "", dueLabel: "بدون موعد محدد", tool: "asana" });
    expect(formatArabicDate("2026-12-03")).toBe("الخميس، ٣ ديسمبر");
  });

  it("لا يخترع مهام من سطور بيانات الاجتماع", () => {
    expect(parseMeetingMinutes("الحاضرون: سارة ومحمد\nقرار: تأجيل الإطلاق")).toEqual([]);
  });
});
