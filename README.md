# Shikhar & Mokshi — Wedding Invitation

A static website built from the Figma design "Shikhar & mokshi Wedding". No build step is needed; open `index.html` or host the folder anywhere (GitHub Pages, Netlify, Vercel).

## Flow (same as the Figma prototype)
1. **Opening:** "You are Invited". Tap the envelope.
2. **Red envelope** (mobile) opens by itself.
3. **Aap kiske side se ho?** → *Ladke wale* / *Ladki wale*.
4. **Invitation page**, with the bottom nav: Home · Venue · Itinerary · Wardrobe · Photo.
   It includes:
   - a live countdown
   - scratch-to-reveal
   - the itinerary
   - the wardrobe gate
   - a photo book
   - family names
   - the venue with a Google Maps preview
   - the ending

Refreshing always replays the opening.

## Files
- `index.html`: all screens, positioned from the Figma layout.
- `style.css`: layout and animations.
- `app.js`: flow, navigation, scroll reveals, countdown, scratch card, wardrobe and photo-book interactions.
- `assets/`: optimised WebP images.
- `fonts/`: self-hosted Google Fonts.

## Notes
- **Paid design fonts:** *Bell MT* uses Bell MT when the device has it, otherwise Crimson Pro. *Bebas Neue Pro* is replaced by Bebas Neue, and *Helvetica Neue* by Arimo when missing.
- **Countdown target:** 1 March 2027, 9:30 PM IST (Hasthmilap). Change `WEDDING` in `app.js` to adjust it.
