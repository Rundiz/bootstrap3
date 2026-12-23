# AI agents security scan guide.

This document defines the security scan and remediation workflow for **Rundiz/bootstrap3** (<https://github.com/Rundiz/bootstrap3>) so that maintainers and AI agents follow consistent scope, rules, and output format.

## 1. Scope & Focus

### In Scope (Must Scan)
Focus only on what gets built, distributed, and used by developers with their end users:
- Runtime JavaScript sources (`js/*.js`) and runtime wrapper code (`grunt/configBridge.json`, `dist/js/npm.js`, `package.js`)
- Compiled distribution outputs (`dist/js/*`, `dist/css/*`, `dist/fonts/*`)
- Stylesheet sources (`less/**/*.less`)
- Bundled font and static assets (`fonts/*`)
- Developer-facing starter templates and runtime dependency declarations (`docs/_includes/getting-started/template.html`, `docs/_includes/footer.html`, `bower.json`, `composer.json`, `package.json` runtime metadata)

### Out of Scope (Ignore)
- Build-only and development-only tooling (`devDependencies` such as Grunt, Karma, Stylelint, JSHint, JSCS, etc.) that do not run between developers' applications and their end users, especially legacy build packages that cannot easily be updated via `npm audit fix`.

## 2. How to Perform the Scan

1. **Check Known Advisories & CVEs:**
   - Search public vulnerability databases (NVD, CVE, GitHub Advisory Database) for Bootstrap 3 CVEs (including post-EOL disclosures) and verify whether each is unpatched, already patched, or officially rejected/disputed.
2. **Static Code Review:**
   - Audit every file in `js/*.js` for DOM XSS, DOM clobbering, HTML sanitizer bypasses, unsafe jQuery `$()` selector/HTML parsing, CSS selector injection, unvalidated dynamic method calls (`data[action]()`), prototype pollution, and unsafe remote HTML/script loading (e.g. `.load()`).
   - Audit `less/**/*.less` and `fonts/*.svg` for unsafe directives (`expression()`, `behavior:`, external `@import`, `javascript:`, `<script>`, inline event handlers).
   - Check recommended runtime libraries (such as jQuery versions in starter templates) for known CVEs.

## 3. Fix & Compatibility Rules

- **Do NOT modify any source code during the scan phase.** Only scan, analyze, and write the plan first. Wait for human review and explicit approval before making code changes.
- **Keep backward compatibility as much as possible.** Avoid breaking existing Bootstrap 3 markup, attributes, and JavaScript usage.
- **No new features and no new options.** This project does not accept feature requests; security fixes must NOT introduce new configuration options, new data attributes, or new public APIs.
- Follow existing code style and linter configurations (`js/.jshintrc`, `js/.jscsrc`, `grunt/.stylelintrc`).
- Never run git commands that modify repository history or staging state (`git add`, `git commit`, `git push`, etc.).

## 4. Required Output Format

Save the scan report and proposed fix plan as a Markdown file inside a folder at the project root:

```text
.agents_security_scan/security-scan-plan.md
```

The report should include:
- A summary table (ID, severity, CVE/CWE reference, component/file, short description).
- Detailed findings with exact file paths, line numbers, root cause, and proposed fix (explaining backward-compatibility impact and offering options when trade-offs exist, without adding new options/features).
- A section listing already-patched historical CVEs, rejected/disputed CVEs, and audited clean assets so future reviewers have a clear baseline.
- A verification plan to run after approval.

## 5. Build, Test, and Browser Verification (After Approval)

- For Windows user, this project uses Docker on Windows to run Node/Grunt builds, tests, and Jekyll docs live reload (see `README.md` for command templates).
- After applying approved fixes:
  1. Add or update QUnit unit tests in `js/tests/unit/` to cover each security fix and prevent regressions.
  2. Rebuild distribution assets and run lint/test tasks via Docker.
  3. If visual or interactive verification is needed, start the docs/test server via Docker and verify the result in a browser.
