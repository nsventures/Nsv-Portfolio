/**
 * What the "service" dropdown on the callback form offers.
 *
 * Grouped the same way the footer groups them, and the labels match the
 * footer's service links, so a visitor who clicked "Digital Twins" and then
 * opened the form sees the same words. Kept here rather than derived from
 * footerLinks because the footer is a navigation list — it answers "where can
 * I go", and this answers "what do you want" — and the two should be free to
 * diverge without one silently rewriting the other.
 *
 * The value is what gets stored in `inquiries.project_type`, so these strings
 * end up in the CRM. Change a label and old rows keep the old wording.
 */
export interface EnquiryServiceGroup {
  label: string
  options: string[]
}

export const ENQUIRY_SERVICE_GROUPS: EnquiryServiceGroup[] = [
  {
    label: 'Video Production',
    options: [
      'Locality Films',
      'Connectivity Videos',
      'Project Showcase Video',
      'Celebrity & Model Videos',
      'Project Investor Videos',
      'Construction Update Videos',
      'Drone Cinematography',
      'Real Estate Photography',
    ],
  },
  {
    label: 'Virtual Reality',
    options: [
      'Aerial Virtual Tour',
      'Interior Virtual Tour',
      '3D Virtual Tour',
      'Digital Twins',
      'Augmented Reality',
      'Experience Centre',
    ],
  },
  {
    label: 'Technology Development',
    options: [
      'Real Estate Website Development',
      'Real Estate Mobile Applications',
      'Marketing AI Workflow',
      'Sales AI Workflow',
      'Real Estate Lead Generation',
      'AI Sales & CRM Agents',
    ],
  },
  {
    label: 'Something else',
    options: ['Social Media Content', 'Not sure yet — advise me'],
  },
]

/** Flat list, for validating whatever a form sends back. */
export const ENQUIRY_SERVICES: string[] = ENQUIRY_SERVICE_GROUPS.flatMap(
  (group) => group.options,
)
