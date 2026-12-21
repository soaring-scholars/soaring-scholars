# Connect the website forms to a Google Sheet

About 10 minutes. Sign in to Chrome as **janelle@soaringscholars.org** before you start.

## 1. Create the sheet

1. Go to **sheets.new**. A blank spreadsheet opens.
2. Click "Untitled spreadsheet" (top left) and name it **Soaring Scholars Website Submissions**.

## 2. Add the script

1. In the sheet's menu, click **Extensions → Apps Script**. A new tab opens with a code editor.
2. Click "Untitled project" at the top and name it **Website Forms**.
3. In the editor, select everything in `Code.gs` (Cmd+A) and delete it.
4. Open `google-apps-script/Code.gs` from the website folder, copy all of it, and paste it into the editor.
5. Click the **Save** icon (floppy disk), or press Cmd+S.

## 3. Test it and grant permission

1. In the toolbar's function dropdown (next to **Debug**), pick **testSetup**.
2. Click **Run**.
3. A box says "Authorization required." Click **Review permissions** and choose your soaringscholars.org account.
4. If you see "Google hasn't verified this app": click **Advanced**, then **Go to Website Forms (unsafe)**. This only means you wrote the script yourself; it isn't published to the public.
5. Click **Allow**. The script asks to edit this spreadsheet and send email as you, for the notification emails.
6. Switch back to the sheet tab. You should see a new **Submissions** tab with a "Setup test" row, and an email in your inbox. Delete the test row if you like (keep row 1, the headers).

## 4. Put it on the web

1. Back in Apps Script, click the blue **Deploy** button (top right) → **New deployment**.
2. Click the gear icon next to "Select type" → **Web app**.
3. Fill in:
   - Description: `Website forms`
   - Execute as: **Me (janelle@soaringscholars.org)**
   - Who has access: **Anyone**
4. Click **Deploy**.
5. Copy the **Web app URL**. It looks like `https://script.google.com/macros/s/AKfy.../exec`.
6. Optional check: paste that URL into a new browser tab. You should see "Soaring Scholars form receiver is running."

**If "Anyone" isn't in the list:** your Google Workspace settings are blocking outside access. Go to **admin.google.com → Apps → Google Workspace → Drive and Docs → Sharing settings**. Allow sharing outside soaringscholars.org, then try step 4 again.

## 5. Send the URL to Claude

Paste the Web app URL into the chat. It goes on one line of `assets/forms.js`:

```js
var SHEET_URL = 'https://script.google.com/macros/s/AKfy.../exec';
```

The forms will not work until that line is filled in, so the site shouldn't be published before this step.

---

## Later: if you edit the script

Saving the script is not enough. Click **Deploy → Manage deployments**, then the pencil icon. Under **Version** pick **New version**, then click **Deploy**. The URL stays the same.

## What you'll see in the sheet

| Date | Form | name | email | role | ... |
|---|---|---|---|---|---|
| 12/21/2026 10:14 | Newsletter (Home) | Ana Ruiz | ana@... | Parent | |
| 12/21/2026 11:02 | Review | ... | ... | ... | |

- All forms share one tab. Use **Data → Create a filter** on the Form column to see one form at a time.
- A column is added the first time a form sends a field, so each form fills in only its own columns.
- To stop the notification emails, change `NOTIFY_EMAIL` to `''` in the script and redeploy (see "Later" above).
