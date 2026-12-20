# Contribution Guidelines

## Rules for Contributors

1. Do not directly push code to the main branch.
2. Select an existing issue before starting work.
3. Request assignment of the issue from the repository admin.
4. Create a separate branch using the following naming convention:

   `name/issue-number-short-description`

   Example: `rahul/12-fix-navbar`

5. Make changes only related to the assigned issue.
6. Write meaningful commit messages.
7. Push your changes to your own branch.
8. Create a pull request targeting the main branch.
9. Mention `Closes #issue-number` in the pull request description.
10. Wait for the repository admin to review your changes.
11. Resolve all requested changes and review comments.
12. Only the repository admin is authorized to merge pull requests.

**Repository Admin:** @mahabriarman

Pull requests that do not follow these guidelines may be rejected.

## Local code quality checks

Use Node.js 24 (the same major version as CI) and run these commands from the
repository root after cloning or when dependencies change:

```sh
npm ci
npm ci --prefix client
npm ci --prefix server
```

The root install registers the shared Husky hooks automatically.

- **Before commit:** lint-staged formats staged files with Prettier and checks
  staged frontend and backend JavaScript with ESLint. Review the changes before
  committing. Unstaged application files are not intentionally reformatted.
- **Before push:** the hook runs frontend linting, backend linting and syntax
  validation, existing test scripts (when present), and existing build scripts.
  A failing command blocks the push.
- You can run the full local gate on demand with `npm run quality:check`.

The GitHub CI workflow and required Quality Gate remain independent checks:
local hooks are not a substitute for pull request validation. Do not bypass
hooks to submit failing code. Tests and backend builds run only when those
scripts are defined; adding real tests is a separate task.
