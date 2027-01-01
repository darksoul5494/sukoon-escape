/*
  SEASONAL OFFER
  This is the only file to change when the offer changes.

  1. Change the words between the "quote marks". Keep the quote marks and commas.
  2. Save, then open index.html to check it.

  A mistake here cannot break the rest of the website. The offer section hides,
  and when you open the page on your own computer it tells you what to fix.
*/
window.OFFER = {

  show: "yes",                       // "no" hides the offer section

  title: "Nepal, in six easy days",
  price: "₹18,700",
  priceNote: "per person",
  description: "Darshan at Pashupatinath, a boat on Phewa Lake, and the Himalaya all around.",

  // One line each, as "Name: value". Add or remove lines freely.
  details: [
    "Kathmandu: 3 nights",
    "Pokhara: 2 nights",
    "Group: 4 people or more",
  ],

  // The offer hides itself after this day. Write it like "31 March 2027".
  // Leave it as "" for an offer with no end date.
  lastDay: "31 March 2027",

  // A photo file in this folder, like "photos/manali.jpg", or a photo's web address.
  photo: "https://images.unsplash.com/photo-1696982075639-86c70bc06607",
  photoDescription: "Painted wooden boats lined up on Phewa Lake, Pokhara",

  button: "Get the Nepal itinerary",
  whatsappMessage: "Hi Sukoon Escape, please send me the Nepal itinerary (Kathmandu 3N + Pokhara 2N)",

};
