/**
 * BriefReady — shared sample fixtures (backend-owned).
 * Sagnik's UI imports these exact fixtures: `import { SAMPLES, SAMPLE_REPLY } from '@/lib/samples'`.
 * Do not change ids, labels, or text without coordinating (they are contract fixtures).
 */

export interface SampleRequest {
  id: string;
  label: string;
  text: string;
}

export const SAMPLES: SampleRequest[] = [
  {
    id: 'bakery',
    label: 'Sample: Bakery (vague)',
    text: 'Hi! Can you build a modern website for my bakery quickly? I need it to look nice and work on phones. Budget is small. Let me know.',
  },
  {
    id: 'negation',
    label: 'Sample: Negation & dates',
    text: 'Need a 5-page portfolio site, no e-commerce. I will provide all text and logo. Must launch by 12 May. Make it clean and modern.',
  },
  {
    id: 'contradiction',
    label: 'Sample: Contradiction',
    text: 'Build a booking app for my salon. Launch by Friday, no rush though. Budget around $500-$800. Make it simple and user-friendly.',
  },
  {
    id: 'detailed',
    label: 'Sample: Detailed brief',
    text: 'We need a 6-page website for our accounting firm (Home, Services, About, Pricing, Blog, Contact). Features: contact form, appointment booking, and FAQ section. Must launch by 15 Feb 2027. Budget is $2,000-$2,500 USD. I will provide logo and all text by 20 Jan. Hosting and domain are already on our Cloudflare account — you handle setup. We expect 2 rounds of revisions and sign-off when all pages match the approved design.',
  },
];

export const SAMPLE_REPLY: { label: string; text: string } = {
  label: 'Sample: Client reply',
  text: 'Thanks! We want 4 pages: Home, Menu, About and Contact. Please include a contact form and a menu download — no online ordering. Launch date is 20 Feb 2027. Our budget is $1,200 USD. I will provide the logo, photos and all text by next Monday. We need 2 rounds of revisions and will approve when the pages match the Figma mockup. For hosting, we already have a domain and hosting account you can use.',
};
