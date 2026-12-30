/*
 * SITE SETTINGS - edit this one file to update the business details everywhere on the site.
 *
 * NOTE: phone, email and street address below are PLACEHOLDERS until the client sends the real ones.
 */
window.SITE_CONFIG = {
  // Business name shown in the header, footer, page title and search results
  businessName: "Motor City Tow & Recovery",
  legalName: "Motor City Tow & Recovery LLC",
  slogan: "Detroit Driven. Always Ready.",

  // Contact details (PLACEHOLDERS - replace with the real ones)
  phoneDisplay: "(313) 555-0100",
  phoneLink: "+13135550100", // digits only, with country code, used for the Call Now buttons
  email: "info@example.com",
  address: {
    street: "Street address coming soon",
    city: "Detroit",
    region: "MI",
    postalCode: "",
    country: "US"
  },

  // Hours and area
  hoursShort: "Open 24/7",
  hoursLong: "24 hours a day, 7 days a week, including holidays",
  serviceArea: ["Detroit", "Wayne County", "Oakland County", "Macomb County"],

  // Google Map (free embed, no API key). Any place name or address works here.
  mapQuery: "Detroit, Michigan",
  mapZoom: 10,

  // Contact form: paste a form service URL here (for example a free Formspree form:
  // "https://formspree.io/f/xxxxxxx"). Leave empty and the form opens the visitor's
  // email app with the request filled in, addressed to the email above.
  formEndpoint: "",

  // Live website address (used for search engines and link previews)
  siteUrl: "https://mazhardev.github.io/motor-city-tow-recovery/"
};
