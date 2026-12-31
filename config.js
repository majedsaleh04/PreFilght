/* Preflight · site settings
   This is the one file to edit when you set up advertising on a live site. */
'use strict';
const CONFIG = {
  siteName: 'Preflight',

  /* Where advertising requests go. Leave empty to show agencies a "copy this request" box instead. */
  contactEmail: '',

  /* Optional: a form service endpoint (for example https://formspree.io/f/XXXXXXX).
     When set, the advertise form sends requests there directly. */
  formEndpoint: '',

  /* Optional: an endpoint that receives ad impressions and clicks as JSON (sent with navigator.sendBeacon).
     Leave empty to count only in each visitor's own browser. */
  analyticsEndpoint: '',

  /* Shows clearly labelled sample ads when no paying sponsor targets a destination.
     Good for demos; set to false once you have real advertisers. */
  showSampleAds: true,

  /* Added to every sponsor link so agencies can see the traffic you send them in their own analytics. */
  utm: { source: 'preflight', medium: 'sponsored' },

  /* Advertising packages shown on advertise.html. Prices are suggestions: change them freely.
     paymentLink: paste a Stripe Payment Link (https://buy.stripe.com/...) to let agencies pay online. */
  currency: 'EUR',
  packages: [
    { id: 'listing', name: 'Destination listing', price: 49, period: 'month',
      desc: 'Your agency in the holiday guide for travellers heading to one country.',
      features: ['Listing card in the holiday guide', 'Target one destination country', 'Link to your website with tracking tags'],
      paymentLink: '' },
    { id: 'featured', name: 'Featured partner', price: 149, period: 'month',
      desc: 'Shown first, with a highlighted card, for up to three countries.',
      features: ['Everything in Destination listing', 'Highlighted card, shown first', 'Up to 3 destination countries'],
      paymentLink: '', popular: true },
    { id: 'banner', name: 'Top banner', price: 299, period: 'month',
      desc: 'A wide banner in the trip briefing for every traveller heading to your destinations.',
      features: ['Wide banner in every trip briefing', 'Up to 5 destination countries', 'Listing card included'],
      paymentLink: '' }
  ]
};
