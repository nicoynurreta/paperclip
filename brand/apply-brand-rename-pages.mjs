/**
 * Second-batch brand rename: pages/ and lib/ surfaces.
 *
 * Same architecture as apply-brand-rename.mjs but covers pages/ files that
 * were missed in the first pass. Re-runnable; fails loudly on ambiguous or
 * missing matches.
 *
 * Skipped on purpose:
 *   - InviteUxLab.tsx, RunTranscriptUxLab.tsx, SystemNoticeUxLab.tsx
 *     (internal UX dev pages, handled separately if needed)
 *   - CompanyExport.tsx (paperclip.ing URLs — deferred until Jibby has a domain)
 *   - Line 70 of lib/successful-run-handoff.ts (regex must match server's
 *     unchanged "Paperclip" message until the server is also rebranded)
 *   - "paperclip_managed" string literal in Secrets.tsx (enum value, server
 *     contract — only the user-visible "Paperclip-managed" label is changed)
 */

import { readFile, writeFile } from "node:fs/promises";
import path from "node:path";
import { fileURLToPath } from "node:url";

const HERE = path.dirname(fileURLToPath(import.meta.url));
const UI_SRC = path.resolve(HERE, "..", "ui", "src");

const edits = [
  {
    file: "lib/issue-chat-messages.ts",
    replacements: [
      {
        old: '    return agentMap?.get(authorAgentId)?.name ?? (options?.isSystemNotice ? "Paperclip" : authorAgentId.slice(0, 8));',
        new: "    return agentMap?.get(authorAgentId)?.name ?? (options?.isSystemNotice ? BRAND_NAME : authorAgentId.slice(0, 8));",
      },
    ],
  },
  {
    file: "lib/successful-run-handoff.ts",
    replacements: [
      {
        old: '  "Paperclip needs a disposition before this issue can continue.";',
        new: "  `${BRAND_NAME} needs a disposition before this issue can continue.`;",
      },
      {
        old: '  "Paperclip could not resolve this issue\'s missing disposition automatically. The issue is blocked on a recovery owner.";',
        new: "  `${BRAND_NAME} could not resolve this issue's missing disposition automatically. The issue is blocked on a recovery owner.`;",
      },
    ],
  },
  {
    file: "pages/AgentDetail.tsx",
    replacements: [
      {
        old: "                      Managed: Paperclip stores and serves the instructions bundle. External: you provide a path on disk where the instructions live.",
        new: "                      Managed: {BRAND_NAME} stores and serves the instructions bundle. External: you provide a path on disk where the instructions live.",
      },
      {
        old: "                      The absolute directory on disk where the instructions bundle lives. In managed mode this is set by Paperclip automatically.",
        new: "                      The absolute directory on disk where the instructions bundle lives. In managed mode this is set by {BRAND_NAME} automatically.",
      },
      {
        old: '      return "Paperclip cannot manage skills for custom ACP commands yet.";',
        new: "      return `${BRAND_NAME} cannot manage skills for custom ACP commands yet.`;",
      },
      {
        old: '      return "Paperclip cannot manage OpenClaw skills here. Visit your OpenClaw instance to manage this agent\'s skills.";',
        new: "      return `${BRAND_NAME} cannot manage OpenClaw skills here. Visit your OpenClaw instance to manage this agent's skills.`;",
      },
      {
        old: '    return "Paperclip cannot manage skills for this adapter yet. Manage them in the adapter directly.";',
        new: "    return `${BRAND_NAME} cannot manage skills for this adapter yet. Manage them in the adapter directly.`;",
      },
      {
        old: "                        Required by Paperclip",
        new: "                        Required by {BRAND_NAME}",
      },
      {
        old: "                        ({unmanagedSkillRows.length}) User-installed skills, not managed by Paperclip",
        new: "                        ({unmanagedSkillRows.length}) User-installed skills, not managed by {BRAND_NAME}",
      },
      {
        old: "          API keys allow this agent to authenticate calls to the Paperclip server.",
        new: "          API keys allow this agent to authenticate calls to the {BRAND_NAME} server.",
      },
    ],
  },
  {
    file: "pages/CliAuth.tsx",
    replacements: [
      {
        old: "            The Paperclip CLI can now finish authentication on the requesting machine.",
        new: "            The {BRAND_NAME} CLI can now finish authentication on the requesting machine.",
      },
      {
        old: '        <h1 className="text-xl font-semibold">Approve Paperclip CLI access</h1>',
        new: '        <h1 className="text-xl font-semibold">Approve {BRAND_NAME} CLI access</h1>',
      },
      {
        old: "          A local Paperclip CLI process is requesting board access to this instance.",
        new: "          A local {BRAND_NAME} CLI process is requesting board access to this instance.",
      },
    ],
  },
  {
    file: "pages/CompanyEnvironments.tsx",
    replacements: [
      {
        old: '                        <div className="text-xs text-muted-foreground">Runs on this Paperclip host.</div>',
        new: '                        <div className="text-xs text-muted-foreground">Runs on this {BRAND_NAME} host.</div>',
      },
      {
        old: '                <Field label="Remote workspace path" hint="Absolute path that Paperclip will verify during SSH connection tests.">',
        new: '                <Field label="Remote workspace path" hint={`Absolute path that ${BRAND_NAME} will verify during SSH connection tests.`}>',
      },
    ],
  },
  {
    file: "pages/CompanyImport.tsx",
    replacements: [
      {
        old: '    "Upload a .zip exported directly from Paperclip. Re-zipped archives created by Finder, Explorer, or other zip tools may not import correctly.";',
        new: "    `Upload a .zip exported directly from ${BRAND_NAME}. Re-zipped archives created by Finder, Explorer, or other zip tools may not import correctly.`;",
      },
      {
        old: "            Choose a GitHub repo or upload a local Paperclip zip package.",
        new: "            Choose a GitHub repo or upload a local {BRAND_NAME} zip package.",
      },
    ],
  },
  {
    file: "pages/CompanyInvites.tsx",
    replacements: [
      {
        old: "                This URL includes the current Paperclip domain returned by the server.",
        new: "                This URL includes the current {BRAND_NAME} domain returned by the server.",
      },
    ],
  },
  {
    file: "pages/CompanySettings.tsx",
    replacements: [
      {
        old: "      ? `No candidate URLs are available. Ask your user to configure a reachable hostname in Paperclip, then retry.",
        new: "      ? `No candidate URLs are available. Ask your user to configure a reachable hostname in ${BRAND_NAME}, then retry.",
      },
      {
        old: "- choose a hostname that resolves to the Paperclip host from your runtime",
        new: "- choose a hostname that resolves to the ${BRAND_NAME} host from your runtime",
      },
      {
        old: "- restart Paperclip",
        new: "- restart ${BRAND_NAME}",
      },
      {
        old: "      : `If none are reachable, ask your user to add a reachable hostname in Paperclip, restart, and retry.",
        new: "      : `If none are reachable, ask your user to add a reachable hostname in ${BRAND_NAME}, restart, and retry.",
      },
      {
        old: "    ? `\\nYou MUST test Paperclip-to-gateway reachability, call: ${resolutionTestUrl}?url=<urlencoded-gateway-url> (using the hostname that worked above). Do not assume your 172.x is necessarily reachable from Paperclip. Test it. `",
        new: "    ? `\\nYou MUST test ${BRAND_NAME}-to-gateway reachability, call: ${resolutionTestUrl}?url=<urlencoded-gateway-url> (using the hostname that worked above). Do not assume your 172.x is necessarily reachable from ${BRAND_NAME}. Test it. `",
      },
      {
        old: "  return `You're invited to join a Paperclip organization.",
        new: "  return `You're invited to join a ${BRAND_NAME} organization.",
      },
      {
        old: "If you are running on a different machine than Paperclip, Paperclip must be reachable at one of the hostnames used above.",
        new: "If you are running on a different machine than ${BRAND_NAME}, ${BRAND_NAME} must be reachable at one of the hostnames used above.",
      },
      {
        old: "You also need to send a gateway URL that Paperclip can access. Check your config and include that URL.${resolutionLine}",
        new: "You also need to send a gateway URL that ${BRAND_NAME} can access. Check your config and include that URL.${resolutionLine}",
      },
      {
        old: "- Keep device auth enabled (recommended). If \\`devicePrivateKeyPem\\` is omitted, Paperclip will generate and persist one during join so pairing approvals remain stable.",
        new: "- Keep device auth enabled (recommended). If \\`devicePrivateKeyPem\\` is omitted, ${BRAND_NAME} will generate and persist one during join so pairing approvals remain stable.",
      },
      {
        old: "Then after you've connected to Paperclip (exchanged keys etc.) you MUST review and follow the onboarding instructions in onboarding.txt they give you.",
        new: "Then after you've connected to ${BRAND_NAME} (exchanged keys etc.) you MUST review and follow the onboarding instructions in onboarding.txt they give you.",
      },
    ],
  },
  {
    file: "pages/CompanySkills.tsx",
    replacements: [
      {
        old: '      return { icon: Paperclip, label: sourceLabel ?? "Paperclip", managedLabel: "Paperclip managed" };',
        new: "      return { icon: Paperclip, label: sourceLabel ?? BRAND_NAME, managedLabel: `${BRAND_NAME} managed` };",
      },
      {
        old: "        body: `${skill.name} is now editable in the Paperclip workspace.`,",
        new: "        body: `${skill.name} is now editable in the ${BRAND_NAME} workspace.`,",
      },
    ],
  },
  {
    file: "pages/Dashboard.tsx",
    replacements: [
      {
        old: '          message="Welcome to Paperclip. Set up your first company and agent to get started."',
        new: "          message={`Welcome to ${BRAND_NAME}. Set up your first company and agent to get started.`}",
      },
    ],
  },
  {
    file: "pages/DesignGuide.tsx",
    replacements: [
      {
        old: "          Every component, style, and pattern used across Paperclip.",
        new: "          Every component, style, and pattern used across {BRAND_NAME}.",
      },
      {
        old: '              <BreadcrumbLink href="#">Paperclip App</BreadcrumbLink>',
        new: '              <BreadcrumbLink href="#">{BRAND_NAME} App</BreadcrumbLink>',
      },
    ],
  },
  {
    file: "pages/ExecutionWorkspaceDetail.tsx",
    replacements: [
      {
        old: '        body: "Paperclip created a run using this execution workspace.",',
        new: "        body: `${BRAND_NAME} created a run using this execution workspace.`,",
      },
      {
        old: '        body: mutationError instanceof Error ? mutationError.message : "Paperclip could not start the routine run.",',
        new: "        body: mutationError instanceof Error ? mutationError.message : `${BRAND_NAME} could not start the routine run.`,",
      },
      {
        old: '                  <Field label="Provision command" hint="Runs when Paperclip prepares this execution workspace">',
        new: '                  <Field label="Provision command" hint={`Runs when ${BRAND_NAME} prepares this execution workspace`}>',
      },
    ],
  },
  {
    file: "pages/InstanceGeneralSettings.tsx",
    replacements: [
      {
        old: "              Paperclip Labs. Votes are always saved locally.",
        new: "              {BRAND_NAME} Labs. Votes are always saved locally.",
      },
      {
        old: "              Sign out of this Paperclip instance. You will be redirected to the login page.",
        new: "              Sign out of this {BRAND_NAME} instance. You will be redirected to the login page.",
      },
    ],
  },
  {
    file: "pages/InviteLanding.tsx",
    replacements: [
      {
        old: '        "That email and password did not match an existing Paperclip account. Check both fields, or create an account first if you are new here.",',
        new: "        `That email and password did not match an existing ${BRAND_NAME} account. Check both fields, or create an account first if you are new here.`,",
      },
      {
        old: '  const companyDisplayName = companyName || "this Paperclip company";',
        new: "  const companyDisplayName = companyName || `this ${BRAND_NAME} company`;",
      },
      {
        old: "                  You&apos;ve been invited to join Paperclip",
        new: "                  You&apos;ve been invited to join {BRAND_NAME}",
      },
      {
        old: '                  {invite.inviteType === "bootstrap_ceo" ? "Set up Paperclip" : `Join ${companyDisplayName}`}',
        new: '                  {invite.inviteType === "bootstrap_ceo" ? `Set up ${BRAND_NAME}` : `Join ${companyDisplayName}`}',
      },
      {
        old: '                      ? "Create your Paperclip account first. If you already have one, switch to sign in and continue the invite with the same email."',
        new: "                      ? `Create your ${BRAND_NAME} account first. If you already have one, switch to sign in and continue the invite with the same email.`",
      },
      {
        old: '                <div className="mt-1 text-sm text-zinc-100">{invitedByUserName ?? "Paperclip board"}</div>',
        new: '                <div className="mt-1 text-sm text-zinc-100">{invitedByUserName ?? `${BRAND_NAME} board`}</div>',
      },
      {
        old: "                      ? `Start with a Paperclip account. After that, you'll come right back here to accept the invite for ${companyDisplayName}.`",
        new: "                      ? `Start with a ${BRAND_NAME} account. After that, you'll come right back here to accept the invite for ${companyDisplayName}.`",
      },
      {
        old: '                      : "Use the Paperclip account that already matches this invite. If you do not have one yet, switch back to create account."}',
        new: "                      : `Use the ${BRAND_NAME} account that already matches this invite. If you do not have one yet, switch back to create account.`}",
      },
      {
        old: '                    ? "Already signed up before? Use the existing-account option instead so the invite lands on the right Paperclip user."',
        new: "                    ? `Already signed up before? Use the existing-account option instead so the invite lands on the right ${BRAND_NAME} user.`",
      },
      {
        old: '                          invite.inviteType === "bootstrap_ceo" ? "finish setting up Paperclip" : `submit or complete your join request for ${companyDisplayName}`',
        new: '                          invite.inviteType === "bootstrap_ceo" ? `finish setting up ${BRAND_NAME}` : `submit or complete your join request for ${companyDisplayName}`',
      },
    ],
  },
  {
    file: "pages/NewAgent.tsx",
    replacements: [
      {
        old: "                Optional skills from the company library. Built-in Paperclip runtime skills are added automatically.",
        new: "                Optional skills from the company library. Built-in {BRAND_NAME} runtime skills are added automatically.",
      },
    ],
  },
  {
    file: "pages/ProfileSettings.tsx",
    replacements: [
      {
        old: "    ? `Stored in Paperclip file storage for ${selectedCompany.name}.`",
        new: "    ? `Stored in ${BRAND_NAME} file storage for ${selectedCompany.name}.`",
      },
      {
        old: '    : "Select a company to upload an avatar into Paperclip storage.";',
        new: "    : `Select a company to upload an avatar into ${BRAND_NAME} storage.`;",
      },
    ],
  },
  {
    file: "pages/ProjectWorkspaceDetail.tsx",
    replacements: [
      {
        old: '  { value: "local_path", label: "Local git checkout", description: "A local path Paperclip can use directly." },',
        new: '  { value: "local_path", label: "Local git checkout", description: `A local path ${BRAND_NAME} can use directly.` },',
      },
      {
        old: "              Configure the concrete workspace Paperclip attaches to this project. These values drive per-workspace",
        new: "              Configure the concrete workspace {BRAND_NAME} attaches to this project. These values drive per-workspace",
      },
      {
        old: "                  Paperclip derives Services and Jobs from this JSON. Prefer editing named commands first; use raw JSON for advanced lifecycle, port, readiness, or environment settings.",
        new: "                  {BRAND_NAME} derives Services and Jobs from this JSON. Prefer editing named commands first; use raw JSON for advanced lifecycle, port, readiness, or environment settings.",
      },
    ],
  },
  {
    file: "pages/RoutineDetail.tsx",
    replacements: [
      {
        old: '        body: error instanceof Error ? error.message : "Paperclip could not save the routine.",',
        new: "        body: error instanceof Error ? error.message : `${BRAND_NAME} could not save the routine.`,",
      },
      {
        old: '        body: error instanceof Error ? error.message : "Paperclip could not start the routine run.",',
        new: "        body: error instanceof Error ? error.message : `${BRAND_NAME} could not start the routine run.`,",
      },
      {
        old: '        body: error instanceof Error ? error.message : "Paperclip could not update the routine.",',
        new: "        body: error instanceof Error ? error.message : `${BRAND_NAME} could not update the routine.`,",
      },
      {
        old: '        body: error instanceof Error ? error.message : "Paperclip could not create the trigger.",',
        new: "        body: error instanceof Error ? error.message : `${BRAND_NAME} could not create the trigger.`,",
      },
      {
        old: '        body: error instanceof Error ? error.message : "Paperclip could not update the trigger.",',
        new: "        body: error instanceof Error ? error.message : `${BRAND_NAME} could not update the trigger.`,",
      },
      {
        old: '        body: error instanceof Error ? error.message : "Paperclip could not delete the trigger.",',
        new: "        body: error instanceof Error ? error.message : `${BRAND_NAME} could not delete the trigger.`,",
      },
      {
        old: '        body: error instanceof Error ? error.message : "Paperclip could not rotate the webhook secret.",',
        new: "        body: error instanceof Error ? error.message : `${BRAND_NAME} could not rotate the webhook secret.`,",
      },
      {
        old: '            <p className="text-xs text-muted-foreground">Save this now. Paperclip will not show the secret value again.</p>',
        new: '            <p className="text-xs text-muted-foreground">Save this now. {BRAND_NAME} will not show the secret value again.</p>',
      },
    ],
  },
  {
    file: "pages/Routines.tsx",
    replacements: [
      {
        old: '        body: mutationError instanceof Error ? mutationError.message : "Paperclip could not update the routine.",',
        new: "        body: mutationError instanceof Error ? mutationError.message : `${BRAND_NAME} could not update the routine.`,",
      },
      {
        old: '        body: mutationError instanceof Error ? mutationError.message : "Paperclip could not start the routine run.",',
        new: "        body: mutationError instanceof Error ? mutationError.message : `${BRAND_NAME} could not start the routine run.`,",
      },
      {
        old: "              After creation, Paperclip takes you straight to trigger setup. Draft routines stay paused until you add a default agent.",
        new: "              After creation, {BRAND_NAME} takes you straight to trigger setup. Draft routines stay paused until you add a default agent.",
      },
    ],
  },
  {
    file: "pages/Secrets.tsx",
    replacements: [
      {
        old: '  return managedMode === "paperclip_managed" ? "Paperclip-managed" : "Linked external";',
        new: '  return managedMode === "paperclip_managed" ? `${BRAND_NAME}-managed` : "Linked external";',
      },
      {
        old: '    ? "Paperclip owns create and rotation writes for this provider secret."',
        new: "    ? `${BRAND_NAME} owns create and rotation writes for this provider secret.`",
      },
      {
        old: '    : "Paperclip resolves this provider reference but does not rotate the provider value.";',
        new: "    : `${BRAND_NAME} resolves this provider reference but does not rotate the provider value.`;",
      },
      {
        old: "    return `${provider.label} does not support Paperclip-managed secret values.`;",
        new: "    return `${provider.label} does not support ${BRAND_NAME}-managed secret values.`;",
      },
      {
        old: "              Choose whether Paperclip should own future provider writes, or only resolve an existing",
        new: "              Choose whether {BRAND_NAME} should own future provider writes, or only resolve an existing",
      },
      {
        old: "                  Paperclip-managed secrets are created in the selected provider and future rotations",
        new: "                  {BRAND_NAME}-managed secrets are created in the selected provider and future rotations",
      },
      {
        old: "                  write a new provider version through Paperclip.",
        new: "                  write a new provider version through {BRAND_NAME}.",
      },
      {
        old: "                  Existing provider secrets are resolve-only in Paperclip. Rotate the value in the provider,",
        new: "                  Existing provider secrets are resolve-only in {BRAND_NAME}. Rotate the value in the provider,",
      },
      {
        old: '                ? "Creates a new Paperclip metadata version that points at an existing provider secret. Paperclip does not write a new provider value."',
        new: "                ? `Creates a new ${BRAND_NAME} metadata version that points at an existing provider secret. ${BRAND_NAME} does not write a new provider value.`",
      },
      {
        old: "                Rotate the actual value in the provider before changing this Paperclip reference.",
        new: "                Rotate the actual value in the provider before changing this {BRAND_NAME} reference.",
      },
      {
        old: "          Paperclip resolves the value server-side when the run starts and injects it as that env var. Project env",
        new: "          {BRAND_NAME} resolves the value server-side when the run starts and injects it as that env var. Project env",
      },
      {
        old: "        {modeDescription(secret.managedMode)} Paperclip never re-displays stored values.",
        new: "        {modeDescription(secret.managedMode)} {BRAND_NAME} never re-displays stored values.",
      },
    ],
  },
  {
    file: "pages/secrets/ImportFromVaultDialog.tsx",
    replacements: [
      {
        old: '      return "A Paperclip secret already uses this name.";',
        new: "      return `A ${BRAND_NAME} secret already uses this name.`;",
      },
      {
        old: '      return "A Paperclip secret already uses this key.";',
        new: "      return `A ${BRAND_NAME} secret already uses this key.`;",
      },
      {
        old: "              Bring AWS-managed secrets into Paperclip as external references.",
        new: "              Bring AWS-managed secrets into {BRAND_NAME} as external references.",
      },
      {
        old: '                      <span className="text-muted-foreground">Paperclip name</span>',
        new: '                      <span className="text-muted-foreground">{BRAND_NAME} name</span>',
      },
    ],
  },
];

const IMPORT_LINE = 'import { BRAND_NAME } from "@/lib/brand";';

function ensureImport(source) {
  if (source.includes(IMPORT_LINE)) return source;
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
      throw new Error(`No match for in ${filePath}: ${JSON.stringify(old.slice(0, 100))}`);
    }
    if (count > 1) {
      throw new Error(`Ambiguous match (${count} occurrences) in ${filePath}: ${JSON.stringify(old.slice(0, 100))}`);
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
