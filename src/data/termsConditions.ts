import type { PolicySection } from './privacyPolicy'

/**
 * The terms and conditions, carried over verbatim from the WordPress site
 * this app replaces (nsventures.in/terms-conditions/, effective 21 May 2025).
 *
 * Reproduced as written, with the same two mechanical substitutions the
 * privacy policy needed: the contact details come from data/contact rather
 * than being restated, and the email in the original was obfuscated against
 * scrapers (`in**@********es.in`) so could not be copied. Nothing is
 * paraphrased — the wording is the company's, not ours.
 *
 * The old page lived at /terms-conditions. This one is at
 * /terms-and-conditions, which is what the footer already links to.
 */
export const TERMS_EFFECTIVE = '21 May 2025'

export const TERMS_INTRO = [
  'Welcome to https://nsventures.in, the official website of NS Ventures. By accessing or using our website, you agree to be bound by the following Terms and Conditions. If you do not agree with any part of these terms, please do not use our site.',
]

export const TERMS_SECTIONS: PolicySection[] = [
  {
    heading: 'Use of Website',
    body: [
      'You agree to use the website only for lawful purposes and in a way that does not infringe upon the rights of, restrict, or inhibit anyone else’s use and enjoyment of the site. Prohibited behavior includes:',
    ],
    list: [
      'Harassment or causing distress to other users.',
      'Transmitting obscene or offensive content.',
      'Attempting to hack or damage the website.',
    ],
  },
  {
    heading: 'Intellectual Property',
    body: [
      'All content on this website, including but not limited to text, graphics, logos, images, audio clips, and software, is the property of NS Ventures or its content suppliers and is protected by applicable copyright and intellectual property laws.',
      'You may not reproduce, distribute, or exploit any material from this site without prior written consent from NS Ventures.',
    ],
  },
  {
    heading: 'Services Disclaimer',
    body: [
      'While we strive to provide accurate and up-to-date information, NS Ventures makes no warranties or representations of any kind about the accuracy, reliability, or completeness of any information on this website. The services and content are provided “as is” and “as available” without any warranties of any kind.',
    ],
  },
  {
    heading: 'Limitation of Liability',
    body: [
      'NS Ventures shall not be liable for any direct, indirect, incidental, special, or consequential damages resulting from:',
    ],
    list: [
      'The use or inability to use the website.',
      'Unauthorized access or alterations to your data transmissions.',
      'Any other matter related to the website or our services.',
    ],
  },
  {
    heading: 'Third-Party Links',
    body: [
      'Our website may include links to third-party websites that are not controlled or maintained by NS Ventures. We do not endorse and are not responsible for the content, privacy policies, or practices of any third-party sites.',
    ],
  },
  {
    heading: 'Privacy',
    body: [
      'Your use of our website is also governed by our Privacy Policy, which can be found at https://www.nsventures.in/privacy-policy. Please review this page to understand how we collect and handle your personal information.',
    ],
  },
  {
    heading: 'Changes to Terms',
    body: [
      'NS Ventures reserves the right to change or update these Terms and Conditions at any time without prior notice. Your continued use of the website after any changes constitutes your acceptance of the new Terms.',
    ],
  },
  {
    heading: 'Governing Law',
    body: [
      'These Terms and Conditions shall be governed by and construed in accordance with the laws of India. Any disputes relating to these terms shall be subject to the exclusive jurisdiction of the courts located in Mohali.',
    ],
  },
]
