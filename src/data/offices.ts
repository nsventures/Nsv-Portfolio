/**
 * Offices, taken from the "Our Presence" section on nsventures.in.
 *
 * Addresses are reproduced as that site lists them. Chandigarh is the base and
 * matches the address already in data/contact.ts.
 *
 * `locality` / `region` / `postalCode` exist for the PostalAddress in the
 * organization schema, which needs the parts separated — they are not shown in
 * the UI, which renders `address` as written. Only values the source actually
 * states are filled in; nothing here is guessed.
 */
export interface Office {
  city: string
  /** As displayed, line by line. */
  address: string[]
  /** Filename under public/presence/ — the same city photo nsventures.in uses. */
  photo: string
  /** schema.org addressLocality — the municipality the office sits in. */
  locality: string
  /** schema.org addressRegion — state or union territory. */
  region: string
  /** schema.org postalCode, where the source states one. */
  postalCode?: string
  /** The base office, marked in the UI and used as the organization's address. */
  home?: boolean
}

export const OFFICES: Office[] = [
  {
    city: 'Chandigarh',
    photo: 'chandigarh.webp',
    address: ['Tower A, Bestech Business Tower', 'Sector 66, Mohali'],
    locality: 'Mohali',
    region: 'Punjab',
    home: true,
  },
  {
    city: 'Delhi',
    photo: 'delhi.webp',
    address: ['5th Floor, Caddie Commercial Tower', 'Aerocity, New Delhi 110037'],
    locality: 'New Delhi',
    region: 'Delhi',
    postalCode: '110037',
  },
  {
    city: 'Mumbai',
    photo: 'mumbai.webp',
    address: ['Innov8, Parinee Crescanzo', 'BKC, Bandra East'],
    locality: 'Mumbai',
    region: 'Maharashtra',
  },
  {
    city: 'Bengaluru',
    photo: 'bengaluru.webp',
    address: ['Workflo, Umiya Emporium', 'Koramangala'],
    locality: 'Bengaluru',
    region: 'Karnataka',
  },
  {
    city: 'Hyderabad',
    photo: 'hyderabad.webp',
    address: ['Workflo, Hitex Bizness Square', 'Hitec City'],
    locality: 'Hyderabad',
    region: 'Telangana',
  },
  {
    city: 'Ahmedabad',
    photo: 'ahmedabad.webp',
    address: ['West Gate, Sarkhej — 22nd Floor', 'Gandhinagar Highway'],
    locality: 'Ahmedabad',
    region: 'Gujarat',
  },
]

/** The base office. Every list here has one, so this never returns undefined. */
export const HOME_OFFICE: Office = OFFICES.find((office) => office.home) ?? OFFICES[0]
