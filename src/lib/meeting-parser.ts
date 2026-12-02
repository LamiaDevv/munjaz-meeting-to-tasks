export type ToolId = "jira" | "asana" | "trello" | "notion";
export type TaskPriority = "عالية" | "عادية";

export interface MeetingTask {
  id: string;
  title: string;
  assignee: string;
  dueDate: string;
  dueLabel: string;
  priority: TaskPriority;
  tool: ToolId;
  source: string;
  selected: boolean;
}

export const TOOL_OPTIONS: Array<{
  id: ToolId;
  name: string;
  shortName: string;
  description: string;
}> = [
  { id: "jira", name: "Jira", shortName: "J", description: "تذاكر ومتابعة التطوير" },
  { id: "asana", name: "Asana", shortName: "A", description: "مهام ومشاريع الفريق" },
  { id: "trello", name: "Trello", shortName: "T", description: "بطاقات ولوحات العمل" },
  { id: "notion", name: "Notion", shortName: "N", description: "عناصر وقواعد المعرفة" },
];

export const SAMPLE_MINUTES = `اجتماع فريق المنتج — ١ ديسمبر ٢٠٢٦
الحاضرون: سارة القحطاني، محمد العتيبي، نورة السالم، خالد الحربي
- سارة القحطاني: تعتمد النسخة النهائية من صفحة الأسعار بشكل عاجل قبل الخميس ٣ ديسمبر ٢٠٢٦.
- محمد العتيبي: يجهّز تقرير اختبار الأداء ويرفعه في Jira يوم الأحد ٦ ديسمبر ٢٠٢٦.
- نورة السالم: ترسل تحديث دليل الهوية إلى الفريق عبر Notion قبل الأربعاء ٩ ديسمبر ٢٠٢٦.
- خالد الحربي: يراجع ملاحظات العملاء وينشئ قائمة الأولويات في Trello يوم الخميس ١٠ ديسمبر ٢٠٢٦.
قرار: إطلاق النسخة التجريبية في ١٥ ديسمبر بعد اكتمال المهام أعلاه.`;

const ARABIC_DIGITS = "٠١٢٣٤٥٦٧٨٩";
const PERSIAN_DIGITS = "۰۱۲۳۴۵۶۷۸۹";
const MONTHS: Record<string, number> = {
  يناير: 1,
  فبراير: 2,
  مارس: 3,
  أبريل: 4,
  ابريل: 4,
  مايو: 5,
  يونيو: 6,
  يوليو: 7,
  أغسطس: 8,
  اغسطس: 8,
  سبتمبر: 9,
  أكتوبر: 10,
  اكتوبر: 10,
  نوفمبر: 11,
  ديسمبر: 12,
};
const MONTH_NAMES = Object.keys(MONTHS).join("|");
const WEEKDAYS = ["الأحد", "الإثنين", "الثلاثاء", "الأربعاء", "الخميس", "الجمعة", "السبت"];
const MONTH_LABELS = [
  "يناير",
  "فبراير",
  "مارس",
  "أبريل",
  "مايو",
  "يونيو",
  "يوليو",
  "أغسطس",
  "سبتمبر",
  "أكتوبر",
  "نوفمبر",
  "ديسمبر",
];
const DATE_CORE = `(?:(?:الأحد|الإثنين|الاثنين|الثلاثاء|الأربعاء|الاربعاء|الخميس|الجمعة|السبت)[،,]?\\s+)?[0-9٠-٩۰-۹]{1,2}\\s+(?:${MONTH_NAMES})(?:\\s+[0-9٠-٩۰-۹]{4})?`;
const DATE_RE = new RegExp(DATE_CORE, "u");
const TRAILING_DATE_RE = new RegExp(
  `\\s*(?:،?\\s*(?:قبل|يوم|بحلول|في موعد أقصاه)\\s+)?${DATE_CORE}\\s*[.!۔]?\\s*$`,
  "u",
);
const METADATA_PREFIXES = ["الحاضرون", "الحضور", "التاريخ", "الوقت", "الموضوع", "قرار", "القرارات"];

export function toArabicDigits(value: string | number): string {
  return String(value).replace(/\d/g, (digit) => ARABIC_DIGITS[Number(digit)] ?? digit);
}

function normalizeDigits(value: string): string {
  return value
    .replace(/[٠-٩]/g, (digit) => String(ARABIC_DIGITS.indexOf(digit)))
    .replace(/[۰-۹]/g, (digit) => String(PERSIAN_DIGITS.indexOf(digit)));
}

export function formatArabicDate(isoDate: string): string {
  if (!isoDate) return "بدون موعد محدد";
  const date = new Date(`${isoDate}T12:00:00Z`);
  if (Number.isNaN(date.getTime())) return "بدون موعد محدد";
  const weekday = WEEKDAYS[date.getUTCDay()] ?? "";
  const month = MONTH_LABELS[date.getUTCMonth()] ?? "";
  return `${weekday}، ${toArabicDigits(date.getUTCDate())} ${month}`;
}

function extractDate(text: string): string {
  const normalized = normalizeDigits(text);
  const dateText = normalized.match(DATE_RE)?.[0];
  if (!dateText) return "";
  const parts = dateText.match(new RegExp(`(\\d{1,2})\\s+(${MONTH_NAMES})(?:\\s+(\\d{4}))?`, "u"));
  if (!parts) return "";
  const day = Number(parts[1]);
  const month = parts[2] ? MONTHS[parts[2]] : undefined;
  const year = parts[3] ? Number(parts[3]) : new Date().getUTCFullYear();
  if (!month || day < 1 || day > 31) return "";
  const date = new Date(Date.UTC(year, month - 1, day));
  if (date.getUTCMonth() !== month - 1 || date.getUTCDate() !== day) return "";
  return `${year}-${String(month).padStart(2, "0")}-${String(day).padStart(2, "0")}`;
}

function detectTool(text: string): ToolId {
  const normalized = text.toLowerCase();
  if (/(?:jira|جيرا)/iu.test(normalized)) return "jira";
  if (/(?:trello|تريللو)/iu.test(normalized)) return "trello";
  if (/(?:notion|نوتشن)/iu.test(normalized)) return "notion";
  return "asana";
}

function removeToolClause(text: string): string {
  return text
    .replace(
      /\s+(?:في|عبر|إلى|الى|على)\s+(?:Jira|Asana|Trello|Notion|جيرا|أسانا|اسانا|تريللو|نوتشن)(?=$|\s|[،,.])/giu,
      "",
    )
    .replace(/\s{2,}/g, " ");
}

function taskId(source: string, index: number): string {
  let hash = 0;
  for (const character of source) hash = (hash * 31 + (character.codePointAt(0) ?? 0)) | 0;
  return `task-${index + 1}-${Math.abs(hash).toString(36)}`;
}

function isTaskCandidate(line: string): boolean {
  if (/^(?:[-–—•*]|\d+[.)])\s*/u.test(line)) return true;
  if (/^(?:مهمة|المهمة)\s*:/u.test(line)) return true;
  const prefix = line.split(":")[0]?.trim() ?? "";
  return Boolean(
    prefix && prefix.length < 45 && !METADATA_PREFIXES.includes(prefix) && line.includes(":"),
  );
}

export function parseMeetingMinutes(minutes: string): MeetingTask[] {
  return minutes
    .split(/\r?\n/)
    .map((line) => line.trim())
    .filter((line) => line.length > 0 && isTaskCandidate(line))
    .map((source, index) => {
      const body = source.replace(/^(?:[-–—•*]|\d+[.)])\s*/u, "").replace(/：/g, ":");
      const colonIndex = body.indexOf(":");
      const possibleAssignee = colonIndex > -1 ? body.slice(0, colonIndex).trim() : "";
      const hasAssignee =
        possibleAssignee.length > 1 &&
        possibleAssignee.length < 45 &&
        !METADATA_PREFIXES.includes(possibleAssignee) &&
        !/^(?:مهمة|المهمة)$/u.test(possibleAssignee);
      const assignee = hasAssignee ? possibleAssignee : "غير محدد";
      const action = hasAssignee
        ? body.slice(colonIndex + 1).trim()
        : body.replace(/^(?:مهمة|المهمة)\s*:\s*/u, "");
      const dueDate = extractDate(action);
      const title = removeToolClause(action)
        .replace(TRAILING_DATE_RE, "")
        .replace(/[،,\s]+$/g, "")
        .trim();
      const priority: TaskPriority = /(?:عاجل|عاجلة|ضروري|أولوية عالية|اولوية عالية|حرج)/u.test(
        action,
      )
        ? "عالية"
        : "عادية";

      return {
        id: taskId(source, index),
        title: title || action,
        assignee,
        dueDate,
        dueLabel: formatArabicDate(dueDate),
        priority,
        tool: detectTool(action),
        source,
        selected: true,
      };
    });
}
