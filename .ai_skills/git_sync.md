# Git Sync Skill

## Description
This skill automates the process of recording code modifications and pushing them to the remote GitHub repository.

## Triggers
Execute this skill automatically at the end of any conversation turn or task where code modifications have been made.

## Steps
1. Open terminal and ensure working directory is the project root.
2. Run `git add .` to stage all modifications.
3. Generate a concise, descriptive commit message based on the changes made during the task.
4. Run `git commit -m "<commit message>"` to record the changes.
5. Run `git push origin main` to synchronize changes with the remote GitHub repository (https://github.com/leedusty91-prog).

## Error Handling
- If `git push` fails due to remote being ahead, attempt `git pull --rebase origin main` before pushing again.
- If the remote repository does not exist, remind the user to create it on GitHub.
