/* ==========================================================================
   THE ENCHANTED GARDEN — WEDDING CONFIGURATION
   Every name, date, time, venue and link lives here. Edit this file only.
   All details below are FICTIONAL DEMO DATA.
   ========================================================================== */
window.WEDDING = {
  demo: true,

  site: {
    // Set to the verified live URL after deployment (used for sharing + QR).
    url: "https://tinytruthsai-sudo.github.io/enchanted-garden-wedding/",
    title: "The Enchanted Garden — Arham & Eliza",
    tagline: "Where Two Hearts Bloom Into One Forever"
  },

  couple: {
    groom: { first: "Arham", full: "Arham Siddiqui" },
    bride: { first: "Eliza", full: "Eliza Noor" },
    monogram: ["A", "E"]
  },

  families: {
    groom: "Mr. & Mrs. Faisal Siddiqui",
    bride: "Mr. & Mrs. Imran Noor"
  },

  location: "Lahore, Pakistan",
  monthLabel: "April 2027",
  timeZone: "Asia/Karachi",
  utcOffset: "+05:00", // Pakistan Standard Time (no daylight saving)

  // The Tree of Time counts down to this event id.
  countdownEventId: "baraat",

  music: {
    // The exact file supplied by the couple (Pixabay track 240169, "islamic Music" by DesiFreeMusic).
    src: "assets/audio/desifreemusic-islamic-music-240169.mp3",
    credit: "Music: “islamic Music” by DesiFreeMusic via Pixabay"
  },

  events: [
    {
      id: "dholki", order: 1, name: "Dholki", place: "The Glowing Grove",
      date: "2027-04-12", time: "19:00", durationHours: 4,
      venue: "The Whispering Grove, Lahore", mapUrl: null,
      dressCode: "Traditional festive attire",
      message: "Join us beneath the lanterns for an evening of dholki songs, laughter and the first beats of our celebration.",
      palette: ["#4a1f45", "#d98c2b", "#b46a3c", "#1f4a34"]
    },
    {
      id: "mayun", order: 2, name: "Mayun", place: "The Sunlit Bloom Garden",
      date: "2027-04-13", time: "17:00", durationHours: 3,
      venue: "The Golden Bloom Courtyard, Lahore", mapUrl: null,
      dressCode: "Yellow traditional attire",
      message: "Bring your brightest smiles and marigold hues as we bless the couple with ubtan, flowers and warm afternoon sun.",
      palette: ["#f2a516", "#f7d774", "#d4a017", "#6b8e23"]
    },
    {
      id: "mehndi", order: 3, name: "Mehndi", place: "The Butterfly Garden",
      date: "2027-04-14", time: "19:00", durationHours: 5,
      venue: "The Emerald Butterfly Pavilion, Lahore", mapUrl: null,
      dressCode: "Colourful traditional attire",
      message: "An evening of henna, music and dancing among the butterflies. Come in every colour of the garden.",
      palette: ["#0f6b4f", "#1f6f8b", "#ee7b65", "#c2185b"]
    },
    {
      id: "nikah", order: 4, name: "Nikah", place: "The Moonlit Sanctuary",
      date: "2027-04-16", time: "11:00", durationHours: 3,
      venue: "The Ivory Blossom Pavilion, Lahore", mapUrl: null,
      dressCode: "Elegant formal attire",
      message: "With gratitude to Allah, we invite you to witness the Nikah and share in our prayers for a blessed union.",
      palette: ["#f6f0e3", "#e8dcc4", "#d8c08f", "#a9b8a0"]
    },
    {
      id: "baraat", order: 5, name: "Baraat", place: "The Grand Blossom Court",
      date: "2027-04-17", time: "19:00", durationHours: 5,
      venue: "The Grand Blossom Estate, Lahore", mapUrl: null,
      dressCode: "Formal traditional attire",
      message: "The garden lights its grandest path for the night two families become one. We would be honoured by your presence as the Baraat arrives.",
      palette: ["#5c0f24", "#c76b7e", "#d9b779", "#1d5c46"]
    },
    {
      id: "walima", order: 6, name: "Walima", place: "The Crystal Water Garden",
      date: "2027-04-19", time: "19:00", durationHours: 4,
      venue: "The Crystal Water Pavilion, Lahore", mapUrl: null,
      dressCode: "Formal evening attire",
      message: "Celebrate with us beside the moonlit water as we give thanks and welcome our families to our new beginning.",
      palette: ["#0e1c3d", "#d9c89e", "#c0c6cf", "#3f7d7a"]
    },
    {
      id: "farewell", order: 7, name: "Farewell", place: "The Farewell Garden",
      date: "2027-04-20", time: "18:00", durationHours: 3,
      venue: "The Eternal Garden Pavilion, Lahore", mapUrl: null,
      dressCode: "Elegant traditional attire",
      message: "As the lanterns glow one last time, stay a while with us for a gentle evening of gratitude and goodbyes.",
      palette: ["#9b8bbf", "#c7ccd6", "#d39ea6", "#7d9277"]
    }
  ]
};
