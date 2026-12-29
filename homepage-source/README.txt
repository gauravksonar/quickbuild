HOMEPAGE SOURCE (React, Framer Motion, React Bits)

Use this folder to change the homepage and to make the copy that goes online.

Change the WhatsApp number and design names: edit ../GS-Techworks/js/data.js. No build needed.
Change prices, wording or layout:
  1. Install Node.js.
  2. In this folder run:  npm install
  3. Edit src/content.js (prices, questions), src/App.jsx (other wording, layout) or src/home.css
  4. Run:  npm run build

PUT THE WEBSITE ON GITHUB PAGES
  1. Open site.config.json. Set "siteUrl" to the full address, for example https://username.github.io/repo/
  2. Run:  npm install   (first time only)   then:  npm run site
     This makes a "site" folder next to this one, with page titles, share images and a sitemap.
  3. Upload only what is INSIDE the site folder to the repo. Do not upload GS-Techworks or homepage-source.
  4. On GitHub: Settings, Pages, Deploy from a branch, main, / (root).
Run npm run site again after every change. Do not edit the site folder by hand: it is rebuilt each time.

COPY GUARD ON THE ONLINE DEMOS
The demos in the site folder only work at the address in "siteUrl". Anywhere else, including your own
computer, they show "This is a copied demo". To look at the demos offline, open GS-Techworks/index.html.
If you change the address or add your own domain, update "siteUrl", run npm run site and upload again
at the same time. Otherwise your own demos will show the notice.
The guard makes copying harder, not impossible. Someone who knows code can remove it.
Always send buyers the files from GS-Techworks, never from the site folder.

GET IT INTO GOOGLE
  1. Open search.google.com/search-console and add a "URL prefix" property with the same address.
  2. Choose the HTML tag method. Copy only the content="..." value into "googleVerification" in
     site.config.json, run npm run site, upload again, then press Verify.
  3. Under Sitemaps, submit the full sitemap address (npm run site prints it).
  4. Use URL Inspection to request indexing for the homepage and the business pages.
Words on the business pages (restaurant, gym and so on) are in src/categories.js.

src/reactbits holds components from reactbits.dev. Their licence lets you use them on your own website,
but not sell them. Keep them out of the templates you sell. The templates do not use them.
