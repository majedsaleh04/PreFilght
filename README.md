# Preflight

> Made as a final project for the course **UIT – Upravljanje informacionim sistemima** (Information Systems Management).

Flight risk checker and holiday guide. Enter your passport, where you're flying from and to, any stops, and your dates. Preflight shows:

- **Entry requirements**: whether your passport gets you in visa-free (and for how many days), with a visa on arrival, an e-visa, an electronic travel authorisation (ESTA, UK ETA and similar) or a full visa. Stops are checked for transit rules too. It also takes your country of residence into account: you don't need a visa for the country you live in, and a residence permit from a Schengen country covers visits to the other Schengen countries. When you need a visa or travel authorisation, Preflight links straight to the **official government application site** (verified list in `js/visa.js`), and warns about look-alike agency sites.
- **Holiday guide**:
  - the top attractions at your destination, with photos (from Wikipedia);
  - the weather for each day of your stay;
  - currency and a live exchange rate, languages, driving side, calling code and time difference.
- **When to get to the airport**, and when to leave home.
- **Flight risks**: weather at every airport, conflict-zone airspace warnings along the route, recent security news, and connection risk at each stop.
- **Sponsored listings**: travel agencies pay to advertise their offers to travellers heading to their destinations. Every ad is labelled "Sponsored".

It's a static web app: plain HTML, CSS and JavaScript, with no build step, no dependencies and no API keys.

---

## Run it on your computer

You need [Node.js](https://nodejs.org) 16 or newer.

```bash
cd preflight
npm start
```

Then open **http://localhost:8080**. To use another port: `PORT=3000 npm start`.

Without Node, any static server works:

```bash
python3 -m http.server 8080
```

Double-clicking `index.html` also works. Installing as an app and opening offline only work when it's served over http(s).

## Install it as an app

Once the app is hosted on an `https://` address (see below), or running at `localhost`:

- **Chrome or Edge (desktop):** click the install icon in the address bar, or open the ⋮ menu and choose *Install Preflight*.
- **Android (Chrome):** open the ⋮ menu and choose *Add to Home screen* or *Install app*.
- **iPhone or iPad (Safari):** tap Share, then *Add to Home Screen*.

It then opens in its own window with its own icon. The app itself works offline. Live weather and news still need a connection.

## Put it online (free)

Pick one:

- **Netlify:** go to https://app.netlify.com/drop and drag the `preflight` folder onto the page. You get an https link straight away.
- **GitHub Pages:** push the folder to a GitHub repository, then go to *Settings → Pages → Deploy from branch → main / root*.
- **Vercel:** run `npx vercel` inside the folder, or import the repository at vercel.com.
- **Any web host:** upload the folder's contents to the web root.

## Project layout

```
preflight/
├── index.html              The app: form and trip briefing
├── advertise.html          "Advertise with us" page for travel agencies
├── css/styles.css          All styling (light and dark themes)
├── css/advertise.css       Extra styling for the advertise page
├── js/
│   ├── config.js           ★ Site settings: contact email, ad packages and prices, payment links
│   ├── data/sponsors.js    ★ Paid sponsor listings (add advertisers here)
│   ├── data/airports.js    Built-in airport list with yearly passenger numbers
│   ├── data/zones.js       Airspace advisories (conflict zones)
│   ├── data/visas.js       Visa requirements for 199 passports × 199 countries
│   ├── core.js             Helpers, geometry, weather scoring, timing rules
│   ├── map.js              Route and airspace map
│   ├── visa.js             Entry requirements and transit checks
│   ├── guide.js            Holiday guide: attractions, country facts, exchange rate, stay forecast
│   ├── ads.js              Choosing, showing and tracking sponsored listings
│   ├── analyze.js          Analysis, results, connections and news
│   ├── ui.js               Form, airport search, theme, reset and start-up
│   └── advertise.js        Advertise page: packages, ad preview, request form
├── assets/                 App icons
├── manifest.webmanifest    App name, icons and colours for installing
├── sw.js                   Service worker (offline support for installing)
├── server.js               Small local server used by `npm start`
└── package.json
```

The scripts are loaded in order from `index.html` and share one global scope, so keep that order if you add files.

## Making money from ads

Agencies pay to have their offers shown to travellers heading to the destinations they sell. The setup needs no server.

1. **Set your prices and contact details** in `js/config.js`:
   - `contactEmail`: where advertising requests are sent;
   - the three `packages` and their prices;
   - optionally `formEndpoint`, a free [Formspree](https://formspree.io) form that receives requests straight into your inbox.
2. **Take payments with Stripe Payment Links.** No code is needed:
   1. Create a free [Stripe](https://stripe.com) account.
   2. Make one *Payment Link* per package, as a monthly subscription.
   3. Paste each link into that package's `paymentLink` in `config.js`. The advertise page then shows **Buy now** buttons.
3. **Publish the ad:**
   1. When an agency pays or sends a request, check their offer.
   2. Add their listing to `js/data/sponsors.js`. The file shows the format. Set the destination countries or airports, the start and end dates, and whether it's a listing card, a banner or both.
   3. Push to GitHub. The ad appears for travellers heading to those destinations and disappears after its end date.
4. **Prove results to advertisers.** Every sponsor link gets `utm_source=preflight&utm_medium=sponsored&utm_campaign=<ad id>`, so agencies see your visitors in their own Google Analytics. To count views and clicks centrally, set `analyticsEndpoint` in `config.js` to any endpoint that accepts JSON. Each event is sent with `navigator.sendBeacon`.
5. **Sample ads:** while `showSampleAds` is `true`, destinations without a paying sponsor show clearly marked sample ads that link to the advertise page. Set it to `false` if you'd rather show nothing.

Ads never change the risk scores or visa results, and they are always labelled. For a fully self-serve system, where agencies pay and their ad goes live automatically, you'd add a small backend such as Supabase or Firebase with Stripe webhooks.

## Keeping it up to date

- **Airspace advisories** are built in and current as of **30 Nov 2026**. Edit `js/data/zones.js` when EASA, the FAA or Safe Airspace change their advisories. Each zone has a level (1 = do not fly, 2 = danger, 3 = caution), a short note, and either an outline (`poly`) or a circle (`c: [lat, lon, radius km]`).
- **Visa rules** come from the open [Passport Index dataset](https://github.com/ilyankou/passport-index-dataset). A copy from Feb 2026 is built into `js/data/visas.js`, and the app downloads the latest version from the dataset when it's online. The EU's ETIAS travel permit is mentioned as upcoming: it's not in operation yet and has no start date, as of Dec 2026.
- **Visa application links** are in the `APPLY` list at the top of `js/visa.js`. Only add official government sites. Countries not on the list get a link to their Wikipedia visa-policy page, which names the official portal.
- **Airports:** add a line to `js/data/airports.js` in the format `IATA|Name|City|Country code|lat|lon|passengers in millions`. Airports not on the list still show up in search from an online database, with an estimated size.
- **Name changes:** country names come from the browser. Exceptions are set in `NAME_OVERRIDE` in `js/data/airports.js`.
- After changing files on a hosted copy, increase `VERSION` in `sw.js` (for example `preflight-v2`) so installed apps pick up the update.

## Data sources

| What | Source | Live? |
|---|---|---|
| Weather forecasts | [Open-Meteo](https://open-meteo.com) | Yes, free, no key |
| News headlines | [GDELT Project](https://www.gdeltproject.org) | Yes, allows one request every 5 seconds |
| Visa requirements | [Passport Index dataset](https://github.com/ilyankou/passport-index-dataset) (MIT) | Built in, refreshed online |
| Attractions | [Wikipedia](https://www.wikipedia.org) (most-read places near the city centre) | Yes |
| Country facts | [REST Countries](https://restcountries.com) | Yes |
| Exchange rates | [ExchangeRate-API open access](https://www.exchangerate-api.com/docs/free) | Yes, updated daily |
| City location | [Open-Meteo geocoding](https://open-meteo.com/en/docs/geocoding-api) | Yes |
| Extra airports | [mwgg/Airports](https://github.com/mwgg/Airports) via jsDelivr | Loaded when you search |
| Map outlines | Natural Earth via [world-atlas](https://github.com/topojson/world-atlas) | Loaded once |
| Airspace advisories | EASA conflict zone bulletins, Safe Airspace, FAA restrictions | Built in (update by hand) |

## Limitations

Flight times are estimated from distance: about 810 km/h plus 30 minutes. The map shows the most direct route, while airlines often route around restricted airspace. News is matched by keyword, so some headlines may be unrelated. Visa rules change often: travellers should confirm them with the embassy or the IATA Travel Centre before booking. Preflight gives an estimate only. Your airline, the airport and official travel advisories have the final word.
