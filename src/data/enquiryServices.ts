import { SITE_SERVICES } from './site'

/**
 * What the "what do you need" dropdown offers.
 *
 * Derived from SITE_SERVICES rather than restated, so the form, the
 * organization schema and llms.txt can never list a different set of
 * services. The first granular version of this listed 22 options across four
 * groups — too many choices for an optional field someone fills in on the way
 * to asking for a call. Six top-level services and an escape hatch.
 *
 * The chosen value is stored in `inquiries.project_type`, so these strings
 * land in the CRM. Renaming one does not rewrite rows already saved.
 */
export const ENQUIRY_OTHER = 'Not sure yet — advise me'

export const ENQUIRY_SERVICES: string[] = [
  ...SITE_SERVICES.map((service) => service.name),
  ENQUIRY_OTHER,
]
