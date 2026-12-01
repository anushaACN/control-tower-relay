# Lead capture: Google Sheet

When a participant presses **Reserve my seat and unlock my kit** at the end of the game, their details are sent to a Google Sheet you own, one row per person.

Columns: `received_at, email, name, company, role, phone, city, consent, score_lakh, ai_lakh, gap_lakh, guardrail_breaches, rank, room_size, source, ts`

`source` tells you where the entry came from: `btc-live` (event), `btc-solo` or `btc-teaser`.

## Setup (once, about 5 minutes)

1. Go to https://sheets.new and name the sheet, for example *Beat the Control Tower leads*.
2. **Extensions > Apps Script**. Delete what is in `Code.gs`, paste in all of [`Code.gs`](Code.gs) from this folder, and press **Save**.
3. **Deploy > New deployment**. Click the gear next to *Select type* and choose **Web app**.
   - Execute as: **Me**
   - Who has access: **Anyone**
4. Press **Deploy**, then **Authorize access** and allow it. Google may warn that the app isn't verified: choose *Advanced > Go to … (unsafe)*. It is your own script.
5. Copy the **Web app URL**. It ends in `/exec`.
6. Paste it into `formEndpoint` in `QT_CFG` near the top of `Beat_the_Control_Tower_QTower_AI.html`, then commit and push.

To check it's live, open the `/exec` URL in a browser. It should show `{"ok":true,...}`.

## If you change Code.gs later

Use **Deploy > Manage deployments > Edit (pencil) > Version: New version > Deploy**. That keeps the same URL. A *New deployment* gives a new URL that you would have to paste into the game again.

## Good to know

- Email is checked twice: on the phone before sending, and again in the script. Entries with an invalid email or without the consent tick are rejected, not saved.
- The `/exec` URL ends up in the public game page, so anyone who finds it could post junk rows. Skim the sheet before you import it into a CRM.
- The sheet holds personal data. Share it only with people who need it.
