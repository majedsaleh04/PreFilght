# Preflight

Flight risk and airport timing planner. Enter where you're flying from and to, any stops, and your departure time. Preflight shows you:

- **When to get to the airport**, and when to leave home. This is based on the trip type, airport size, bags, security options, peak times, holidays and winter weather.
- **Weather risk**: a live forecast at every airport when you're there, and storm risk along each flight.
- **Conflict and security risk**: airspace warnings for every airport and along the route, plus live news headlines from the last 72 hours.
- **Connection risk**: each layover compared with typical minimum connection times.
- **A route map**, a timeline of the whole trip, and an overall risk score.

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
├── index.html              Page structure and form
├── css/styles.css          All styling (light and dark themes)
├── js/
│   ├── data/airports.js    Built-in airport list with yearly passenger numbers
│   ├── data/zones.js       Airspace advisories (conflict zones)
│   ├── core.js             Helpers, geometry, weather scoring, timing rules
│   ├── map.js              Route and airspace map
│   ├── analyze.js          Analysis, results, connections and news
│   └── ui.js               Form, airport search, theme, reset and start-up
├── assets/                 App icons
├── manifest.webmanifest    App name, icons and colours for installing
├── sw.js                   Service worker (offline support for installing)
├── server.js               Small local server used by `npm start`
└── package.json
```

The scripts are loaded in order from `index.html` and share one global scope, so keep that order if you add files.

## Keeping it up to date

- **Airspace advisories** are built in and current as of **30 Nov 2026**. Edit `js/data/zones.js` when EASA, the FAA or Safe Airspace change their advisories. Each zone has a level (1 = do not fly, 2 = danger, 3 = caution), a short note, and either an outline (`poly`) or a circle (`c: [lat, lon, radius km]`).
- **Airports:** add a line to `js/data/airports.js` in the format `IATA|Name|City|Country code|lat|lon|passengers in millions`. Airports not on the list still show up in search from an online database, with an estimated size.
- **Name changes:** country names come from the browser. Exceptions are set in `NAME_OVERRIDE` in `js/data/airports.js`.
- After changing files on a hosted copy, increase `VERSION` in `sw.js` (for example `preflight-v2`) so installed apps pick up the update.

## Data sources

| What | Source | Live? |
|---|---|---|
| Weather forecasts | [Open-Meteo](https://open-meteo.com) | Yes, free, no key |
| News headlines | [GDELT Project](https://www.gdeltproject.org) | Yes, allows one request every 5 seconds |
| Extra airports | [mwgg/Airports](https://github.com/mwgg/Airports) via jsDelivr | Loaded when you search |
| Map outlines | Natural Earth via [world-atlas](https://github.com/topojson/world-atlas) | Loaded once |
| Airspace advisories | EASA conflict zone bulletins, Safe Airspace, FAA restrictions | Built in (update by hand) |

## Limitations

Flight times are estimated from distance: about 810 km/h plus 30 minutes. The map shows the most direct route, while airlines often route around restricted airspace. News is matched by keyword, so some headlines may be unrelated. Preflight gives an estimate only. Your airline, the airport and official travel advisories have the final word.
