# Feedback from the website

```
"Report a problem"  →  Google Form  →  GitHub issue, labelled "feedback"
                                             ↓  you add the label "claude"
                                       an agent opens a pull request  →  you merge it, and the website updates
```

The form sends along what was on screen: the dance or move, the step, the dancer they had clicked, warnings and a link.
The button only appears once `src/feedback/formLink.ts` has a link, so nothing changes on the website before then.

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

## Setting up the agent

1. **Install the Claude app** on this repository: <https://github.com/apps/claude>.
2. **Add a secret** under *Settings → Secrets and variables → Actions*. Either `CLAUDE_CODE_OAUTH_TOKEN`, which
   `claude setup-token` prints if you have a Pro or Max plan, or `ANTHROPIC_API_KEY`.
3. **Make a label** called `claude`.

## Handling reports

Read the report, then add the label `claude` if it's worth doing. Remove it and add it again to have another try, for
instance after explaining in a comment what you'd like instead. [`claude.yml`](../.github/workflows/claude.yml) has the
instructions the agent gets.

- **Always read a report before adding the label.** Anyone can send one, and it can contain instructions meant for the
  agent. The issues are made with your token, so GitHub shows them as yours even though somebody else wrote them.
- Look at the pull request before merging it too. To watch the dance, run `gh pr checkout <number>` and `npm run dev`.
- After 20 issues in a day the rest of the reports stay in the form's own answers. `MOST_ISSUES_A_DAY` in the script
  changes that.
