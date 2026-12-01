# Completed Assignments

This directory contains completed assignment solutions for the **AI Engineering** course, kept separate from the upstream `assignments/`, `notes/`, `studyAssist/`, and `agents/` directories so upstream updates can be pulled cleanly without merge conflicts.

## Repository Workflow

- `upstream` → Instructor repository (`https://github.com/mrinal1224/L-D_AI-Batch-2028-B.git`)
- `origin` → Student fork (`https://github.com/raghav095/L-D_AI-Batch-2028-B.git`)

### Syncing future updates from instructor
```bash
git fetch upstream
git merge upstream/master
```

### Pushing completed assignments to your fork
```bash
git add completed-assignments
git commit -m "Complete Week 1 assignments"
git push origin master
```

## Weeks

- [Week 1](week-1/README.md) — Gemini SDK, LangChain, Tavily, custom tools, and multi-tool AI agents (6 assignments)
