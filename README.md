# MUNJAZ | مُنجَز
### From Meeting Minutes to Actionable Tasks

MUNJAZ is an Arabic-first meeting productivity tool designed to transform unstructured meeting minutes into organized, reviewable tasks using deterministic rule-based parsing — without relying on Artificial Intelligence.

The goal is simple: turn meeting discussions into clear actions, responsibilities, and deadlines.

## Features

- **Arabic-First Interface:** A responsive, right-to-left workspace designed for Arabic users.
- **Rule-Based Task Extraction:** Extracts actionable tasks from meeting minutes using predefined parsing rules, without AI.
- **Task Review & Editing:** Review, edit, select, and manage extracted tasks before exporting.
- **Arabic Date Recognition:** Recognizes Arabic and Persian numerals, Arabic month names, and supported date formats.
- **Task Organization:** Identifies task descriptions, assignees, priorities, and suggested destination tools.
- **Export Options:** Export selected tasks as CSV or JSON.
- **Responsive Design:** Designed for desktop and mobile screens.

## Tech Stack

- React 19
- TypeScript
- TanStack Start
- TanStack Router
- Vite
- Tailwind CSS
- Vitest

## How It Works

1. Paste your Arabic meeting minutes into the workspace.
2. Run the rule-based extraction process.
3. Review and edit the extracted tasks.
4. Select the tasks you want to export.
5. Export the results as CSV or JSON.

## Project Structure

```text
src/
├── components/
│   ├── ui/
│   └── minutes-to-tasks.tsx
├── lib/
│   ├── meeting-parser.ts
│   └── utils.ts
├── routes/
├── test/
└── styles.css

public/
```

## Current Scope & Limitations

MUNJAZ currently provides rule-based task extraction and local, in-session task management.

- No AI services are used for task extraction.
- Tasks are not yet stored in a persistent database.
- Jira, Asana, Trello, and Notion integrations are not connected.
- Exporting tasks is currently supported through CSV and JSON.

## Running Locally

### Requirements
- Node.js 22.12 or newer
- Bun

### Installation

```bash
bun install
```

### Development

```bash
bun run dev
```

### Run Tests

```bash
bun run test
```

### Production Build

```bash
bun run build
```

## Project Status

MUNJAZ is an early-stage functional prototype. Its core task extraction workflow and export functionality are implemented, with further development planned for persistent storage and external integrations.

---

**Created by LAMIA ALSHAMMARI**
