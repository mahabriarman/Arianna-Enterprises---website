# Arianna Enterprises — Git Workflow

**Admin:** @mahabriarman

## 1. Clone repository (first time only)

```powershell
git clone https://github.com/mahabriarman/Arianna-Enterprises---website.git
cd Arianna-Enterprises---website
```

## 2. Pull latest code

```powershell
git switch main
git pull --ff-only origin main
```

## 3. Create your branch

Format: `name/issue-number-description`

Example for issue #12:

```powershell
git switch -c rahul/12-fix-navbar
```

## 4. Make changes

Complete your assigned task and save your files.

## 5. Commit changes

```powershell
git status
git add .
git commit -m "Fix navigation bar (#12)"
```

Check all changed files before using `git add .`.

## 6. Push your branch

```powershell
git push -u origin HEAD
```

For subsequent changes, use `git push`.

## 7. Create Pull Request

- Open the repository on GitHub.
- Click **Compare & pull request**.
- Select `main` as the base branch.
- Add `Closes #12` in the description.
- Request review from @mahabriarman.
- Wait for CI and admin approval.

## Important Rules

- Never push directly to `main`.
- Create a separate branch for every issue.
- Never commit `.env` or `node_modules`.
- Fix requested changes on the same branch.
- Only the admin can merge pull requests.
- Pull the latest `main` before starting another task.