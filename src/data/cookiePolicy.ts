import type { PolicySection } from './privacyPolicy'

/**
 * The cookie policy.
 *
 * Written from what the site actually does, not from a template. At the time
 * of writing it sets no cookies at all — four keys in the browser's own
 * storage, every one needed for a feature the visitor asked for. Saying so
 * plainly is both more accurate and more reassuring than the usual page
 * describing cookies that do not exist.
 *
 * Keep this in step with lib/consent. If a category is registered there,
 * it has to be described here.
 */
export const COOKIE_POLICY_EFFECTIVE = '11 December 2026'

export const COOKIE_POLICY_INTRO = [
  'This policy explains what NS Ventures stores in your browser when you use this website, why, and what control you have over it.',
  'The short version: we do not use cookies. We store a small number of items in your browser’s own local storage so the site works as you expect — nothing that identifies you, nothing that follows you to other sites, and nothing shared with advertisers.',
]

export const COOKIE_POLICY_SECTIONS: PolicySection[] = [
  {
    heading: 'Cookies we set',
    body: [
      'None. This website does not set cookies of its own, and it does not place third-party advertising or tracking cookies.',
      'If that changes, this page will be updated before the change goes live, and you will be asked for consent first.',
    ],
  },
  {
    heading: 'What we store in your browser',
    body: [
      'These are kept in local storage on your own device. They are not transmitted to us with every request the way a cookie is, and they are not readable by other websites.',
    ],
    list: [
      'Portfolio access session — records that you have verified your phone number, so you are not asked again during the session. Expires after 30 minutes.',
      'Preview allowance — records which pieces of work you have already opened under the free preview, so the count is accurate.',
      'Callback prompt — records that you have already seen the callback offer, so it appears once rather than on every page.',
      'Consent choice — recorded only once there is something optional to consent to, so we remember your answer.',
    ],
  },
  {
    heading: 'Analytics',
    body: [
      'We use Vercel Analytics to understand which pages are visited. It is privacy-preserving by design: it sets no cookies, does not use a device fingerprint, and does not build a profile of you across sites. Because it cannot identify you, it does not require consent.',
    ],
  },
  {
    heading: 'Third-party content',
    body: [
      'Some pages embed video and virtual tours hosted elsewhere, including YouTube. When you play an embedded video, that provider may set its own cookies under its own policy, which we do not control. We use YouTube’s privacy-enhanced mode where we can, which defers that until you press play.',
    ],
  },
  {
    heading: 'Your choices',
    body: [
      'Where consent applies, you can change your answer at any time using the Cookie preferences link in the footer. You can also clear site data for this domain in your browser settings at any time; the only consequence is that the site will ask you to verify again and will show the callback offer once more.',
      'Refusing anything optional never reduces access to the site or its content.',
    ],
  },
  {
    heading: 'Changes to this policy',
    body: [
      'If we add anything that stores or reads information on your device beyond what is listed above, we will update this page and ask for your consent before it runs.',
    ],
  },
]
