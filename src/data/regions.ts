/**
 * Markets grouped the way DJI groups its region picker.
 *
 * Chosen for real estate market size and for where NS Ventures' work travels:
 * the Gulf, the major Asia-Pacific markets, Western Europe and North America.
 * `home` marks the base market.
 */
export type Market = { name: string; note: string; home?: boolean };

export const REGIONS: { region: string; markets: Market[] }[] = [
  {
    region: "India",
    markets: [
      { name: "India", note: "English · हिन्दी", home: true },
    ],
  },
  {
    region: "Middle East",
    markets: [
      { name: "United Arab Emirates", note: "English · العربية" },
      { name: "Saudi Arabia", note: "English · العربية" },
      { name: "Qatar", note: "English · العربية" },
      { name: "Kuwait", note: "English · العربية" },
      { name: "Bahrain", note: "English · العربية" },
      { name: "Oman", note: "English · العربية" },
    ],
  },
  {
    region: "Asia Pacific",
    markets: [
      { name: "Singapore", note: "English" },
      { name: "Australia", note: "English" },
      { name: "Hong Kong, China", note: "English · 繁體中文" },
      { name: "Japan", note: "English · 日本語" },
      { name: "Malaysia", note: "English" },
      { name: "Indonesia", note: "English" },
      { name: "Thailand", note: "English" },
      { name: "Vietnam", note: "English" },
      { name: "Philippines", note: "English" },
      { name: "New Zealand", note: "English" },
    ],
  },
  {
    region: "Europe",
    markets: [
      { name: "United Kingdom", note: "English" },
      { name: "Germany", note: "English · Deutsch" },
      { name: "France", note: "English · Français" },
      { name: "Spain", note: "English · Español" },
      { name: "Italy", note: "English · Italiano" },
      { name: "Netherlands", note: "English" },
      { name: "Switzerland", note: "English · Deutsch" },
      { name: "Sweden", note: "English" },
      { name: "Portugal", note: "English" },
      { name: "Poland", note: "English" },
    ],
  },
  {
    region: "Americas",
    markets: [
      { name: "United States", note: "English" },
      { name: "Canada", note: "English · Français" },
      { name: "Mexico", note: "English · Español" },
      { name: "Brazil", note: "English · Português" },
    ],
  },
  {
    region: "Africa",
    markets: [
      { name: "South Africa", note: "English" },
      { name: "Kenya", note: "English" },
      { name: "Nigeria", note: "English" },
      { name: "Egypt", note: "English · العربية" },
    ],
  },
];
