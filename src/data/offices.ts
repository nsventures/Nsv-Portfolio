/**
 * Offices, taken from the "Our Presence" section on nsventures.in.
 *
 * Addresses are reproduced as that site lists them. Chandigarh is the base and
 * matches the address already in data/contact.ts.
 */
export interface Office {
  city: string
  address: string[]
  /** Filename under public/presence/ — the same city photo nsventures.in uses. */
  photo: string
  /** The base office, marked in the UI. */
  home?: boolean
}

export const OFFICES: Office[] = [
  {
    city: 'Chandigarh',
    photo: 'chandigarh.webp',
    address: ['Tower A, Bestech Business Tower', 'Sector 66, Mohali'],
    home: true,
  },
  {
    city: 'Delhi',
    photo: 'delhi.webp',
    address: ['5th Floor, Caddie Commercial Tower', 'Aerocity, New Delhi 110037'],
  },
  {
    city: 'Mumbai',
    photo: 'mumbai.webp',
    address: ['Innov8, Parinee Crescanzo', 'BKC, Bandra East'],
  },
  {
    city: 'Bengaluru',
    photo: 'bengaluru.webp',
    address: ['Workflo, Umiya Emporium', 'Koramangala'],
  },
  {
    city: 'Hyderabad',
    photo: 'hyderabad.webp',
    address: ['Workflo, Hitex Bizness Square', 'Hitec City'],
  },
  {
    city: 'Ahmedabad',
    photo: 'ahmedabad.webp',
    address: ['West Gate, Sarkhej — 22nd Floor', 'Gandhinagar Highway'],
  },
]
