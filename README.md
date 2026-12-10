# own-website
Cozy door portfolio redesign. Open introduction/index.html using a local static server.

## Setup
- Edit introduction/js/cozy.js config.cards with front/back image paths relative to introduction/index.html. Add your own scans to introduction/images/cards/.
- Set config.track.src to a licensed or original audio file and config.track.title to its title. No autoplay. Audio controls remain disabled until configured.
- Edit the Currently modal in introduction/index.html with your current titles.
- Create a form at https://formspree.io/ using your own verified email account. Copy its https://formspree.io/f/... endpoint into config.formEndpoint. Configure recipient, spam protection and allowed origins in Formspree. Test delivery before publishing. The public endpoint is not a secret; never add email passwords or API secrets to this repo. Letters are sent directly to Formspree and not saved by this website. Provider processing and recipient account access apply; this is not end-to-end encryption. The form remains disabled until configured.
- Original JPEG assets remain in the repo. New opaque SVG illustrations are stylized replacements, not exact cutouts of the originals. Day/night uses CSS and saves only the theme preference locally.
