# Pepsi Treats Wheel

Spin-the-wheel kiosk for iPad (portrait). Arabic/English, works offline once loaded.

## Run / deploy
- `npm install` then `npm run dev` for local testing.
- `npm run build` creates a static site in `out/` (plus `out/sw.js` for offline use).
- Vercel: import the folder, framework Next.js. No environment variables needed.

## On the iPad
1. Open the site in Safari, then Share → Add to Home Screen. Open it from the home-screen icon once while online so everything is cached.
2. Turn on Guided Access (Settings → Accessibility) so guests can't leave the app.
3. Admin: hold your finger on the Pepsi logo for 2.5 seconds (start screen or centre of the wheel). Default PIN **1234**, so change it in Settings.

## Notes
- Prizes, odds, caps, wheel slices, pacing hours and the PIN are all edited in the admin panel and saved on the iPad.
- Wins are logged on the iPad only. Use "Export wins (CSV)" before clearing Safari data.
- Daily counts follow the iPad's clock and reset at midnight.
- Latin fonts are free substitutes (Anton, Bodoni Moda, Archivo Black). To use the real Pepsi fonts, drop the .woff2 files in `public/fonts` and update the `@font-face` rules in `src/app/globals.css`.
