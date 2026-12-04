# Ornery Vets Collective — home-screen web app

A lightweight Progressive Web App for Ornery Vets Collective, a veteran-run group in Athens County, Ohio. People can open it in a phone browser and **Add to Home Screen**. No app store listing is required.

**Live site:** https://ornery-vets-collective.netlify.app/  
**Organizer login:** https://ornery-vets-collective.netlify.app/admin/  
**Repository:** https://github.com/KR8ZYSHO3/ornery-vets-collective  

For day-to-day updates, see [ADMIN-GUIDE.md](ADMIN-GUIDE.md). Organizers only need the shared password — no GitHub.

## What visitors can do

- Read the mission and gathering details
- Get help (Veterans Crisis Line, VA, and local offices)
- Add the app to an iPhone or Android home screen (works offline for the main pages)

## How content is edited

Organizers open `/admin/`, sign in with the shared password, and save. Live content is stored in Netlify Blobs and served from `/api/content`. Static `events.json` and `site.json` remain as seed data and offline fallback.

## Local preview

From this folder:

```bash
python3 -m http.server 8080
```

If you cloned this repository, first run `python3 scripts/decode-assets.py` to restore images and fonts. Then open `http://localhost:8080`. Add-to-home-screen and the service worker need a local or HTTPS origin (not a `file://` page).
