/**
 * Logos live in `public/Client Logos/` — names carry spaces, so encode at use.
 * Regenerate with: node scripts/build-client-logos.mjs
 */
export interface ClientLogo {
  name: string
  file: string
  /**
   * Height multiplier so every logo reads at one size. A tall lockup covers
   * less area than a wide wordmark at the same height, and a finely drawn
   * mark reads lighter than a heavy one at the same size; both are lifted.
   * Measured, not guessed -- see scripts/measure-logo-scales.mjs.
   */
  scale?: number
  /**
   * Empty space either side of the mark inside its own file, in units of the
   * drawn height. Pulled back in as negative margin so the gap between two
   * marks is the gap set in CSS, and not that plus whatever padding each
   * file happens to carry.
   */
  padLeft?: number
  padRight?: number
}

/** Major builders — the marquee's top row, shown larger. */
export const FEATURED_CLIENT_LOGOS: ClientLogo[] = [
  { name: "PURAVANKARA", file: "PURAVANKARA.webp", scale: 1.19, padLeft: 0.172, padRight: 0.161 },
  { name: "DLF", file: "DLF.webp", padLeft: 0.172, padRight: 0.161 },
  { name: "Godrej Properties", file: "Godrej Properties.webp", scale: 1.07, padLeft: 0.149, padRight: 0.149 },
  { name: "Emaar", file: "Emaar.webp", scale: 1.09, padLeft: 0.172, padRight: 0.161 },
  { name: "Prestige Group", file: "Prestige Group.webp", scale: 1.45, padLeft: 0.736, padRight: 0.747 },
  { name: "M3M", file: "M3M.webp", scale: 1.07, padLeft: 0.287, padRight: 0.299 },
  { name: "DAMAC", file: "DAMAC.webp", scale: 1.22, padLeft: 0.172, padRight: 0.161 },
  { name: "Lodha", file: "Lodha.webp", scale: 1.04, padLeft: 0.172, padRight: 0.149 },
  { name: "Shapoorji Pallonji", file: "Shapoorji Pallonji.webp", scale: 1.13, padLeft: 0.391, padRight: 0.38 },
  { name: "Sobha Realty", file: "Sobha Realty.webp", scale: 1.03, padLeft: 0.172, padRight: 0.161 },
  { name: "Tata Housing", file: "Tata Housing.webp", scale: 1.29, padLeft: 0.564, padRight: 0.552 },
  { name: "Purva", file: "Purva.webp", scale: 1.02, padLeft: 0.172, padRight: 0.161 },
  { name: "House of Hiranandani", file: "House of Hiranandani.webp", scale: 1.08, padLeft: 0.31, padRight: 0.31 },
  { name: "Hero Realty", file: "Hero Realty.webp", padLeft: 0.172, padRight: 0.161 },
  { name: "Omaxe", file: "Omaxe.webp", scale: 1.03, padLeft: 0.161, padRight: 0.161 },
  { name: "Provident", file: "Provident.webp", scale: 1.17, padLeft: 0.172, padRight: 0.161 },
  { name: "Reliance Infrastructure", file: "Reliance Infrastructure.webp", padLeft: 0.172, padRight: 0.161 },
  { name: "EXPERION", file: "EXPERION.webp" },
  { name: "Birla Estates", file: "Birla Estates.webp", scale: 1.26, padLeft: 0.529, padRight: 0.529 },
  { name: "Central Park", file: "Central Park.webp", scale: 1.42, padLeft: 0.667, padRight: 0.655 },
  { name: "SmartWorld", file: "SmartWorld.webp", scale: 1.05, padLeft: 0.172, padRight: 0.161 },
  { name: "Brigade Group", file: "Brigade Group.webp", scale: 1.45, padLeft: 0.724, padRight: 0.724 },
  { name: "Eldeco", file: "Eldeco.webp", scale: 1.1, padLeft: 0.172, padRight: 0.161 },
  { name: "Eros Group", file: "Eros Group.webp", scale: 1.34, padLeft: 0.598, padRight: 0.609 },
  { name: "Square Yards", file: "Square Yards.webp", padLeft: 0.172, padRight: 0.161 },
  { name: "Housing.com", file: "Housing.com.webp", scale: 1.21, padLeft: 0.172, padRight: 0.161 },
  { name: "REA Group", file: "REA Group.webp", scale: 1.03, padLeft: 0.172, padRight: 0.161 },
  { name: "99acres", file: "99acres.webp", padLeft: 0.667, padRight: 0.655 },
  { name: "Magicbricks", file: "Magicbricks.webp", scale: 1.15, padLeft: 0.172, padRight: 0.161 },
  { name: "Bestech", file: "Bestech.webp", scale: 1.11, padLeft: 0.172, padRight: 0.161 },
  { name: "L&T Realty", file: "L&T Realty.webp", scale: 1.19, padLeft: 0.149, padRight: 0.149 },
  { name: "Sushma", file: "Sushma.webp", scale: 1.06, padLeft: 0.172, padRight: 0.161 },
  { name: "GHP Group", file: "GHP Group.webp", scale: 1.23, padLeft: 0.506, padRight: 0.494 },
  { name: "American Express", file: "American Express.webp", scale: 1.4, padLeft: 0.644, padRight: 0.655 },
  { name: "Urbanrise", file: "Urbanrise.webp", scale: 1.12, padLeft: 0.172, padRight: 0.161 },
  { name: "Unity Group", file: "Unity Group.webp", scale: 1.04, padLeft: 0.172, padRight: 0.161 },
  { name: "Sunteck", file: "Sunteck.webp", padLeft: 0.172, padRight: 0.161 },
  { name: "Shriram Properties", file: "Shriram Properties.webp", scale: 1.02, padLeft: 0.218, padRight: 0.207 },
  { name: "ANAROCK", file: "ANAROCK.webp", padLeft: 0.172, padRight: 0.161 },
]

/** Everything else — the second row. */
export const OTHER_CLIENT_LOGOS: ClientLogo[] = [
  { name: "Prestige Avon", file: "Prestige Avon.webp", scale: 1.45, padLeft: 0.805, padRight: 0.805 },
  { name: "Homeland ", file: "Homeland .webp", scale: 1.16 },
  { name: "The Falcon", file: "The Falcon.webp", scale: 1.4, padLeft: 0.287, padRight: 0.287 },
  { name: "M3M Elie Saab", file: "M3M Elie Saab.webp" },
  { name: "Uraksha Sunnyvale Homes", file: "Uraksha Sunnyvale Homes.webp", padLeft: 0.172, padRight: 0.149 },
  { name: "Green Lotus Utsav", file: "Green Lotus Utsav.webp", scale: 1.26, padLeft: 0.529, padRight: 0.529 },
  { name: "Purva Eminora", file: "Purva Eminora.webp", scale: 1.03, padLeft: 0.218, padRight: 0.218 },
  { name: "Smart World Elie Saab", file: "Smart World Elie Saab.webp", scale: 1.03, padLeft: 0.23, padRight: 0.207 },
  { name: "42 One Golf Course Road", file: "42 One Golf Course Road.webp", padLeft: 0.172, padRight: 0.161 },
  { name: "Aarnika Infra", file: "Aarnika Infra.webp", scale: 1.05, padLeft: 0.172, padRight: 0.161 },
  { name: "Alliance Group", file: "Alliance Group.webp", padLeft: 0.172, padRight: 0.161 },
  { name: "Ambuja Neotia", file: "Ambuja Neotia.webp", scale: 1.18, padLeft: 0.172, padRight: 0.161 },
  { name: "Ansal API", file: "Ansal API.webp", padLeft: 0.172, padRight: 0.161 },
  { name: "Ashapurna Buildcon", file: "Ashapurna Buildcon.webp", scale: 1.4, padLeft: 0.655, padRight: 0.644 },
  { name: "Asmita", file: "Asmita.webp", padLeft: 0.172, padRight: 0.161 },
  { name: "Assetz Property Group", file: "Assetz Property Group.webp", scale: 1.16, padLeft: 0.425, padRight: 0.402 },
  { name: "August", file: "August.webp" },
  { name: "Avani", file: "Avani.webp", padLeft: 0.172, padRight: 0.161 },
  { name: "Ayana Woods", file: "Ayana Woods.webp", padLeft: 0.172, padRight: 0.161 },
  { name: "Belanova", file: "Belanova.webp", scale: 1.28, padLeft: 0.552, padRight: 0.54 },
  { name: "Birla Arika – Gurugram", file: "Birla Arika – Gurugram.webp", scale: 1.14, padLeft: 0.402, padRight: 0.391 },
  { name: "Callisto", file: "Callisto.webp", scale: 1.22, padLeft: 0.494, padRight: 0.483 },
  { name: "Codename Sensara", file: "Codename Sensara.webp", padLeft: 0.172, padRight: 0.161 },
  { name: "Crestoria", file: "Crestoria.webp", scale: 1.03, padLeft: 0.172, padRight: 0.161 },
  { name: "Crown Residences – At DLF Golf Links", file: "Crown Residences – At DLF Golf Links.webp", scale: 1.27, padLeft: 0.517, padRight: 0.506 },
  { name: "Dalcore", file: "Dalcore.webp", scale: 1.08 },
  { name: "Dawn Digital", file: "Dawn Digital.webp", scale: 1.31, padLeft: 0.586, padRight: 0.575 },
  { name: "Delphine", file: "Delphine.webp", scale: 1.16, padLeft: 0.414, padRight: 0.402 },
  { name: "DesignAnswers", file: "DesignAnswers.webp", scale: 1.28, padLeft: 0.172, padRight: 0.149 },
  { name: "Devasya Bharat", file: "Devasya Bharat.webp", scale: 1.41, padLeft: 0.655, padRight: 0.655 },
  { name: "Dream Land", file: "Dream Land.webp", scale: 1.45, padLeft: 0.77, padRight: 0.77 },
  { name: "Dudhwala Group", file: "Dudhwala Group.webp", scale: 1.11, padLeft: 0.172, padRight: 0.161 },
  { name: "Ekta World", file: "Ekta World.webp", scale: 1.12 },
  { name: "Elan", file: "Elan.webp", scale: 1.02, padLeft: 0.207, padRight: 0.218 },
  { name: "Empyreal Club", file: "Empyreal Club.webp", scale: 1.41, padLeft: 0.655, padRight: 0.655 },
  { name: "Eternia", file: "Eternia.webp", scale: 1.1, padLeft: 0.172, padRight: 0.161 },
  { name: "EverVantage", file: "EverVantage.webp", scale: 1.07, padLeft: 0.172, padRight: 0.161 },
  { name: "Flourish Capital", file: "Flourish Capital.webp", scale: 1.16 },
  { name: "Fom7 Developers", file: "Fom7 Developers.webp", scale: 1.04, padLeft: 0.241, padRight: 0.241 },
  { name: "Futé Services", file: "Futé Services.webp", padLeft: 0.172, padRight: 0.161 },
  { name: "GIC (Gurgaon International City)", file: "GIC (Gurgaon International City).webp", scale: 1.31, padLeft: 0.575, padRight: 0.575 },
  { name: "GIP Infra – Building Responsibly", file: "GIP Infra – Building Responsibly.webp", scale: 1.03, padLeft: 0.172, padRight: 0.149 },
  { name: "Gillco", file: "Gillco.webp" },
  { name: "Gokuldham Estate", file: "Gokuldham Estate.webp", scale: 1.18, padLeft: 0.31, padRight: 0.31 },
  { name: "Goyal", file: "Goyal.webp" },
  { name: "Great value", file: "Great value.webp", scale: 1.14, padLeft: 0.172, padRight: 0.149 },
  { name: "HB Group", file: "HB Group.webp", scale: 1.4, padLeft: 0.655, padRight: 0.644 },
  { name: "Hemnet", file: "Hemnet.webp", scale: 1.03, padLeft: 0.172, padRight: 0.149 },
  { name: "Highland Mayfields", file: "Highland Mayfields.webp", padLeft: 0.172, padRight: 0.149 },
  { name: "Homecierge", file: "Homecierge.webp", scale: 1.3, padLeft: 0.506, padRight: 0.506 },
  { name: "ISKCON", file: "ISKCON.webp", scale: 1.36, padLeft: 0.621, padRight: 0.621 },
  { name: "IkAahi", file: "IkAahi.webp", scale: 1.2 },
  { name: "JLPL", file: "JLPL.webp", padLeft: 0.172, padRight: 0.161 },
  { name: "Jaypee Infratech", file: "Jaypee Infratech.webp" },
  { name: "Joyville by Shapoorji Pallonji", file: "Joyville by Shapoorji Pallonji.webp", scale: 1.07, padLeft: 0.299, padRight: 0.299 },
  { name: "Kati Patang Commune", file: "Kati Patang Commune.webp", scale: 1.45, padLeft: 0.69, padRight: 0.69 },
  { name: "KeyDemand", file: "KeyDemand.webp", scale: 1.27, padLeft: 0.172, padRight: 0.161 },
  { name: "Krisumi", file: "Krisumi.webp", scale: 1.13, padLeft: 0.172, padRight: 0.161 },
  { name: "Lakegrove", file: "Lakegrove.webp", padLeft: 0.172, padRight: 0.161 },
  { name: "Livspace", file: "Livspace.webp", scale: 1.24, padLeft: 0.172, padRight: 0.161 },
  { name: "MARNIKA INFRA", file: "MARNIKA INFRA.webp", scale: 1.08, padLeft: 0.172, padRight: 0.161 },
  { name: "Maa Acorn", file: "Maa Acorn.webp", scale: 1.19 },
  { name: "Makaan", file: "Makaan.webp", scale: 1.03, padLeft: 0.172, padRight: 0.161 },
  { name: "Mapletree", file: "Mapletree.webp", scale: 1.15, padLeft: 0.172, padRight: 0.161 },
  { name: "Meenakshi Group", file: "Meenakshi Group.webp", scale: 1.09, padLeft: 0.172, padRight: 0.161 },
  { name: "Meraqui", file: "Meraqui.webp", scale: 1.13, padLeft: 0.299, padRight: 0.299 },
  { name: "Merlin Group", file: "Merlin Group.webp", padLeft: 0.172, padRight: 0.161 },
  { name: "Mountain Mist", file: "Mountain Mist.webp", scale: 1.43, padLeft: 0.667, padRight: 0.667 },
  { name: "Mäklarringen", file: "Mäklarringen.webp", scale: 1.18, padLeft: 0.172, padRight: 0.161 },
  { name: "NBCC", file: "NBCC.webp", scale: 1.42, padLeft: 0.667, padRight: 0.655 },
  { name: "Numax", file: "Numax.webp", padLeft: 0.149, padRight: 0.161 },
  { name: "OPS Realty", file: "OPS Realty.webp", padLeft: 0.172, padRight: 0.149 },
  { name: "PS Group", file: "PS Group.webp", scale: 1.25, padLeft: 0.172, padRight: 0.161 },
  { name: "Paras", file: "Paras.webp", scale: 1.27, padLeft: 0.172, padRight: 0.161 },
  { name: "PixelDo Interactive Media", file: "PixelDo Interactive Media.webp", padLeft: 0.172, padRight: 0.149 },
  { name: "Prateek Group", file: "Prateek Group.webp", scale: 1.02, padLeft: 0.172, padRight: 0.161 },
  { name: "PropTiger", file: "PropTiger.webp", scale: 1.09, padLeft: 0.172, padRight: 0.161 },
  { name: "Propvr", file: "Propvr.webp", scale: 1.1, padLeft: 0.172, padRight: 0.149 },
  { name: "Purvaland", file: "Purvaland.webp", scale: 1.21, padLeft: 0.172, padRight: 0.161 },
  { name: "Raheja", file: "Raheja.webp", scale: 1.1 },
  { name: "Ralith Realty", file: "Ralith Realty.webp", scale: 1.02, padLeft: 0.218, padRight: 0.196 },
  { name: "Regal Park", file: "Regal Park.webp", scale: 1.09, padLeft: 0.241, padRight: 0.241 },
  { name: "Rezonance", file: "Rezonance.webp", scale: 1.04, padLeft: 0.172, padRight: 0.161 },
  { name: "Runwal Realty", file: "Runwal Realty.webp", scale: 1.23, padLeft: 0.172, padRight: 0.161 },
  { name: "SAYA", file: "SAYA.webp", padLeft: 0.172, padRight: 0.161 },
  { name: "SGIT Sonipat Global Industrial Township", file: "SGIT Sonipat Global Industrial Township.webp", scale: 1.21, padLeft: 0.483, padRight: 0.483 },
  { name: "Saatori", file: "Saatori.webp", scale: 1.33, padLeft: 0.598, padRight: 0.598 },
  { name: "Sandha Homes", file: "Sandha Homes.webp", scale: 1.02, padLeft: 0.172, padRight: 0.161 },
  { name: "Sanskar", file: "Sanskar.webp", padLeft: 0.172, padRight: 0.161 },
  { name: "Shri Divine Group", file: "Shri Divine Group.webp", scale: 1.45, padLeft: 0.701, padRight: 0.701 },
  { name: "Solitaire City", file: "Solitaire City.webp", scale: 1.36, padLeft: 0.621, padRight: 0.621 },
  { name: "Southwoods", file: "Southwoods.webp", padLeft: 0.172, padRight: 0.161 },
  { name: "Sparrow", file: "Sparrow.webp", scale: 1.45, padLeft: 0.805, padRight: 0.793 },
  { name: "Speed Infra Developers LLP", file: "Speed Infra Developers LLP.webp", scale: 1.28, padLeft: 0.552, padRight: 0.552 },
  { name: "Sterlitee", file: "Sterlitee.webp", scale: 1.36, padLeft: 0.621, padRight: 0.621 },
  { name: "Suraksha Reality", file: "Suraksha Reality.webp", scale: 1.22, padLeft: 0.172, padRight: 0.161 },
  { name: "TARC Ishva", file: "TARC Ishva.webp", scale: 1.06, padLeft: 0.172, padRight: 0.161 },
  { name: "TDI", file: "TDI.webp", scale: 1.09, padLeft: 0.333, padRight: 0.322 },
  { name: "Trinity Infratech", file: "Trinity Infratech.webp", scale: 1.23, padLeft: 0.172, padRight: 0.161 },
  { name: "Unity Group Homeland", file: "Unity Group Homeland.webp", scale: 1.45 },
  { name: "Vaishnavi Group", file: "Vaishnavi Group.webp", padLeft: 0.172, padRight: 0.161 },
  { name: "Vara Heights", file: "Vara Heights.webp", padLeft: 0.172, padRight: 0.161 },
  { name: "Vihaan Greens", file: "Vihaan Greens.webp", scale: 1.21, padLeft: 0.172, padRight: 0.161 },
  { name: "Waterfall Suites", file: "Waterfall Suites.webp", scale: 1.45, padLeft: 0.564, padRight: 0.564 },
  { name: "Waterside Residences – The Forest Reserve", file: "Waterside Residences – The Forest Reserve.webp", scale: 1.04, padLeft: 0.172, padRight: 0.161 },
  { name: "Whiteland", file: "Whiteland.webp", scale: 1.06, padLeft: 0.172, padRight: 0.161 },
  { name: "Wofford Realty", file: "Wofford Realty.webp", scale: 1.19, padLeft: 0.172, padRight: 0.161 },
  { name: "Wonder Lagoons", file: "Wonder Lagoons.webp", scale: 1.14, padLeft: 0.391, padRight: 0.391 },
  { name: "XRBIA", file: "XRBIA.webp", scale: 1.17, padLeft: 0.172, padRight: 0.161 },
  { name: "Yugen", file: "Yugen.webp", padLeft: 0.172, padRight: 0.161 },
  { name: "ZmartBuild", file: "ZmartBuild.webp", scale: 1.04, padLeft: 0.172, padRight: 0.149 },
  { name: "idealista", file: "idealista.webp", scale: 1.11, padLeft: 0.172, padRight: 0.161 },
  { name: "Experion Capital", file: "Experion Capital.webp", scale: 1.07, padLeft: 0.161, padRight: 0.161 },
  { name: "Prestige Palm Court", file: "Prestige Palm Court.webp", scale: 1.45, padLeft: 0.69, padRight: 0.69 },
  { name: "Homeland Global Park", file: "Homeland Global Park.webp", scale: 1.26, padLeft: 0.506, padRight: 0.506 },
  { name: "The Prestige City", file: "The Prestige City.webp", padLeft: 0.172, padRight: 0.161 },
  { name: "M3M Forestia West", file: "M3M Forestia West.webp", scale: 1.16, padLeft: 0.172, padRight: 0.172 },
  { name: "Uraksha Tanishq Square", file: "Uraksha Tanishq Square.webp", scale: 1.09, padLeft: 0.333, padRight: 0.322 },
  { name: "Green Reserve", file: "Green Reserve.webp", padLeft: 0.172, padRight: 0.161 },
  { name: "Purva Windermere", file: "Purva Windermere.webp", padLeft: 0.172, padRight: 0.161 },
  { name: "Smart World Nature's Court", file: "Smart World Nature's Court.webp", scale: 1.03, padLeft: 0.23, padRight: 0.23 },
  { name: "Experion Elements", file: "Experion Elements.webp" },
  { name: "Prestige Southern Star", file: "Prestige Southern Star.webp", scale: 1.17, padLeft: 0.437, padRight: 0.437 },
  { name: "Homeland Infinia", file: "Homeland Infinia.webp", scale: 1.44 },
  { name: "The Royal Ranches", file: "The Royal Ranches.webp", scale: 1.41, padLeft: 0.172, padRight: 0.161 },
  { name: "M3M Innovation Park", file: "M3M Innovation Park.webp", padLeft: 0.172, padRight: 0.161 },
  { name: "Uraksha Yamuna Vihar", file: "Uraksha Yamuna Vihar.webp", scale: 1.15, padLeft: 0.402, padRight: 0.402 },
  { name: "Experion Emerelle", file: "Experion Emerelle.webp" },
  { name: "Prestige Spring Heights", file: "Prestige Spring Heights.webp", scale: 1.45, padLeft: 0.667, padRight: 0.667 },
  { name: "Homeland Regalia", file: "Homeland Regalia.webp", scale: 1.44 },
  { name: "The Westerlies", file: "The Westerlies.webp", scale: 1.23, padLeft: 0.506, padRight: 0.494 },
  { name: "Experion FDI", file: "Experion FDI.webp", padLeft: 0.057, padRight: 0.057 },
  { name: "Prestige Suncrest", file: "Prestige Suncrest.webp", scale: 1.39, padLeft: 0.644, padRight: 0.644 },
  { name: "Experion Virsa", file: "Experion Virsa.webp", scale: 1.31, padLeft: 0.575, padRight: 0.575 },
  { name: "Experion 142 Golf Course Road", file: "Experion 142 Golf Course Road.webp", scale: 1.1 },
]

export const CLIENT_LOGOS: ClientLogo[] = [
  ...FEATURED_CLIENT_LOGOS,
  ...OTHER_CLIENT_LOGOS,
]

/**
 * The measured scale and padding for a logo, by filename.
 *
 * Anywhere a client logo is drawn has the same problem the marquee had: the
 * files carry different amounts of empty space and different weights, so a
 * fixed box renders one logo filling it and the next floating small in the
 * middle. Reusing the measurements keeps every place consistent.
 */
const BY_FILE = new Map(CLIENT_LOGOS.map((l) => [l.file, l]))

export function clientLogoMetrics(file: string): {
  scale: number
  padLeft: number
  padRight: number
} {
  const l = BY_FILE.get(file)
  return { scale: l?.scale ?? 1, padLeft: l?.padLeft ?? 0, padRight: l?.padRight ?? 0 }
}

export function clientLogoSrc(file: string): string {
  return encodeURI(`${import.meta.env.BASE_URL}Client Logos/${file}`)
}
