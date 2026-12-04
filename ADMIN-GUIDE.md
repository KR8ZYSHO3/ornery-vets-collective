# How to update the Ornery Vets app

You do not need GitHub or any coding tools.

**Public site:** https://ornery-vets-collective.netlify.app/  
**Organizer login:** https://ornery-vets-collective.netlify.app/admin/  

Only people who know the shared organizer password can change the live site.

## Sign in

1. Open https://ornery-vets-collective.netlify.app/admin/ on a phone or computer.
2. Enter the shared organizer password.
3. Tap **Sign in**.

Ask Brandon (or whoever manages the site) for the current password if you do not have it.

## Add or change a gathering

1. Scroll to **Gatherings**.
2. Tap **Add gathering** for a new one, or edit the fields on an existing card.
3. Fill in:
   - **Title** (required)
   - **When** — what people should see, such as `Fridays at 12:00 PM`
   - **Location** and optional **Directions link**
   - **Description** — short and factual
   - Turn **Recurring** on for weekly lunch so it stays listed
   - For a one-time event, add a **Start date** (and **End date** if needed). Past one-time events hide automatically.
4. Tap **Save changes**.
5. Open the public site and refresh to confirm.

## Change Facebook, address, email, phone, volunteer, or donate info

1. Scroll to **Contact and links**.
2. Update only the fields you want to change.
3. Leave Donate link blank if there is no official donation page yet.
4. Tap **Save changes**.

Do not invent founding dates, people’s names, programs, an EIN, or a payment link.

## Sign out

Tap **Sign out** when you are done, especially on a shared phone.

## If a change does not show up

- Wait a few seconds and refresh the public site.
- Confirm you tapped **Save changes** and saw a green “Saved” message.
- Make sure you are looking at https://ornery-vets-collective.netlify.app/ (not an old bookmark).

## Password notes

- The password is shared. Only give it to trusted organizers.
- To change the password later, update the `ADMIN_PASSWORD` value in the Netlify project settings (Functions scope), then redeploy or wait for the next deploy so the new value is active.
