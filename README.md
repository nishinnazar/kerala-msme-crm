# Kerala MSME CRM

A downloadable, local-first enquiry tracker for small businesses in Kerala. The first prototype is intended for a small pilot. Reaching about 6,000 MSMEs is a goal, not current usage.

## Start
1. Unzip the download and open `index.html` in a current browser. No install, account, or server is required.
2. Add a lead and its follow-up date. Use the stage selector to move it through the pipeline. Demo data is fictional.
3. Export a JSON backup regularly. Import restores a backup after confirmation. Only import backups you trust.

Lead data stays in this browser profile. There is no cloud sync, authentication, team access or messaging integration. Anyone with access to that browser profile may be able to see local data. Keep exported files private; they contain the contacts you entered. Use fictional data for training. Browser storage can be cleared and some browsers restrict storage for local files; if so, serve locally with `python3 -m http.server 8000 --bind 127.0.0.1` and open `http://127.0.0.1:8000`.

## AI-assisted follow-up
The app prepares an editable prompt for an AI assistant using only the selected stage, output language, and follow-up timing. It does not include names, phone numbers, notes or addresses and does not send anything. Paste the prompt manually into an AI service if you choose. A human reviews any draft before sending it. There is no model or API built into this prototype.

## Maintenance
Ownership and maintainership are separate. Record real responsibilities (issue triage, PR review, releases) in public project history as people take them on. No other maintainer is claimed by this starter. File issues with synthetic reproducible examples, never customer data.

License: Apache-2.0. This standalone project does not use Rapid AI source code or customer data.
