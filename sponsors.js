/* Preflight · paid sponsor listings
   Add one object per paying agency. Ads only show between "start" and "end" (YYYY-MM-DD).

   {
     id: 'sunway-dubai',                    // unique, used for click tracking
     agency: 'Sunway Travel',               // agency name
     headline: 'Dubai city & desert breaks', // up to ~60 characters
     text: 'Hotel + transfers + desert safari, local support 24/7.', // up to ~160 characters
     perks: ['Free airport pickup', 'Pay in instalments'],          // optional, up to 3
     cta: 'See packages',                   // button text
     url: 'https://example.com/dubai',      // the agency's page (https only)
     phone: '+971 4 000 0000',              // optional
     countries: ['AE'],                     // destination countries (ISO codes); [] = none
     airports: [],                          // or specific destination airports, e.g. ['DXB']
     everywhere: false,                     // true = show for every destination
     placements: ['listing'],               // 'listing' (holiday guide) and/or 'banner' (top banner)
     tier: 'standard',                      // 'standard', 'featured' or 'banner'
     start: '2026-12-01', end: '2026-12-31'
   }
*/
'use strict';
const SPONSORS = [
];
