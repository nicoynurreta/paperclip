/**
 * One-shot script that replaces every user-visible "Paperclip" brand mention
 * in the UI with a reference to BRAND_NAME from @/lib/brand.
 *
 * Each replacement is explicit (no regex-based logic): the script fails loudly
 * if any `oldString` does not match exactly once in its file. This keeps the
 * edit surface auditable and safe to re-run.
 *
 * Does NOT touch:
 *   - Lucide-react `Paperclip` icon imports/usages (attachment icon, unrelated)
 *   - Code identifiers like `usePaperclipIssueRuntime`, `isPaperclipManaged`,
 *     `PaperclipIssueRuntimeReassignment` (server contracts / hook names)
 *   - `@paperclipai/*` npm package names
 *   - JSDoc / inline code comments (not user-visible)
 *   - Test fixtures and storybook stories
 */

import { readFile, writeFile } from "node:fs/promises";
import path from "node:path";
import { fileURLToPath } from "node:url";

const HERE = path.dirname(fileURLToPath(import.meta.url));
const UI_SRC = path.resolve(HERE, "..", "ui", "src");

/** Each entry: file path (relative to ui/src) and an array of {old, new} replacements. */
const edits = [
  {
    file: "adapters/codex-local/config-fields.tsx",
    replacements: [
      {
        old: "Paperclip will ignore this toggle until the model is switched.",
        new: "${BRAND_NAME} will ignore this toggle until the model is switched.",
      },
    ],
  },
  {
    file: "adapters/grok-local/config-fields.tsx",
    replacements: [
      {
        old: '"Absolute path to a markdown file (e.g. AGENTS.md) that defines this agent\'s behavior. Paperclip stages it into the Grok workspace as Agents.md when possible.";',
        new: '`Absolute path to a markdown file (e.g. AGENTS.md) that defines this agent\'s behavior. ${BRAND_NAME} stages it into the Grok workspace as Agents.md when possible.`;',
      },
    ],
  },
  {
    file: "adapters/openclaw-gateway/config-fields.tsx",
    replacements: [
      {
        old: '<Field label="Paperclip API URL override">',
        new: "<Field label={`${BRAND_NAME} API URL override`}>",
      },
      {
        old: "Always enabled for gateway agents. Paperclip persists a device key during onboarding so pairing approvals",
        new: "Always enabled for gateway agents. {BRAND_NAME} persists a device key during onboarding so pairing approvals",
      },
    ],
  },
  {
    file: "components/AccountingModelCard.tsx",
    replacements: [
      {
        old: "          Paperclip now separates request-level inference usage from account-level finance events.",
        new: "          {BRAND_NAME} now separates request-level inference usage from account-level finance events.",
      },
    ],
  },
  {
    file: "components/agent-config-primitives.tsx",
    replacements: [
      {
        old: '  workspaceStrategy: "How Paperclip should realize an execution workspace for this agent. Keep project_primary for normal cwd execution, or use git_worktree for issue-scoped isolated checkouts.",',
        new: "  workspaceStrategy: `How ${BRAND_NAME} should realize an execution workspace for this agent. Keep project_primary for normal cwd execution, or use git_worktree for issue-scoped isolated checkouts.`,",
      },
      {
        old: '  bootstrapPrompt: "Only sent when Paperclip starts a fresh session. Use this for stable setup guidance that should not be repeated on every heartbeat.",',
        new: "  bootstrapPrompt: `Only sent when ${BRAND_NAME} starts a fresh session. Use this for stable setup guidance that should not be repeated on every heartbeat.`,",
      },
      {
        old: '  payloadTemplateJson: "Optional JSON merged into remote adapter request payloads before Paperclip adds its standard wake and workspace fields.",',
        new: "  payloadTemplateJson: `Optional JSON merged into remote adapter request payloads before ${BRAND_NAME} adds its standard wake and workspace fields.`,",
      },
    ],
  },
  {
    file: "components/CloudAccessGate.tsx",
    replacements: [
      {
        old: '            ? "No instance admin exists yet. A bootstrap invite is already active. Check your Paperclip startup logs for the first admin invite URL, or run this command to rotate it:"',
        new: "            ? `No instance admin exists yet. A bootstrap invite is already active. Check your ${BRAND_NAME} startup logs for the first admin invite URL, or run this command to rotate it:`",
      },
      {
        old: '            : "No instance admin exists yet. Run this command in your Paperclip environment to generate the first admin invite URL:"}',
        new: "            : `No instance admin exists yet. Run this command in your ${BRAND_NAME} environment to generate the first admin invite URL:`}",
      },
      {
        old: "          this Paperclip instance.",
        new: "          this {BRAND_NAME} instance.",
      },
    ],
  },
  {
    file: "components/ExecutionWorkspaceCloseDialog.tsx",
    replacements: [
      {
        old: "            artifacts. Paperclip keeps the workspace record and issue history, but removes it from active workspace views.",
        new: "            artifacts. {BRAND_NAME} keeps the workspace record and issue history, but removes it from active workspace views.",
      },
    ],
  },
  {
    file: "components/IssueChatThread.tsx",
    replacements: [
      {
        old: "              Choose whether voted AI outputs can be shared with Paperclip Labs. This",
        new: "              Choose whether voted AI outputs can be shared with {BRAND_NAME} Labs. This",
      },
      {
        old: '      const label = runAgentName ?? "Paperclip";',
        new: "      const label = runAgentName ?? BRAND_NAME;",
      },
      {
        old: '      return { label: authorName ?? runAgentName ?? "Paperclip", href: `/agents/${runAgentId}/runs/${runId}` };',
        new: "      return { label: authorName ?? runAgentName ?? BRAND_NAME, href: `/agents/${runAgentId}/runs/${runId}` };",
      },
    ],
  },
  {
    file: "components/IssueRecoveryActionCard.tsx",
    replacements: [
      {
        old: '    "Paperclip retried this issue\'s last run and it still has no live execution path.",',
        new: "    `${BRAND_NAME} retried this issue's last run and it still has no live execution path.`,",
      },
      {
        old: '    "Paperclip detected this issue lost a live action path. A recovery owner needs to act.",',
        new: "    `${BRAND_NAME} detected this issue lost a live action path. A recovery owner needs to act.`,",
      },
    ],
  },
  {
    file: "components/IssueRunLedger.tsx",
    replacements: [
      {
        old: '  description: "Paperclip queued an automatic retry that has not started yet.",',
        new: "  description: `${BRAND_NAME} queued an automatic retry that has not started yet.`,",
      },
      {
        old: '    : "Paperclip could not record the watchdog decision.";',
        new: "    : `${BRAND_NAME} could not record the watchdog decision.`;",
      },
    ],
  },
  {
    file: "components/IssueScheduledRetryCard.tsx",
    replacements: [
      {
        old: "              Last attempt failed: {scheduledRetry.error}. Paperclip will retry automatically.",
        new: "              Last attempt failed: {scheduledRetry.error}. {BRAND_NAME} will retry automatically.",
      },
    ],
  },
  {
    file: "components/JsonSchemaForm.tsx",
    replacements: [
      {
        old: '        "This secret is stored securely via the Paperclip secret provider."',
        new: "        `This secret is stored securely via the ${BRAND_NAME} secret provider.`",
      },
    ],
  },
  {
    file: "components/OutputFeedbackButtons.tsx",
    replacements: [
      {
        old: "              Choose whether voted AI outputs can be shared with Paperclip Labs. This",
        new: "              Choose whether voted AI outputs can be shared with {BRAND_NAME} Labs. This",
      },
    ],
  },
  {
    file: "components/ProjectProperties.tsx",
    replacements: [
      {
        old: '                    <div className="text-[11px] text-muted-foreground">Paperclip-managed folder.</div>',
        new: '                    <div className="text-[11px] text-muted-foreground">{BRAND_NAME}-managed folder.</div>',
      },
      {
        old: "                Additional legacy workspace records exist on this project. Paperclip is using the primary workspace as the codebase view.",
        new: "                Additional legacy workspace records exist on this project. {BRAND_NAME} is using the primary workspace as the codebase view.",
      },
    ],
  },
  {
    file: "components/RoutineHistoryTab.tsx",
    replacements: [
      {
        old: '        body: error instanceof Error ? error.message : "Paperclip could not restore the revision.",',
        new: "        body: error instanceof Error ? error.message : `${BRAND_NAME} could not restore the revision.`,",
      },
      {
        old: "          Paperclip mints fresh secret material at restore time.",
        new: "          {BRAND_NAME} mints fresh secret material at restore time.",
      },
      {
        old: "              The webhook trigger {label} will be recreated with a new URL and secret. Paperclip will",
        new: "              The webhook trigger {label} will be recreated with a new URL and secret. {BRAND_NAME} will",
      },
    ],
  },
  {
    file: "components/RoutineVariablesEditor.tsx",
    replacements: [
      {
        old: "              How to prompt for inputs and which variables Paperclip fills in automatically.",
        new: "              How to prompt for inputs and which variables {BRAND_NAME} fills in automatically.",
      },
      {
        old: "                anywhere in the title or instructions. Paperclip detects each placeholder, lists it",
        new: "                anywhere in the title or instructions. {BRAND_NAME} detects each placeholder, lists it",
      },
    ],
  },
  {
    file: "components/WorkspaceRuntimeControls.tsx",
    replacements: [
      {
        old: '        description="Long-running commands that Paperclip can supervise for this workspace."',
        new: "        description={`Long-running commands that ${BRAND_NAME} can supervise for this workspace.`}",
      },
    ],
  },
];

const IMPORT_LINE = 'import { BRAND_NAME } from "@/lib/brand";';

function ensureImport(source) {
  if (source.includes(IMPORT_LINE)) return source;

  // Insert after the last top-level `import ... from ...;` statement.
  const importRegex = /^import\s.+;$/gm;
  let lastMatch;
  let m;
  while ((m = importRegex.exec(source)) !== null) {
    lastMatch = m;
  }
  if (!lastMatch) {
    throw new Error("No top-level import statement found; cannot place BRAND_NAME import safely");
  }
  const insertAt = lastMatch.index + lastMatch[0].length;
  return source.slice(0, insertAt) + "\n" + IMPORT_LINE + source.slice(insertAt);
}

function applyEdits(source, replacements, filePath) {
  let next = source;
  for (const { old, new: replacement } of replacements) {
    const count = next.split(old).length - 1;
    if (count === 0) {
      throw new Error(`No match for in ${filePath}: ${JSON.stringify(old.slice(0, 80))}`);
    }
    if (count > 1) {
      throw new Error(`Ambiguous match (${count} occurrences) in ${filePath}: ${JSON.stringify(old.slice(0, 80))}`);
    }
    next = next.replace(old, replacement);
  }
  return next;
}

let totalReplacements = 0;
for (const entry of edits) {
  const filePath = path.join(UI_SRC, entry.file);
  const original = await readFile(filePath, "utf8");
  const afterEdits = applyEdits(original, entry.replacements, entry.file);
  const final = ensureImport(afterEdits);
  if (final === original) {
    console.log(`unchanged  ${entry.file}`);
    continue;
  }
  await writeFile(filePath, final);
  totalReplacements += entry.replacements.length;
  console.log(`rewrote    ${entry.file} (${entry.replacements.length} replacement${entry.replacements.length === 1 ? "" : "s"})`);
}

console.log(`\nDone. ${edits.length} files, ${totalReplacements} replacements.`);
