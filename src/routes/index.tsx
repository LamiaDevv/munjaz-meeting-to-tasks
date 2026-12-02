import { createFileRoute } from "@tanstack/react-router";

import { MinutesToTasks } from "@/components/minutes-to-tasks";

export const Route = createFileRoute("/")({
  head: () => ({
    meta: [
      { title: "مُنجَز | من محضر الاجتماع إلى مهام واضحة" },
      {
        name: "description",
        content:
          "حوّل محاضر الاجتماعات العربية إلى مهام منظمة لأدوات فريقك بقواعد واضحة، دون ذكاء اصطناعي.",
      },
      { property: "og:title", content: "مُنجَز | من الاجتماع إلى الإنجاز" },
      {
        property: "og:description",
        content: "ألصق المحضر، راجع المهام والمواعيد، ثم جهّزها لأدوات شركتك.",
      },
      { property: "og:type", content: "website" },
      { name: "twitter:card", content: "summary_large_image" },
    ],
  }),
  component: MinutesToTasks,
});
