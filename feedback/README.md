# Feedback from the website

```
"Report a problem", or "Submit" in a builder
                     ↓
                Google Form  →  GitHub issue, labelled "feedback"
                                             ↓  you run /work-on-feedback in Claude Code
                                       a fix to look at on your computer  →  you push it, and the website updates
```

The form sends along what was on screen: the dance or move, the step, the dancer they had clicked, warnings and a link.
A submitted move or dance comes with its formation, what it's made of, how long it takes and a link that opens it.
The buttons only appear once `src/feedback/formLink.ts` has a link, so nothing changes on the website before then.

## Setting up the form

1. **Make a GitHub token** at <https://github.com/settings/personal-access-tokens/new>. Under *Repository access* choose
   only this repository, and under *Permissions* give it *Issues: Read and write*, and nothing else. When it expires,
   make a new one and repeat step 3.
2. **Make a script** at <https://script.google.com/create>, and replace what's there with all of
   [`googleForm.gs`](googleForm.gs).
3. **Add the token**: in *Project Settings*, under *Script Properties*, add `GITHUB_TOKEN` with the token as its value.
   Don't put it in the code or in this repository.
4. **Run `setUp`** from the editor, and allow what it asks for. Google warns that it hasn't checked the app, because
   it's your own.
5. **Copy the link it prints** into `src/feedback/formLink.ts`. If it also prints a warning about signing in, do what
   that says first.

Then send a report yourself to try it out. An issue should appear within a minute or so.

You can change the form afterwards, but the script finds the answers by the names of the two questions, so change those
in the script too. Leave *Collect email addresses* off and don't add file uploads: both make people sign in to Google.

## Working on reports

In Claude Code, in this repository:

- `/work-on-feedback` lists what's open, and asks which ones to do
- `/work-on-feedback 2` works on issue 2

It reproduces the problem, fixes it, runs the tests and commits, and then tells you where to see it. Nothing is pushed
until you say so. The issue closes by itself once the fix is on `main`. The instructions are in
[`SKILL.md`](../.claude/skills/work-on-feedback/SKILL.md).

- Anyone can send a report, and it can contain instructions meant for the agent. The issues are made with your token, so
  GitHub shows them as yours even though somebody else wrote them. The skill says to treat them as descriptions only.
- After 20 issues in a day the rest of the reports stay in the form's own answers. `MOST_ISSUES_A_DAY` in the script
  changes that.
