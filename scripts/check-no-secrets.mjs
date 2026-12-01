import { execFileSync } from "node:child_process";
import { readFileSync } from "node:fs";

const stagedOnly = process.argv.includes("--staged");
const gitArgs = stagedOnly
  ? ["diff", "--cached", "--name-only", "--diff-filter=ACMR", "-z"]
  : ["ls-files", "-z"];
const output = execFileSync("git", gitArgs, { encoding: "utf8" });
const files = output.split("\0").filter(Boolean);

const forbiddenPaths = [
  /(^|\/)(?:\.secrets|state|downloads|codex-bridge)(?:\/|$)/i,
  /(^|\/)\.env(?:\.|$)/i,
  /\.(?:sqlite3?|db|pem|key|p12|pfx)$/i,
];
const forbiddenContent = [
  ["OpenAI/API key", /\bsk-[A-Za-z0-9_-]{16,}\b/],
  ["GitHub token", /\b(?:ghp_|github_pat_)[A-Za-z0-9_]{16,}\b/],
  ["private key", /-----BEGIN (?:RSA |OPENSSH |EC )?PRIVATE KEY-----/],
  ["Feishu secret", /\bFEISHU_APP_SECRET\s*[=:]\s*[^\s"']{8,}/i],
  ["API key assignment", /\b(?:OPENAI|ANTHROPIC)_API_KEY\s*[=:]\s*[^\s"']{8,}/i],
  ["Feishu app ID", /\bcli_[A-Za-z0-9]{12,}\b/],
  ["Feishu chat ID", /\boc_[A-Za-z0-9]{20,}\b/],
  ["Feishu websocket credential", /[?&](?:access_key|ticket)=[^&\s]+/i],
  ["Windows user path", /[A-Z]:\\Users\\[^\\\s]+\\/i],
  ["personal email", /\b[A-Z0-9._%+-]+@(?:gmail|qq|outlook|163|126)\.com\b/i],
];

const findings = [];
for (const file of files) {
  if (file === "scripts/check-no-secrets.mjs") continue;
  if (file === ".env.example") {
    // Placeholder examples are allowed, but their content is still scanned below.
  } else if (forbiddenPaths.some((pattern) => pattern.test(file))) {
    findings.push(`${file}: forbidden sensitive path`);
    continue;
  }
  let content;
  try {
    content = readFileSync(file, "utf8");
  } catch {
    continue;
  }
  for (const [label, pattern] of forbiddenContent) {
    if (pattern.test(content)) findings.push(`${file}: ${label}`);
  }
}

if (findings.length) {
  console.error("Sensitive data check failed (values are intentionally hidden):");
  for (const finding of findings) console.error(`- ${finding}`);
  process.exit(1);
}
console.log(`Sensitive data check passed for ${files.length} file(s).`);
