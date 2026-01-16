# GitHub Upload Guide

## Important: Environment Variables

**NEVER commit your `.env` or `.env.local` file to GitHub!**

The `.gitignore` file is already configured to exclude:
- `.env`
- `.env.local`
- `.env*.local`

## Steps to Upload to GitHub:

### 1. Check what will be uploaded:
```bash
git status
```

### 2. Make sure .env files are not tracked:
```bash
# If .env was already tracked, remove it from git (but keep the file):
git rm --cached .env.local
git rm --cached .env
```

### 3. Add all files (except .env):
```bash
git add .
```

### 4. Commit:
```bash
git commit -m "Initial commit: Rounak Tasks - AI-powered task manager"
```

### 5. Create repository on GitHub and push:
```bash
git remote add origin https://github.com/your-username/your-repo-name.git
git branch -M main
git push -u origin main
```

## For Other Developers:

When someone clones your repo, they need to:
1. Copy `.env.example` to `.env.local`
2. Add their own `GEMINI_API_KEY`

## Verify .env is NOT in Git:

Before pushing, verify:
```bash
git ls-files | grep .env
```

If this returns nothing, you're good to go! ✅
