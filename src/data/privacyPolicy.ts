/**
 * The privacy policy, carried over verbatim from the WordPress site this app
 * replaces (nsventures.in/privacy-policy/, effective 21 May 2025).
 *
 * Reproduced as written. Two mechanical substitutions only: the site's own
 * contact details are read from data/contact rather than restated, and the
 * email in the original was obfuscated against scrapers so could not be
 * copied. Nothing else is paraphrased — this is a legal document and the
 * wording is the company's, not ours.
 *
 * It lives here rather than on the old domain because Google Ads and Meta
 * both expect a privacy policy on the domain running the ads.
 */
export interface PolicySection {
  heading: string
  /** Paragraphs, in order. */
  body?: string[]
  /** A bulleted list following the paragraphs. */
  list?: string[]
}

export const PRIVACY_POLICY_EFFECTIVE = '21 May 2025'

export const PRIVACY_POLICY_INTRO = [
  'Welcome to NS Ventures. We are committed to safeguarding your privacy and ensuring that your personal data is protected. This Privacy Policy outlines how we collect, use, store, and protect your information when you visit our website or engage with us via email or phone.',
  'By accessing or using our services, you agree to the practices described in this Privacy Policy.',
]

export const PRIVACY_POLICY_SECTIONS: PolicySection[] = [
  {
    heading: 'Information We Collect',
    body: ['We may collect and process the following types of personal and non-personal information:'],
    list: [
      'Personal Identification Information: Name, email address, phone number, company name, etc., provided voluntarily through contact forms or inquiries.',
      'Technical Data: IP address, browser type and version, time zone setting, operating system, and platform.',
      'Usage Data: Information about how you use our website, such as pages visited and time spent on the site.',
    ],
  },
  {
    heading: 'How We Use Your Information',
    body: ['Your data is used strictly for legitimate business purposes, including:'],
    list: [
      'To respond to inquiries and provide information about our services.',
      'To improve our website and customer service experience.',
      'To send occasional updates, newsletters, or promotional material (only if consent has been given).',
      'To comply with legal obligations and enforce our terms.',
    ],
  },
  {
    heading: 'Data Sharing and Disclosure',
    body: [
      'We do not sell, rent, or trade your personal information with third parties. However, we may share your information:',
    ],
    list: [
      'With trusted service providers who assist us in operating our website and conducting business.',
      'To comply with any legal obligation or enforce our rights.',
      'In the event of a merger or acquisition, where data may be transferred to the new entity.',
    ],
  },
  {
    heading: 'Data Security',
    body: [
      'We implement robust security measures to protect your personal data from unauthorized access, alteration, disclosure, or destruction. While no online service is 100% secure, we strive to use commercially acceptable means to protect your information.',
    ],
  },
  {
    heading: 'Your Rights',
    body: ['Subject to applicable laws, you may have the right to:'],
    list: [
      'Access the personal information we hold about you.',
      'Request correction or deletion of your information.',
      'Withdraw consent for processing your data.',
      'Opt out of receiving marketing communications.',
    ],
  },
  {
    heading: 'Cookies Policy',
    body: [
      'Our website may use cookies and similar technologies to enhance user experience and analyze website traffic. You can manage cookie preferences through your browser settings.',
    ],
  },
  {
    heading: 'Third-Party Links',
    body: [
      'Our website may contain links to third-party sites. We are not responsible for the privacy practices or content of such websites. Please review their privacy policies separately.',
    ],
  },
  {
    heading: "Children's Privacy",
    body: [
      'Our services are not intended for children under the age of 18. We do not knowingly collect personal information from minors.',
    ],
  },
  {
    heading: 'Changes to This Policy',
    body: [
      'We may update this Privacy Policy from time to time. Changes will be posted on this page with an updated effective date. We encourage you to review this page periodically.',
    ],
  },
]
