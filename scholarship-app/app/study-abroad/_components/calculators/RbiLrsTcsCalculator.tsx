"use client";

import React, { useState } from "react";
import { Calculator, Info, ShieldCheck, ArrowRight } from "lucide-react";
import Link from "next/link";
import { calculateTcs, TCS_THRESHOLD_INR, type TcsPurpose } from "@/lib/study-abroad/tcs";

export default function RbiLrsTcsCalculator() {
  const [transferAmountInr, setTransferAmountInr] = useState<number>(1500000); // Default ₹15 Lakhs
  const [fundingSource, setFundingSource] = useState<TcsPurpose>("self_education");
  const [alreadySentInr, setAlreadySentInr] = useState<number>(0);

  const { rate: tcsRate, taxableInr: taxableAmount, exemptInr, tcsInr: tcsAmount, totalInr } = calculateTcs({
    amountInr: transferAmountInr,
    alreadySentInr,
    purpose: fundingSource,
  });

  return (
    <div className="bg-white rounded-2xl p-6 border border-[#E2E8F0] space-y-6 shadow-xs">
      <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-2 border-b border-slate-100 pb-4">
        <div>
          <span className="text-xs font-bold text-[#006c49] bg-[#E6F4EA] px-2.5 py-0.5 rounded-full uppercase">
            Income-tax Act 2025, Section 394
          </span>
          <h3 className="text-xl font-bold text-[#0F172A] font-heading mt-1 flex items-center gap-2">
            <Calculator className="w-5 h-5 text-[#006c49]" />
            <span>RBI LRS Outward Remittance & TCS Calculator</span>
          </h3>
        </div>
        <span className="text-xs text-[#64748B] flex items-center gap-1">
          <ShieldCheck className="w-4 h-4 text-emerald-600" /> Rates from 1 April 2026
        </span>
      </div>

      <div className="grid grid-cols-1 lg:grid-cols-12 gap-8">
        {/* INPUT CONTROLS */}
        <div className="lg:col-span-7 space-y-5">
          {/* Transfer Amount Slider */}
          <div className="space-y-2">
            <div className="flex justify-between items-center text-sm font-semibold text-[#0F172A]">
              <label>Remittance Amount (INR):</label>
              <span className="text-base font-extrabold text-[#006c49] font-heading">
                ₹{(transferAmountInr / 100000).toFixed(2)} Lakhs (₹{transferAmountInr.toLocaleString("en-IN")})
              </span>
            </div>
            <input
              type="range"
              min={100000}
              max={5000000}
              step={50000}
              value={transferAmountInr}
              onChange={(e) => setTransferAmountInr(Number(e.target.value))}
              className="w-full h-2 bg-slate-200 rounded-lg appearance-none cursor-pointer accent-[#006c49]"
            />
            <div className="flex justify-between text-[11px] text-slate-400">
              <span>₹1 Lakh</span>
              <span>₹25 Lakhs</span>
              <span>₹50 Lakhs</span>
            </div>
          </div>

          {/* Funding Source Selector */}
          <div className="space-y-2">
            <label className="text-xs font-bold text-[#0F172A] uppercase tracking-wider block">
              Source of Funds & Purpose
            </label>
            <div className="grid grid-cols-1 sm:grid-cols-3 gap-2">
              <button
                type="button"
                onClick={() => setFundingSource("education_loan")}
                className={`p-3 rounded-xl text-left border text-xs font-bold transition-all ${
                  fundingSource === "education_loan"
                    ? "border-[#006c49] bg-[#E6F4EA] text-[#006c49] shadow-xs"
                    : "border-slate-200 bg-white text-slate-700 hover:bg-slate-50"
                }`}
              >
                <span className="block text-sm font-extrabold">No TCS</span>
                <span>Education loan from a qualifying lender</span>
              </button>

              <button
                type="button"
                onClick={() => setFundingSource("self_education")}
                className={`p-3 rounded-xl text-left border text-xs font-bold transition-all ${
                  fundingSource === "self_education"
                    ? "border-[#006c49] bg-[#E6F4EA] text-[#006c49] shadow-xs"
                    : "border-slate-200 bg-white text-slate-700 hover:bg-slate-50"
                }`}
              >
                <span className="block text-sm font-extrabold">2% TCS</span>
                <span>Own or parents&apos; savings, for education</span>
              </button>

              <button
                type="button"
                onClick={() => setFundingSource("other")}
                className={`p-3 rounded-xl text-left border text-xs font-bold transition-all ${
                  fundingSource === "other"
                    ? "border-[#006c49] bg-[#E6F4EA] text-[#006c49] shadow-xs"
                    : "border-slate-200 bg-white text-slate-700 hover:bg-slate-50"
                }`}
              >
                <span className="block text-sm font-extrabold">20% TCS</span>
                <span>Other purposes (not education or medical)</span>
              </button>
            </div>
          </div>

          {/* Money already sent: the ₹10 lakh limit is for the whole financial year */}
          <div className="p-3 bg-slate-50 rounded-xl border border-slate-200 space-y-2">
            <label htmlFor="tcs-already-sent" className="text-xs font-bold text-[#0F172A] block">
              Already sent abroad this financial year (April to March), in ₹
            </label>
            <input
              id="tcs-already-sent"
              type="number"
              inputMode="numeric"
              min={0}
              step={50000}
              value={alreadySentInr || ""}
              placeholder="0"
              onChange={(e) => setAlreadySentInr(Number(e.target.value))}
              className="w-full rounded-lg border border-slate-200 bg-white p-2 text-sm"
            />
            <p className="text-xs text-slate-500">
              The ₹{(TCS_THRESHOLD_INR / 100000).toFixed(0)} lakh limit is for the sender&apos;s total in the year, not for each transfer.
              If part of that money came from an education loan, ask your bank how it counts.
            </p>
          </div>
        </div>

        {/* OUTPUT BREAKDOWN CARD */}
        <div className="lg:col-span-5 bg-[#0F172A] text-white p-6 rounded-2xl space-y-4 flex flex-col justify-between">
          <div className="space-y-4">
            <div className="flex justify-between items-center border-b border-white/10 pb-3">
              <span className="text-xs text-[#94A3B8]">Tax Collected at Source (TCS)</span>
              <span className="text-xs font-bold bg-[#10B981]/20 text-[#10B981] px-2.5 py-0.5 rounded-full uppercase">
                {(tcsRate * 100).toFixed(0)}% TCS rate
              </span>
            </div>

            <div className="space-y-2">
              <div className="flex justify-between text-xs text-[#CBD5E1]">
                <span>Base Remittance:</span>
                <span className="font-medium">₹{transferAmountInr.toLocaleString("en-IN")}</span>
              </div>

              <div className="flex justify-between text-xs text-[#CBD5E1]">
                <span>No TCS on:</span>
                <span className="font-medium">₹{exemptInr.toLocaleString("en-IN")}</span>
              </div>

              <div className="flex justify-between text-xs text-[#CBD5E1]">
                <span>Taxable Portion:</span>
                <span className="font-medium">₹{taxableAmount.toLocaleString("en-IN")}</span>
              </div>

              <div className="flex justify-between text-sm font-extrabold text-[#10B981] pt-2 border-t border-white/10">
                <span>TCS Payable at Counter:</span>
                <span className="text-base text-[#10B981]">₹{tcsAmount.toLocaleString("en-IN")}</span>
              </div>
            </div>

            <div className="p-3 bg-white/5 rounded-xl border border-white/10 text-xs space-y-1">
              <div className="flex items-center gap-1.5 text-amber-400 font-bold">
                <Info className="w-4 h-4 shrink-0" />
                <span>Is TCS a Permanent Tax Loss?</span>
              </div>
              <p className="text-[11px] text-[#94A3B8] leading-relaxed">
                No. TCS is tax collected in advance. The person it is collected from can set it off against their income tax, or claim any excess as a refund, when they file their return. Check that it appears in their tax statement.
              </p>
            </div>
          </div>

          <div className="pt-2 space-y-3">
            <p className="text-[11px] text-[#94A3B8]">
              Estimate only. Bank charges and exchange rate margins are not included. Tour packages follow a different rule.{" "}
              <a href="https://www.indiabudget.gov.in/doc/memo.pdf" target="_blank" rel="noopener noreferrer" className="underline">
                Source: Finance Bill 2026 memorandum
              </a>
            </p>
            <div className="flex justify-between items-center text-xs text-[#CBD5E1]">
              <span>Amount plus TCS:</span>
              <span className="font-bold text-white text-sm">₹{totalInr.toLocaleString("en-IN")}</span>
            </div>

            <Link
              href="/study-abroad/loans/prodigy-vs-mpower-vs-sbi-loan-usa"
              className="w-full inline-flex items-center justify-center gap-2 text-xs font-bold text-white bg-[#006c49] hover:bg-[#005237] py-2.5 px-4 rounded-xl transition-colors shadow-sm"
            >
              <span>Compare education loan options</span>
              <ArrowRight className="w-3.5 h-3.5" />
            </Link>
          </div>
        </div>
      </div>
    </div>
  );
}
