import { isCountry } from '@/lib/study-abroad/countries';

export const TOOLS = [
    { slug: 'blocked-account-calculator', title: 'Germany blocked account calculator', country: 'germany', summary: 'The rupee amount you need for the German blocked account, including provider fees and your bank\'s transfer charges.' },
    { slug: 'i20-cost-calculator', title: 'US I-20 proof of funds calculator', country: 'usa', summary: 'How much money you must show for your F-1 visa, based on the tuition and living costs on your I-20.' },
    { slug: 'uk-funds-calculator', title: 'UK Student visa cost and proof of funds calculator', country: 'uk', summary: 'How much tuition and living money you must hold for 28 days for a UK Student visa, in pounds and rupees, plus the health surcharge.' },
    { slug: 'australia-funds-calculator', title: 'Australia Student visa financial capacity calculator', country: 'australia', summary: 'How much money to show for an Australia Student visa: first-year fees, living costs and travel, in Australian dollars and rupees.' },
    { slug: 'bavarian-grade-calculator', title: 'Indian CGPA to German grade converter', country: 'germany', summary: 'Converts your CGPA or percentage to the German 1.0–4.0 scale with the Bavarian formula universities use.' },
    { slug: 'rbi-lrs-tcs-calculator', title: 'TCS on foreign remittance calculator', country: null, summary: 'The tax collected at source (TCS) when you send money abroad for fees and living costs, and how an education loan changes it.' },
] as const;

export const LAUNCHED_TOOLS = TOOLS.filter(t => !t.country || isCountry(t.country));
