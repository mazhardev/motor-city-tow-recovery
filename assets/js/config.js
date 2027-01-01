/*
 * SITE SETTINGS - edit this one file to update the business details everywhere on the site.
 *
 * NOTE: phone is the client's real number. Email is empty until the client's professional email is set up.
 */
window.SITE_CONFIG = {
  // Business name shown in the header, footer, page title and search results
  businessName: "Motor City Tow & Recovery",
  legalName: "Motor City Tow & Recovery LLC",
  slogan: "Detroit Driven. Always Ready.",

  // Contact details. Leave email empty to hide the email lines; fill it in and they show up again.
  phoneDisplay: "(313) 683-9994",
  phoneLink: "+13136839994", // digits only, with country code, used for the Call Now buttons
  email: "",
  address: {
    street: "15305 Schoolcraft St",
    city: "Detroit",
    region: "MI",
    postalCode: "48227",
    country: "US"
  },

  // Hours and area
  hoursShort: "Open 24/7",
  hoursLong: "24 hours a day, 7 days a week, including holidays",
  serviceArea: ["Detroit", "Wayne County", "Oakland County", "Macomb County"],

  // Google Map (free embed, no API key). Any place name or address works here.
  mapQuery: "15305 Schoolcraft St, Detroit, MI 48227",
  mapZoom: 11,

  // Contact form: pressing Send opens WhatsApp with the visitor's request already typed,
  // addressed to this number. Digits only, with country code (1 for the US), no + or spaces.
  // Same as the phone number for now; not yet confirmed by the client as their WhatsApp number.
  whatsappNumber: "13136839994",

  // Live website address (used for search engines and link previews)
  siteUrl: "https://mazhardev.github.io/motor-city-tow-recovery/"
};
