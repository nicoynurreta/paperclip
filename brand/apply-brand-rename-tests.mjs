/**
 * Update test assertions that hardcoded the old "Paperclip" brand name to
 * match the rebranded UI. Fixtures used as sample data (company names,
 * project names like "Paperclip App") are intentionally NOT touched — they
 * exercise rendering, not branding.
 */

import { readFile, writeFile } from "node:fs/promises";
import path from "node:path";
import { fileURLToPath } from "node:url";

const HERE = path.dirname(fileURLToPath(import.meta.url));
const UI_SRC = path.resolve(HERE, "..", "ui", "src");

const edits = [
  {
    file: "components/SidebarAccountMenu.test.tsx",
    replacements: [
      {
        old: '    expect(document.body.textContent).toContain("Paperclip v1.2.3");',
        new: '    expect(document.body.textContent).toContain("Jibby v1.2.3");',
      },
    ],
  },
  {
    file: "components/SystemNotice.test.tsx",
    replacements: [
      {
        old: '        body="Paperclip needs a disposition before this issue can continue."',
        new: '        body="Jibby needs a disposition before this issue can continue."',
      },
      {
        old: '      "Paperclip needs a disposition before this issue can continue.",',
        new: '      "Jibby needs a disposition before this issue can continue.",',
      },
    ],
  },
  {
    file: "components/IssueChatThreadSystemNotice.test.tsx",
    replacements: [
      {
        all: true,
        old: '      body: "Paperclip needs a disposition before this issue can continue.",',
        new: '      body: "Jibby needs a disposition before this issue can continue.",',
      },
      {
        old: '    expect(container.textContent).toContain("Paperclip needs a disposition");',
        new: '    expect(container.textContent).toContain("Jibby needs a disposition");',
      },
      {
        old: '  it("labels system notice source as Paperclip when no run agent can be resolved", () => {',
        new: '  it("labels system notice source as Jibby when no run agent can be resolved", () => {',
      },
      {
        old: '    expect(status?.textContent).toContain("Paperclip");',
        new: '    expect(status?.textContent).toContain("Jibby");',
      },
      {
        old: '  it("falls back to Paperclip in the system notice header when run agent is unknown to agentMap", () => {',
        new: '  it("falls back to Jibby in the system notice header when run agent is unknown to agentMap", () => {',
      },
      {
        old: '    expect(sourceLink?.textContent).toBe("Paperclip");',
        new: '    expect(sourceLink?.textContent).toBe("Jibby");',
      },
      {
        old: '    expect(row?.textContent).not.toContain("Paperclip needs a disposition before this issue can continue.");',
        new: '    expect(row?.textContent).not.toContain("Jibby needs a disposition before this issue can continue.");',
      },
    ],
  },
  {
    file: "context/BreadcrumbContext.test.tsx",
    replacements: [
      {
        old: '  it("builds page titles with the selected company name before Paperclip", () => {',
        new: '  it("builds page titles with the selected company name before the brand name", () => {',
      },
      {
        old: '      "Inbox • Anachronist Wiki • Paperclip",',
        new: '      "Inbox • Anachronist Wiki • Jibby",',
      },
      {
        old: '    ).toBe("PAP-3515 • Issues • Anachronist Wiki • Paperclip");',
        new: '    ).toBe("PAP-3515 • Issues • Anachronist Wiki • Jibby");',
      },
      {
        old: '    expect(buildDocumentTitle([{ label: "Inbox" }], "  ")).toBe("Inbox • Paperclip");',
        new: '    expect(buildDocumentTitle([{ label: "Inbox" }], "  ")).toBe("Inbox • Jibby");',
      },
      {
        old: '    expect(buildDocumentTitle([], null)).toBe("Paperclip");',
        new: '    expect(buildDocumentTitle([], null)).toBe("Jibby");',
      },
    ],
  },
  {
    file: "pages/secrets/ImportFromVaultDialog.test.tsx",
    replacements: [
      {
        old: '    expect(document.body.textContent?.toLowerCase()).toContain("a paperclip secret already uses this");',
        new: '    expect(document.body.textContent?.toLowerCase()).toContain("a jibby secret already uses this");',
      },
    ],
  },
  {
    file: "pages/InviteLanding.test.tsx",
    replacements: [
      {
        old: '    expect(container.textContent).toContain("You\'ve been invited to join Paperclip");',
        new: '    expect(container.textContent).toContain("You\'ve been invited to join Jibby");',
      },
      {
        old: '      "That email and password did not match an existing Paperclip account. Check both fields, or create an account first if you are new here.",',
        new: '      "That email and password did not match an existing Jibby account. Check both fields, or create an account first if you are new here.",',
      },
    ],
  },
];

function applyEdits(source, replacements, filePath) {
  let next = source;
  for (const { old, new: replacement, all } of replacements) {
    const count = next.split(old).length - 1;
    if (count === 0) {
      throw new Error(`No match for in ${filePath}: ${JSON.stringify(old.slice(0, 100))}`);
    }
    if (count > 1 && !all) {
      throw new Error(`Ambiguous match (${count} occurrences) in ${filePath}: ${JSON.stringify(old.slice(0, 100))}`);
    }
    next = all ? next.split(old).join(replacement) : next.replace(old, replacement);
  }
  return next;
}

let totalReplacements = 0;
for (const entry of edits) {
  const filePath = path.join(UI_SRC, entry.file);
  const original = await readFile(filePath, "utf8");
  const after = applyEdits(original, entry.replacements, entry.file);
  if (after === original) {
    console.log(`unchanged  ${entry.file}`);
    continue;
  }
  await writeFile(filePath, after);
  totalReplacements += entry.replacements.length;
  console.log(`rewrote    ${entry.file} (${entry.replacements.length} replacement${entry.replacements.length === 1 ? "" : "s"})`);
}

console.log(`\nDone. ${edits.length} files, ${totalReplacements} replacement specs (some applied to multiple occurrences via all:true).`);
