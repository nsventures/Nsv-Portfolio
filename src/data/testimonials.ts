/**
 * Client testimonials, ported from the NS Ventures International site.
 *
 * Taken verbatim from nsventures.in.
 *
 * Company and logo come from the same cards on that site, so each quote
 * stays with the brand it was given under.
 *
 * Only one edit has been made: the Vivek Agarwal quote reads "and stiare ll
 * going strong" on the source site, which is a typo for "and are still going
 * strong". Nothing else is paraphrased — these are other people's words.
 */
export type Testimonial = {
  quote: string;
  name: string;
  role?: string;
  /** The developer or brand the quote comes from. */
  company: string;
  /** Filename under public/testimonials/. The fallback. */
  logo: string;
  /**
   * Filename under `public/Client Logos/`, where the same brand already has
   * artwork. Preferred when set, so a company's mark is identical in the
   * review card and the logo strip — two versions of one logo on one page is
   * the kind of thing a client notices about their own brand.
   *
   * Absent for OYO, which is not in the client strip, and NDTV, which is
   * press coverage rather than a client.
   */
  clientLogo?: string;
};

export const TESTIMONIALS: Testimonial[] = [
  {
    quote:
      "We sincerely thank you for your dedication to our project over the last 2 years. From monthly shoot planning to post-production — everything was handled professionally and delivered on time. Hats off to Prateek and the NS Ventures team.",
    name: "Rahul Ramesh",
    company: "Mapletree",
    logo: "mappletree.png",
    clientLogo: "Mapletree.webp",
  },
  {
    quote:
      "Congratulations and thank you for delivering 25,000 short videos for the OYO app. The team across India was amazing, and the editors played a critical role. We sincerely thank everyone at NS Ventures and Prateek.",
    name: "Ramit",
    company: "OYO",
    logo: "oyo.png",
    role: "Content Head",
  },
  {
    quote:
      "Prateek leads content creation for all M3M and Smart World projects across North India. His dedication and the team's performance are nothing short of outstanding. Thank you Team NS Ventures for making every campaign shine.",
    name: "Jyotsna Chauhan",
    company: "M3M",
    logo: "m3m.png",
    clientLogo: "M3M.webp",
    role: "Marketing",
  },
  {
    quote:
      "NS Ventures has been a content partner across all Experion projects pan-India. Their professionalism, discipline, and delivery speed has always stood out. It's been a very good and productive relationship.",
    name: "Chitresh Baheti",
    company: "Experion",
    logo: "experion.png",
    clientLogo: "EXPERION.webp",
    role: "Strategy & Growth",
  },
  {
    quote:
      "We've been working with NS Ventures and Prateek for over 6 years now. The experience has been absolutely amazing. They've maintained 100% project completion and satisfaction. Thank you, Prateek, and Team NS Ventures.",
    name: "Soumik Chakraborty",
    company: "L&T Realty",
    logo: "lt-realty.png",
    clientLogo: "L&T Realty.webp",
    role: "Head",
  },
  {
    quote:
      "NS Ventures has worked with us for over six years, consistently delivering impressive content for our landmark projects. Their creativity, quality, and timely execution are always appreciated. Thank you, Team NS Ventures.",
    name: "Naved",
    company: "Merlin Group",
    logo: "merlin.png",
    clientLogo: "Merlin Group.webp",
    role: "Marketing Head",
  },
  {
    quote:
      "5 years of dedication on all our shoots across India. Thank you for the fastest execution and backup planning for the Maharashtra Tourism Series by NDTV.",
    name: "Amul Jain",
    company: "NDTV",
    logo: "ndtv.png",
    role: "Chief Operations",
  },
  {
    quote:
      "Outstanding work on the TDI Group locality and sales content. Team NS Ventures — you guys make it look easy. Thank you, Prateek, for the great execution.",
    name: "Nishkarsh Chauhan",
    company: "Anarock",
    logo: "anarock.png",
    clientLogo: "ANAROCK.webp",
    role: "Marketing Head",
  },
  {
    quote:
      "Big thank you to Prateek and Team NS Ventures. Your support and consistent delivery across all our projects in India has made a real impact. Keep up the amazing work.",
    name: "Prithwish Kotian",
    company: "Prestige Group",
    logo: "prestige.png",
    clientLogo: "Prestige Group.webp",
    role: "Corporate Communications",
  },
  {
    quote:
      "Great execution of our project video for Central Park. Thank you NS Ventures — it's always a pleasure working with your team.",
    name: "Aman Khatri",
    company: "Central Park",
    logo: "central-park.png",
    clientLogo: "Central Park.webp",
    role: "Marketing Head",
  },
  {
    quote:
      "Excellent sales and locality videos delivered by NS Ventures. Your effort and quality truly stand out. Kudos to the entire team!",
    name: "Kaustubh",
    company: "House of Hiranandani",
    logo: "house-of-hiranandani.png",
    clientLogo: "House of Hiranandani.webp",
    role: "Marketing",
  },
  {
    quote:
      "Thank you for your efforts and perfection, Team NS Ventures — project launch content for Atmosphere.",
    name: "Tapasya",
    company: "Puravankara",
    logo: "puravankara.png",
    clientLogo: "PURAVANKARA.webp",
    role: "Marketing Head",
  },
  {
    quote:
      "We from Team Speed Infra thank Prateek and Team NS Ventures for their patience, dedication, and working with us on multiple projects across Hyderabad.",
    name: "Ravikiran & Shalini",
    company: "Speed Infra",
    logo: "speed-infra.png",
    clientLogo: "Speed Infra Developers LLP.webp",
    role: "Marketing",
  },
  {
    quote:
      "Thank you for your fastest turnaround for our launch projects and perfect output as required in each content delivery.",
    name: "Reshma",
    company: "Meenakshi Group",
    logo: "meenakshi.png",
    clientLogo: "Meenakshi Group.webp",
    role: "Marketing",
  },
];
