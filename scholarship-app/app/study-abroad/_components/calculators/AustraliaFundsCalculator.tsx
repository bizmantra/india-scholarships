'use client';

import React, { useState, useEffect } from 'react';
import Link from 'next/link';
import { calculateAustraliaFunds, type AustraliaFundsRates } from '@/lib/study-abroad/australia-funds';

export interface AustraliaFundsCalculatorProps {
  rates: AustraliaFundsRates;
  checkedAt?: string | null;
  fx?: { asOf: string; live: boolean; sourceUrl: string };
}

interface CustomWindow extends Window {
  gtag?: (command: string, action: string, params?: Record<string, unknown>) => void;
}

const formatAUD = (amount: number) =>
  new Intl.NumberFormat('en-AU', { style: 'currency', currency: 'AUD', maximumFractionDigits: 0 }).format(amount);

const formatDate = (iso: string) =>
  new Intl.DateTimeFormat('en-GB', { day: 'numeric', month: 'long', year: 'numeric', timeZone: 'UTC' }).format(new Date(`${iso}T00:00:00Z`));

const formatINR = (amount: number) =>
  new Intl.NumberFormat('en-IN', { style: 'currency', currency: 'INR', maximumFractionDigits: 0 }).format(amount);

export default function AustraliaFundsCalculator({ rates, checkedAt, fx }: AustraliaFundsCalculatorProps) {
  const [firstYearFeeAud, setFirstYearFeeAud] = useState(47040);
  const [feesPaidAud, setFeesPaidAud] = useState(0);
  const [courseMonths, setCourseMonths] = useState(24);
  const [audToInr, setAudToInr] = useState(rates.audToInr);

  const result = calculateAustraliaFunds({
    firstYearFeeAud,
    feesPaidAud,
    courseMonths,
    rates: { ...rates, audToInr },
  });

  useEffect(() => {
    const timer = setTimeout(() => {
      const customWindow = typeof window !== 'undefined' ? (window as unknown as CustomWindow) : null;
      if (customWindow && customWindow.gtag) {
        customWindow.gtag('event', 'use_australia_funds_calculator', {
          first_year_fee_aud: firstYearFeeAud,
          fees_paid_aud: feesPaidAud,
          course_months: courseMonths,
          aud_to_inr: audToInr,
          total_funds_aud: result.totalFundsAud,
          total_funds_inr: result.totalFundsInr,
        });
      }
    }, 2000);
    return () => clearTimeout(timer);
  }, [firstYearFeeAud, feesPaidAud, courseMonths, audToInr, result.totalFundsAud, result.totalFundsInr]);

  return (
    <div>
      <h3 className="text-xl font-bold text-[#0F172A] font-heading mb-1">
        Australia Student Visa Financial Capacity Calculator
      </h3>
      <p className="text-sm text-[#64748B] mb-5">
        Add your first-year fee to the living-cost and travel amounts Home Affairs asks you to show. The visa charge is listed separately.
      </p>

      <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-3 gap-4 pb-5 border-b border-[#E2E8F0] mb-5">
        <div>
          <label htmlFor="au-tuition" className="block text-xs font-bold text-[#64748B] uppercase tracking-wide mb-1.5">
            First-year course fee (AUD)
          </label>
          <input
            id="au-tuition"
            type="number"
            min={0}
            value={firstYearFeeAud}
            onChange={(e) => setFirstYearFeeAud(Math.max(0, parseInt(e.target.value, 10) || 0))}
            className="w-full px-3 py-2 border border-[#CBD5E1] rounded-md text-[#0F172A] focus:outline-none focus:ring-1 focus:ring-[#006c49] font-medium text-sm"
          />
        </div>

        <div>
          <label htmlFor="au-paid" className="block text-xs font-bold text-[#64748B] uppercase tracking-wide mb-1.5">
            Fees already paid (AUD)
          </label>
          <input
            id="au-paid"
            type="number"
            min={0}
            value={feesPaidAud}
            onChange={(e) => setFeesPaidAud(Math.max(0, parseInt(e.target.value, 10) || 0))}
            className="w-full px-3 py-2 border border-[#CBD5E1] rounded-md text-[#0F172A] focus:outline-none focus:ring-1 focus:ring-[#006c49] font-medium text-sm"
          />
        </div>

        <div>
          <label htmlFor="au-months" className="block text-xs font-bold text-[#64748B] uppercase tracking-wide mb-1.5">
            Course length (months)
          </label>
          <input
            id="au-months"
            type="number"
            min={1}
            step="0.5"
            value={courseMonths}
            onChange={(e) => setCourseMonths(Math.max(0, parseFloat(e.target.value) || 0))}
            className="w-full px-3 py-2 border border-[#CBD5E1] rounded-md text-[#0F172A] focus:outline-none focus:ring-1 focus:ring-[#006c49] font-medium text-sm"
          />
        </div>

        <div>
          <label htmlFor="au-fx" className="block text-xs font-bold text-[#64748B] uppercase tracking-wide mb-1.5">
            Exchange rate (1 AUD → INR)
          </label>
          <input
            id="au-fx"
            type="number"
            min={1}
            step="0.01"
            value={audToInr}
            onChange={(e) => setAudToInr(Math.max(0, parseFloat(e.target.value) || 0))}
            className="w-full px-3 py-2 border border-[#CBD5E1] rounded-md text-[#0F172A] focus:outline-none focus:ring-1 focus:ring-[#006c49] font-medium text-sm"
          />
          {fx && (
            <p className="text-xs text-[#64748B] mt-1">
              Starts at the <a href={fx.sourceUrl} target="_blank" rel="noopener noreferrer" className="text-google-blue hover:underline">RBA rate</a> of {formatDate(fx.asOf)}{fx.live ? '' : ' (the latest we could read)'}. Type your bank&apos;s rate to change it.
            </p>
          )}
        </div>
      </div>

      <div className="flex flex-col sm:flex-row justify-between gap-4 pb-5 border-b border-[#E2E8F0] mb-5">
        <div>
          <span className="text-xs font-bold text-[#64748B] uppercase tracking-wide block">
            Money to show for the visa
          </span>
          <span className="text-2xl sm:text-3xl font-extrabold text-[#0F172A] font-heading">
            {formatAUD(result.totalFundsAud)}
          </span>
          <span className="text-xs text-[#64748B] block mt-1">
            {formatAUD(result.feesToShowAud)} unpaid fees + {formatAUD(result.livingCostsAud)} living + {formatAUD(result.travelAud)} travel
          </span>
        </div>
        <div className="sm:text-right">
          <span className="text-xs font-bold text-[#64748B] uppercase tracking-wide block">
            Estimated rupee amount
          </span>
          <span className="text-2xl sm:text-3xl font-extrabold text-[#006c49] font-heading">
            {formatINR(result.totalFundsInr)}
          </span>
          <span className="text-xs text-[#64748B] block mt-1">
            This is the visa minimum, not a full living budget
          </span>
        </div>
      </div>

      <div className="bg-[#F8FAFC] border border-[#E2E8F0] rounded-lg p-4 mb-6 flex flex-col sm:flex-row sm:items-center justify-between gap-2">
        <div>
          <span className="text-xs font-bold text-[#0F172A] uppercase tracking-wide block">
            Student visa charge (paid separately)
          </span>
          <p className="text-xs text-[#64748B] mt-0.5">
            Not part of the money-to-show total. Home Affairs lists the subclass 500 charge from {formatAUD(rates.visaFeeAud)}.
          </p>
        </div>
        <div className="sm:text-right shrink-0">
          <span className="text-lg font-extrabold text-[#0F172A] font-heading block">{formatAUD(result.visaFeeAud)}</span>
          <span className="text-xs text-[#64748B]">{formatINR(result.visaFeeInr)}</span>
        </div>
      </div>

      <div className="mb-6 space-y-2 text-sm text-[#334155] leading-relaxed">
        <h4 className="text-sm font-bold text-[#0F172A] uppercase tracking-wide">Your result explained</h4>
        <p>
          You need to show <strong>{formatAUD(result.totalFundsAud)}</strong> ({formatINR(result.totalFundsInr)}) for unpaid course fees, living costs and travel. Home Affairs may also ask how the money was built up. A one-day bank balance certificate is not enough on its own.
        </p>
        <p>
          Instead of savings, you can show that your parents or partner earned at least <strong>{formatAUD(result.parentIncomeAud)}</strong> ({formatINR(result.parentIncomeInr)}) in the 12 months before you apply, if you apply alone. From 2 October 2026, most Student visa applicants cannot include family members.
        </p>
      </div>

      <div className="mb-6 space-y-2 text-sm text-[#334155] leading-relaxed">
        <h4 className="text-sm font-bold text-[#0F172A] uppercase tracking-wide">How it&apos;s calculated</h4>
        <ul className="list-disc pl-5 space-y-1">
          <li>
            <strong>Course fees:</strong> the first 12 months of fees on your offer, minus anything you have already paid. {result.usedProRata ? `This course is under 12 months, so the calculator uses ${result.courseMonths}/12 of the yearly fee.` : 'A course of 12 months or longer uses the first-year fee.'}
          </li>
          <li>
            <strong>Living costs:</strong> {formatAUD(rates.livingCostsStudentAud)} for 12 months for you as the student. {result.usedProRata ? 'A shorter course uses the same month share.' : ''} Home Affairs says real living costs can be higher.
          </li>
          <li>
            <strong>Travel:</strong> {formatAUD(rates.travelAud)} if you apply from India or anywhere else outside Australia.
          </li>
        </ul>
        <p className="text-xs text-[#64748B]">
          {checkedAt ? `Rules checked ${checkedAt} against ` : 'Sources: '}
          <a href="https://immi.homeaffairs.gov.au/visas/getting-a-visa/visa-listing/student-500" target="_blank" rel="noopener noreferrer" className="text-[#0645ad] hover:underline">Home Affairs Student visa (subclass 500)</a>
          {' · '}
          <a href="https://www.rba.gov.au/statistics/frequency/exchange-rates.html" target="_blank" rel="noopener noreferrer" className="text-[#0645ad] hover:underline">Reserve Bank of Australia exchange rates</a>
        </p>
      </div>

      <div className="mb-6 p-4 border border-[#E2E8F0] rounded-lg bg-white">
        <h4 className="text-sm font-bold text-[#0F172A] uppercase tracking-wide mb-1">Next step</h4>
        <p className="text-sm text-[#334155]">
          Read the full money rules in our{' '}
          <Link href="/study-abroad/study-in/australia/australia-student-visa-proof-of-funds" className="text-[#0645ad] font-semibold hover:underline">
            Australia proof of funds guide
          </Link>
          , then check first-year fees in the{' '}
          <Link href="/study-abroad/study-in/australia/australia-cost-of-studying-for-indian-students" className="text-[#0645ad] font-semibold hover:underline">
            cost of studying guide
          </Link>
          . Sending money from India? Use the{' '}
          <Link href="/study-abroad/tools/rbi-lrs-tcs-calculator" className="text-[#0645ad] font-semibold hover:underline">
            TCS calculator
          </Link>
          .
        </p>
      </div>

      <h4 className="text-sm font-bold text-[#0F172A] uppercase tracking-wide mb-2">Australia financial capacity FAQs</h4>
      <div>
        <div className="py-3 border-b border-[#F1F5F9]">
          <h5 className="font-bold text-[#0F172A] text-sm">Is the living-cost amount the same in every city?</h5>
          <p className="text-sm text-[#64748B] mt-1 leading-relaxed">
            Yes for the visa. Home Affairs uses one national figure, {formatAUD(rates.livingCostsStudentAud)} for 12 months. Real rent still differs by city.
          </p>
        </div>
        <div className="py-3 border-b border-[#F1F5F9]">
          <h5 className="font-bold text-[#0F172A] text-sm">Does a fee deposit reduce the money I need to show?</h5>
          <p className="text-sm text-[#64748B] mt-1 leading-relaxed">
            Yes. Home Affairs lets you deduct fees you have already paid. Keep the receipt or the amount shown on your Confirmation of Enrolment, the official record from the university that you are enrolled.
          </p>
        </div>
        <div className="py-3 border-b border-[#F1F5F9]">
          <h5 className="font-bold text-[#0F172A] text-sm">Is the visa charge part of the money I must show?</h5>
          <p className="text-sm text-[#64748B] mt-1 leading-relaxed">
            No. The subclass 500 charge, from {formatAUD(rates.visaFeeAud)}, is paid with the application. The money-to-show total covers fees, living costs and travel.
          </p>
        </div>
        <div className="py-3">
          <h5 className="font-bold text-[#0F172A] text-sm">Can I count on a part-time job?</h5>
          <p className="text-sm text-[#64748B] mt-1 leading-relaxed">
            No. The visa allows 48 hours a fortnight in term, but Home Affairs says you should not rely on work to support yourself.
          </p>
        </div>
      </div>

      <p className="text-xs text-[#94A3B8] mt-5 italic">
        Estimates only. This is not immigration advice. Always check the Home Affairs Student visa page before you apply.
      </p>
    </div>
  );
}
