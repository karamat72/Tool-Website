import React, { useMemo, useState } from 'react';
import {
  Calculator,
  CalendarDays,
  Clock4,
  Flame,
  Globe2,
  HeartPulse,
  Landmark,
  Percent,
  Receipt,
  Tag,
  TrendingUp,
  Wallet,
} from 'lucide-react';
import { ToolItem } from '../../data/tools';
import { ToolSettings } from '../../components/tools/ToolSettings';

const WORLD_ZONES = [
  { city: 'San Francisco (PST)', tz: 'America/Los_Angeles' },
  { city: 'New York (EST)', tz: 'America/New_York' },
  { city: 'London (GMT)', tz: 'Europe/London' },
  { city: 'Berlin (CET)', tz: 'Europe/Berlin' },
  { city: 'Dubai (GST)', tz: 'Asia/Dubai' },
  { city: 'Mumbai (IST)', tz: 'Asia/Kolkata' },
  { city: 'Singapore (SGT)', tz: 'Asia/Singapore' },
  { city: 'Tokyo (JST)', tz: 'Asia/Tokyo' },
];

const FX_RATES: Record<string, { label: string; rateFromUsd: number; symbol: string }> = {
  USD: { label: 'US Dollar', rateFromUsd: 1, symbol: '$' },
  EUR: { label: 'Euro', rateFromUsd: 0.92, symbol: '€' },
  GBP: { label: 'British Pound', rateFromUsd: 0.79, symbol: '£' },
  INR: { label: 'Indian Rupee', rateFromUsd: 83.4, symbol: '₹' },
  JPY: { label: 'Japanese Yen', rateFromUsd: 154.2, symbol: '¥' },
  CAD: { label: 'Canadian Dollar', rateFromUsd: 1.37, symbol: 'C$' },
  AUD: { label: 'Australian Dollar', rateFromUsd: 1.52, symbol: 'A$' },
  SGD: { label: 'Singapore Dollar', rateFromUsd: 1.35, symbol: 'S$' },
};

export const CalculatorsSuite: React.FC<{ tool: ToolItem }> = ({ tool }) => {
  // EMI Loan
  const [principal, setPrincipal] = useState(250000);
  const [rateAnnual, setRateAnnual] = useState(6.5);
  const [tenureYears, setTenureYears] = useState(15);

  // Percentage 4-in-1
  const [pctA, setPctA] = useState(20);
  const [pctB, setPctB] = useState(450);
  const [pctX, setPctX] = useState(80);
  const [pctY, setPctY] = useState(320);

  // GST / VAT
  const [taxAmount, setTaxAmount] = useState(1000);
  const [taxRate, setTaxRate] = useState(18);
  const [taxMode, setTaxMode] = useState<'exclusive' | 'inclusive'>('exclusive');

  // Discount
  const [origPrice, setOrigPrice] = useState(149);
  const [disc1, setDisc1] = useState(25);
  const [disc2, setDisc2] = useState(10);
  const [salesTax, setSalesTax] = useState(8);

  // Profit Margin
  const [costPrice, setCostPrice] = useState(42);
  const [sellPrice, setSellPrice] = useState(75);

  // Salary to Hourly
  const [annualSalary, setAnnualSalary] = useState(96000);
  const [hoursPerWeek, setHoursPerWeek] = useState(40);
  const [weeksPerYear, setWeeksPerYear] = useState(52);

  // Currency Converter
  const [fxAmount, setFxAmount] = useState(1000);
  const [fxFrom, setFxFrom] = useState('USD');
  const [fxTo, setFxTo] = useState('EUR');

  // Time Zone Converter
  const [meetingHourUtc, setMeetingHourUtc] = useState(15);

  // BMI
  const [weightKg, setWeightKg] = useState(72);
  const [heightCm, setHeightCm] = useState(176);

  // Calorie / TDEE
  const [calAge, setCalAge] = useState(29);
  const [calGender, setCalGender] = useState<'male' | 'female'>('male');
  const [activityFactor, setActivityFactor] = useState(1.55);

  // Age & Date Difference
  const [dobStr, setDobStr] = useState('1996-06-15');
  const [startDateStr, setStartDateStr] = useState('2026-01-15');
  const [endDateStr, setEndDateStr] = useState('2026-12-10');

  // 1. EMI Calculator
  const emiData = useMemo(() => {
    const r = rateAnnual / 12 / 100;
    const n = tenureYears * 12;
    const emi = r === 0 ? principal / n : (principal * r * Math.pow(1 + r, n)) / (Math.pow(1 + r, n) - 1);
    const totalPay = emi * n;
    const totalInt = totalPay - principal;
    const schedule: { year: number; principalPaid: number; interestPaid: number; balance: number }[] = [];
    let bal = principal;
    for (let y = 1; y <= Math.min(10, tenureYears); y++) {
      let yInt = 0;
      let yPrin = 0;
      for (let m = 0; m < 12; m++) {
        const i = bal * r;
        const p = emi - i;
        yInt += i;
        yPrin += p;
        bal = Math.max(0, bal - p);
      }
      schedule.push({ year: y, principalPaid: yPrin, interestPaid: yInt, balance: bal });
    }
    return { emi, totalPay, totalInt, schedule };
  }, [principal, rateAnnual, tenureYears]);

  if (tool.uiFamily === 'emi-calculator') {
    const intPct = Math.round((emiData.totalInt / Math.max(1, emiData.totalPay)) * 100);
    return (
      <div className="space-y-6">
        <div className="grid grid-cols-1 lg:grid-cols-3 gap-6">
          <ToolSettings title="Loan Parameters">
            <div>
              <div className="flex justify-between text-xs mb-1">
                <span>Loan Principal</span>
                <span className="font-bold tabular-nums">${principal.toLocaleString()}</span>
              </div>
              <input
                type="range"
                min={5000}
                max={1000000}
                step={5000}
                value={principal}
                onChange={(e) => setPrincipal(Number(e.target.value))}
                className="w-full accent-[#4F46E5]"
              />
            </div>
            <div>
              <div className="flex justify-between text-xs mb-1">
                <span>Interest Rate (APR)</span>
                <span className="font-bold tabular-nums">{rateAnnual}%</span>
              </div>
              <input
                type="range"
                min={1}
                max={20}
                step={0.25}
                value={rateAnnual}
                onChange={(e) => setRateAnnual(Number(e.target.value))}
                className="w-full accent-[#4F46E5]"
              />
            </div>
            <div>
              <div className="flex justify-between text-xs mb-1">
                <span>Loan Tenure</span>
                <span className="font-bold tabular-nums">{tenureYears} years</span>
              </div>
              <input
                type="range"
                min={1}
                max={30}
                value={tenureYears}
                onChange={(e) => setTenureYears(Number(e.target.value))}
                className="w-full accent-[#4F46E5]"
              />
            </div>
          </ToolSettings>

          <div className="lg:col-span-2 bg-white dark:bg-slate-900 border border-slate-200 dark:border-slate-800 rounded-2xl p-6 space-y-5">
            <div className="flex flex-wrap items-center justify-between gap-4">
              <div>
                <div className="text-xs font-semibold uppercase text-indigo-600 flex items-center gap-1.5">
                  <Landmark className="w-4 h-4" /> Monthly Installment (EMI)
                </div>
                <div className="text-3xl font-extrabold text-slate-900 dark:text-white tabular-nums mt-1">
                  ${emiData.emi.toLocaleString(undefined, { maximumFractionDigits: 2 })} / mo
                </div>
              </div>
              <div className="flex gap-4 text-xs">
                <div className="p-3 rounded-xl bg-slate-50 dark:bg-slate-800/60">
                  <div className="text-slate-400">Total Interest</div>
                  <div className="font-bold text-rose-600 tabular-nums mt-0.5">
                    ${Math.round(emiData.totalInt).toLocaleString()}
                  </div>
                </div>
                <div className="p-3 rounded-xl bg-slate-50 dark:bg-slate-800/60">
                  <div className="text-slate-400">Total Payment</div>
                  <div className="font-bold text-slate-900 dark:text-white tabular-nums mt-0.5">
                    ${Math.round(emiData.totalPay).toLocaleString()}
                  </div>
                </div>
              </div>
            </div>

            {/* Principal vs Interest Ratio Bar */}
            <div className="space-y-1.5">
              <div className="flex justify-between text-xs text-slate-500">
                <span>Principal ({100 - intPct}%)</span>
                <span>Interest ({intPct}%)</span>
              </div>
              <div className="h-3 rounded-full bg-rose-400 overflow-hidden">
                <div className="h-full bg-[#4F46E5]" style={{ width: `${100 - intPct}%` }} />
              </div>
            </div>

            <div className="overflow-x-auto">
              <table className="w-full text-xs text-left">
                <thead className="text-slate-400 border-b border-slate-100 dark:border-slate-800">
                  <tr>
                    <th className="py-2">Year</th>
                    <th className="py-2">Principal Paid</th>
                    <th className="py-2">Interest Paid</th>
                    <th className="py-2">Remaining Balance</th>
                  </tr>
                </thead>
                <tbody className="divide-y divide-slate-100 dark:divide-slate-800 tabular-nums">
                  {emiData.schedule.map((row) => (
                    <tr key={row.year}>
                      <td className="py-2 font-semibold">Year {row.year}</td>
                      <td className="py-2 text-indigo-600">${Math.round(row.principalPaid).toLocaleString()}</td>
                      <td className="py-2 text-rose-600">${Math.round(row.interestPaid).toLocaleString()}</td>
                      <td className="py-2 font-semibold">${Math.round(row.balance).toLocaleString()}</td>
                    </tr>
                  ))}
                </tbody>
              </table>
            </div>
          </div>
        </div>
      </div>
    );
  }

  // 2. Percentage 4-in-1 Solver
  if (tool.uiFamily === 'percentage-calculator') {
    const res1 = ((pctA / 100) * pctB).toFixed(2);
    const res2 = pctY !== 0 ? ((pctX / pctY) * 100).toFixed(2) : '0';
    const pctChange = pctX !== 0 ? (((pctY - pctX) / pctX) * 100).toFixed(2) : '0';
    return (
      <div className="grid grid-cols-1 md:grid-cols-2 gap-5">
        <div className="bg-white dark:bg-slate-900 border border-slate-200 dark:border-slate-800 rounded-2xl p-6 space-y-4">
          <div className="flex items-center gap-2 text-sm font-semibold">
            <Percent className="w-4 h-4 text-indigo-600" /> What is X% of Y?
          </div>
          <div className="flex items-center gap-2 text-xs">
            <span>What is</span>
            <input
              type="number"
              value={pctA}
              onChange={(e) => setPctA(Number(e.target.value))}
              className="w-20 px-2.5 py-2 rounded-xl border border-slate-200 dark:border-slate-700 bg-slate-50 dark:bg-slate-950 font-bold tabular-nums"
            />
            <span>% of</span>
            <input
              type="number"
              value={pctB}
              onChange={(e) => setPctB(Number(e.target.value))}
              className="w-24 px-2.5 py-2 rounded-xl border border-slate-200 dark:border-slate-700 bg-slate-50 dark:bg-slate-950 font-bold tabular-nums"
            />
          </div>
          <div className="p-4 rounded-xl bg-indigo-50 dark:bg-indigo-950/40 text-2xl font-extrabold text-[#4F46E5] tabular-nums">
            {res1}
          </div>
        </div>

        <div className="bg-white dark:bg-slate-900 border border-slate-200 dark:border-slate-800 rounded-2xl p-6 space-y-4">
          <div className="flex items-center gap-2 text-sm font-semibold">
            <TrendingUp className="w-4 h-4 text-emerald-600" /> Ratio & % Change (From X to Y)
          </div>
          <div className="flex items-center gap-2 text-xs">
            <span>X:</span>
            <input
              type="number"
              value={pctX}
              onChange={(e) => setPctX(Number(e.target.value))}
              className="w-24 px-2.5 py-2 rounded-xl border border-slate-200 dark:border-slate-700 bg-slate-50 dark:bg-slate-950 font-bold tabular-nums"
            />
            <span>Y:</span>
            <input
              type="number"
              value={pctY}
              onChange={(e) => setPctY(Number(e.target.value))}
              className="w-24 px-2.5 py-2 rounded-xl border border-slate-200 dark:border-slate-700 bg-slate-50 dark:bg-slate-950 font-bold tabular-nums"
            />
          </div>
          <div className="grid grid-cols-2 gap-3 text-xs">
            <div className="p-3 rounded-xl bg-slate-50 dark:bg-slate-800/60">
              <div className="text-slate-400">X as % of Y</div>
              <div className="text-lg font-bold tabular-nums mt-0.5">{res2}%</div>
            </div>
            <div className="p-3 rounded-xl bg-slate-50 dark:bg-slate-800/60">
              <div className="text-slate-400">% Change (X → Y)</div>
              <div className="text-lg font-bold text-emerald-600 tabular-nums mt-0.5">
                {Number(pctChange) > 0 ? '+' : ''}{pctChange}%
              </div>
            </div>
          </div>
        </div>
      </div>
    );
  }

  // 3. GST / VAT Calculator
  if (tool.uiFamily === 'gst-vat-calculator') {
    const net = taxMode === 'exclusive' ? taxAmount : taxAmount / (1 + taxRate / 100);
    const taxVal = net * (taxRate / 100);
    const gross = net + taxVal;
    return (
      <div className="grid grid-cols-1 lg:grid-cols-3 gap-6">
        <ToolSettings title="Tax Parameters">
          <div className="flex rounded-xl bg-slate-100 dark:bg-slate-800 p-1">
            {(['exclusive', 'inclusive'] as const).map((m) => (
              <button
                key={m}
                type="button"
                onClick={() => setTaxMode(m)}
                className={`flex-1 py-1.5 rounded-lg text-xs font-semibold capitalize cursor-pointer ${
                  taxMode === m ? 'bg-white dark:bg-slate-900 shadow-xs' : 'text-slate-500'
                }`}
              >
                Tax {m}
              </button>
            ))}
          </div>
          <div>
            <label className="text-xs font-medium">Base / Total Amount ($)</label>
            <input
              type="number"
              value={taxAmount}
              onChange={(e) => setTaxAmount(Number(e.target.value))}
              className="mt-1 w-full px-3 py-2 rounded-xl border border-slate-200 dark:border-slate-700 bg-white dark:bg-slate-950 text-sm tabular-nums"
            />
          </div>
          <div>
            <label className="text-xs font-medium">GST / VAT Rate (%)</label>
            <div className="grid grid-cols-4 gap-2 mt-1.5 mb-2">
              {[5, 12, 18, 20].map((r) => (
                <button
                  key={r}
                  type="button"
                  onClick={() => setTaxRate(r)}
                  className={`py-1.5 rounded-lg text-xs font-semibold border cursor-pointer ${
                    taxRate === r ? 'bg-[#4F46E5] text-white border-[#4F46E5]' : 'border-slate-200 dark:border-slate-700'
                  }`}
                >
                  {r}%
                </button>
              ))}
            </div>
            <input
              type="number"
              value={taxRate}
              onChange={(e) => setTaxRate(Number(e.target.value))}
              className="w-full px-3 py-2 rounded-xl border border-slate-200 dark:border-slate-700 bg-white dark:bg-slate-950 text-sm tabular-nums"
            />
          </div>
        </ToolSettings>

        <div className="lg:col-span-2 bg-white dark:bg-slate-900 border border-slate-200 dark:border-slate-800 rounded-2xl p-6 space-y-4">
          <div className="flex items-center gap-2 text-sm font-semibold">
            <Receipt className="w-4 h-4 text-indigo-600" /> Tax Breakdown
          </div>
          <div className="grid grid-cols-1 sm:grid-cols-3 gap-4 tabular-nums">
            <div className="p-4 rounded-xl bg-slate-50 dark:bg-slate-800/60">
              <div className="text-xs text-slate-400">Net Pre-Tax</div>
              <div className="text-2xl font-bold mt-1">${net.toFixed(2)}</div>
            </div>
            <div className="p-4 rounded-xl bg-amber-50 dark:bg-amber-950/40">
              <div className="text-xs text-amber-700 dark:text-amber-300">Tax ({taxRate}%)</div>
              <div className="text-2xl font-bold text-amber-700 dark:text-amber-300 mt-1">${taxVal.toFixed(2)}</div>
            </div>
            <div className="p-4 rounded-xl bg-indigo-50 dark:bg-indigo-950/40">
              <div className="text-xs text-indigo-600">Gross Total</div>
              <div className="text-2xl font-bold text-[#4F46E5] mt-1">${gross.toFixed(2)}</div>
            </div>
          </div>
        </div>
      </div>
    );
  }

  // 4. Discount Calculator
  if (tool.uiFamily === 'discount-calculator') {
    const afterFirst = origPrice * (1 - disc1 / 100);
    const afterSecond = afterFirst * (1 - disc2 / 100);
    const finalTotal = afterSecond * (1 + salesTax / 100);
    const totalSaved = origPrice - afterSecond;
    return (
      <div className="grid grid-cols-1 lg:grid-cols-3 gap-6">
        <ToolSettings title="Sale & Stackable Promos">
          <div>
            <label className="text-xs font-medium">Original Retail Price ($)</label>
            <input
              type="number"
              value={origPrice}
              onChange={(e) => setOrigPrice(Number(e.target.value))}
              className="mt-1 w-full px-3 py-2 rounded-xl border border-slate-200 dark:border-slate-700 bg-white dark:bg-slate-950 text-sm tabular-nums"
            />
          </div>
          <div>
            <label className="text-xs font-medium">Primary Discount (%)</label>
            <input
              type="number"
              value={disc1}
              onChange={(e) => setDisc1(Number(e.target.value))}
              className="mt-1 w-full px-3 py-2 rounded-xl border border-slate-200 dark:border-slate-700 bg-white dark:bg-slate-950 text-sm tabular-nums"
            />
          </div>
          <div>
            <label className="text-xs font-medium">Extra Promo Code (%)</label>
            <input
              type="number"
              value={disc2}
              onChange={(e) => setDisc2(Number(e.target.value))}
              className="mt-1 w-full px-3 py-2 rounded-xl border border-slate-200 dark:border-slate-700 bg-white dark:bg-slate-950 text-sm tabular-nums"
            />
          </div>
          <div>
            <label className="text-xs font-medium">Sales Tax (%)</label>
            <input
              type="number"
              value={salesTax}
              onChange={(e) => setSalesTax(Number(e.target.value))}
              className="mt-1 w-full px-3 py-2 rounded-xl border border-slate-200 dark:border-slate-700 bg-white dark:bg-slate-950 text-sm tabular-nums"
            />
          </div>
        </ToolSettings>

        <div className="lg:col-span-2 bg-white dark:bg-slate-900 border border-slate-200 dark:border-slate-800 rounded-2xl p-6 space-y-4">
          <div className="flex items-center gap-2 text-sm font-semibold">
            <Tag className="w-4 h-4 text-emerald-600" /> Final Price Summary
          </div>
          <div className="grid grid-cols-1 sm:grid-cols-3 gap-4 tabular-nums">
            <div className="p-4 rounded-xl bg-emerald-50 dark:bg-emerald-950/40">
              <div className="text-xs text-emerald-700 dark:text-emerald-300">You Save</div>
              <div className="text-2xl font-bold text-emerald-700 dark:text-emerald-300 mt-1">
                ${totalSaved.toFixed(2)}
              </div>
            </div>
            <div className="p-4 rounded-xl bg-slate-50 dark:bg-slate-800/60">
              <div className="text-xs text-slate-400">Sale Price (Pre-Tax)</div>
              <div className="text-2xl font-bold mt-1">${afterSecond.toFixed(2)}</div>
            </div>
            <div className="p-4 rounded-xl bg-indigo-50 dark:bg-indigo-950/40">
              <div className="text-xs text-indigo-600">Checkout Total</div>
              <div className="text-2xl font-bold text-[#4F46E5] mt-1">${finalTotal.toFixed(2)}</div>
            </div>
          </div>
        </div>
      </div>
    );
  }

  // 5. Profit Margin Calculator
  if (tool.uiFamily === 'profit-margin') {
    const profit = sellPrice - costPrice;
    const margin = sellPrice > 0 ? (profit / sellPrice) * 100 : 0;
    const markup = costPrice > 0 ? (profit / costPrice) * 100 : 0;
    return (
      <div className="grid grid-cols-1 lg:grid-cols-3 gap-6">
        <ToolSettings title="Unit Economics">
          <div>
            <label className="text-xs font-medium">Unit Cost ($)</label>
            <input
              type="number"
              value={costPrice}
              onChange={(e) => setCostPrice(Number(e.target.value))}
              className="mt-1 w-full px-3 py-2 rounded-xl border border-slate-200 dark:border-slate-700 bg-white dark:bg-slate-950 text-sm tabular-nums"
            />
          </div>
          <div>
            <label className="text-xs font-medium">Selling Price ($)</label>
            <input
              type="number"
              value={sellPrice}
              onChange={(e) => setSellPrice(Number(e.target.value))}
              className="mt-1 w-full px-3 py-2 rounded-xl border border-slate-200 dark:border-slate-700 bg-white dark:bg-slate-950 text-sm tabular-nums"
            />
          </div>
        </ToolSettings>

        <div className="lg:col-span-2 bg-white dark:bg-slate-900 border border-slate-200 dark:border-slate-800 rounded-2xl p-6 grid grid-cols-1 sm:grid-cols-3 gap-4 tabular-nums">
          <div className="p-4 rounded-xl bg-emerald-50 dark:bg-emerald-950/40">
            <div className="text-xs text-emerald-700">Gross Profit</div>
            <div className="text-2xl font-bold text-emerald-700 mt-1">${profit.toFixed(2)}</div>
          </div>
          <div className="p-4 rounded-xl bg-indigo-50 dark:bg-indigo-950/40">
            <div className="text-xs text-indigo-600">Profit Margin</div>
            <div className="text-2xl font-bold text-[#4F46E5] mt-1">{margin.toFixed(1)}%</div>
          </div>
          <div className="p-4 rounded-xl bg-slate-50 dark:bg-slate-800/60">
            <div className="text-xs text-slate-400">Markup Ratio</div>
            <div className="text-2xl font-bold mt-1">{markup.toFixed(1)}%</div>
          </div>
        </div>
      </div>
    );
  }

  // 6. Salary to Hourly
  if (tool.uiFamily === 'salary-hourly') {
    const totalHours = Math.max(1, hoursPerWeek * weeksPerYear);
    const hourly = annualSalary / totalHours;
    const daily = hourly * (hoursPerWeek / 5);
    const weekly = annualSalary / weeksPerYear;
    const monthly = annualSalary / 12;
    return (
      <div className="grid grid-cols-1 lg:grid-cols-3 gap-6">
        <ToolSettings title="Compensation Setup">
          <div>
            <label className="text-xs font-medium">Annual Salary ($)</label>
            <input
              type="number"
              value={annualSalary}
              onChange={(e) => setAnnualSalary(Number(e.target.value))}
              className="mt-1 w-full px-3 py-2 rounded-xl border border-slate-200 dark:border-slate-700 bg-white dark:bg-slate-950 text-sm tabular-nums"
            />
          </div>
          <div>
            <label className="text-xs font-medium">Hours / Week</label>
            <input
              type="number"
              value={hoursPerWeek}
              onChange={(e) => setHoursPerWeek(Number(e.target.value))}
              className="mt-1 w-full px-3 py-2 rounded-xl border border-slate-200 dark:border-slate-700 bg-white dark:bg-slate-950 text-sm tabular-nums"
            />
          </div>
          <div>
            <label className="text-xs font-medium">Working Weeks / Year</label>
            <input
              type="number"
              value={weeksPerYear}
              onChange={(e) => setWeeksPerYear(Number(e.target.value))}
              className="mt-1 w-full px-3 py-2 rounded-xl border border-slate-200 dark:border-slate-700 bg-white dark:bg-slate-950 text-sm tabular-nums"
            />
          </div>
        </ToolSettings>

        <div className="lg:col-span-2 bg-white dark:bg-slate-900 border border-slate-200 dark:border-slate-800 rounded-2xl p-6 space-y-4">
          <div className="flex items-center gap-2 text-sm font-semibold">
            <Wallet className="w-4 h-4 text-indigo-600" /> Compensation Breakdown
          </div>
          <div className="grid grid-cols-2 sm:grid-cols-4 gap-4 tabular-nums">
            {[
              { label: 'Hourly', val: `$${hourly.toFixed(2)}` },
              { label: 'Daily', val: `$${daily.toFixed(2)}` },
              { label: 'Weekly', val: `$${Math.round(weekly).toLocaleString()}` },
              { label: 'Monthly', val: `$${Math.round(monthly).toLocaleString()}` },
            ].map((item) => (
              <div key={item.label} className="p-4 rounded-xl bg-slate-50 dark:bg-slate-800/60">
                <div className="text-xs text-slate-400">{item.label}</div>
                <div className="text-xl font-bold mt-1">{item.val}</div>
              </div>
            ))}
          </div>
        </div>
      </div>
    );
  }

  // 7. Currency Converter
  if (tool.uiFamily === 'currency-converter') {
    const usdAmount = fxAmount / FX_RATES[fxFrom].rateFromUsd;
    const converted = usdAmount * FX_RATES[fxTo].rateFromUsd;
    return (
      <div className="space-y-5">
        <div className="bg-white dark:bg-slate-900 border border-slate-200 dark:border-slate-800 rounded-2xl p-6 grid grid-cols-1 md:grid-cols-3 gap-4 items-end">
          <div>
            <label className="text-xs font-medium">Amount</label>
            <input
              type="number"
              value={fxAmount}
              onChange={(e) => setFxAmount(Number(e.target.value))}
              className="mt-1 w-full px-3.5 py-2.5 rounded-xl border border-slate-200 dark:border-slate-700 bg-slate-50 dark:bg-slate-950 text-base font-bold tabular-nums"
            />
          </div>
          <div>
            <label className="text-xs font-medium">From Currency</label>
            <select
              value={fxFrom}
              onChange={(e) => setFxFrom(e.target.value)}
              className="mt-1 w-full px-3.5 py-2.5 rounded-xl border border-slate-200 dark:border-slate-700 bg-slate-50 dark:bg-slate-950 text-sm"
            >
              {Object.entries(FX_RATES).map(([code, meta]) => (
                <option key={code} value={code}>
                  {code} — {meta.label}
                </option>
              ))}
            </select>
          </div>
          <div>
            <label className="text-xs font-medium">To Currency</label>
            <select
              value={fxTo}
              onChange={(e) => setFxTo(e.target.value)}
              className="mt-1 w-full px-3.5 py-2.5 rounded-xl border border-slate-200 dark:border-slate-700 bg-slate-50 dark:bg-slate-950 text-sm"
            >
              {Object.entries(FX_RATES).map(([code, meta]) => (
                <option key={code} value={code}>
                  {code} — {meta.label}
                </option>
              ))}
            </select>
          </div>
        </div>

        <div className="bg-white dark:bg-slate-900 border border-slate-200 dark:border-slate-800 rounded-2xl p-6 space-y-4">
          <div className="flex items-center gap-2 text-xs font-semibold uppercase text-indigo-600">
            <Globe2 className="w-4 h-4" /> Converted Value
          </div>
          <div className="text-3xl font-extrabold text-slate-900 dark:text-white tabular-nums">
            {FX_RATES[fxTo].symbol}{converted.toLocaleString(undefined, { maximumFractionDigits: 2 })} {fxTo}
          </div>
          <div className="grid grid-cols-2 sm:grid-cols-4 gap-3 pt-2">
            {Object.entries(FX_RATES).map(([code, meta]) => (
              <div key={code} className="p-3 rounded-xl bg-slate-50 dark:bg-slate-800/60 tabular-nums">
                <div className="text-xs text-slate-400">{code}</div>
                <div className="text-sm font-bold mt-0.5">
                  {meta.symbol}{(usdAmount * meta.rateFromUsd).toLocaleString(undefined, { maximumFractionDigits: 2 })}
                </div>
              </div>
            ))}
          </div>
        </div>
      </div>
    );
  }

  // 8. Time Zone Converter
  if (tool.uiFamily === 'time-zone-converter') {
    const baseDate = new Date();
    baseDate.setUTCHours(meetingHourUtc, 0, 0, 0);
    return (
      <div className="space-y-5">
        <div className="bg-white dark:bg-slate-900 border border-slate-200 dark:border-slate-800 rounded-2xl p-5 space-y-3">
          <div className="flex items-center justify-between text-xs font-semibold">
            <span className="flex items-center gap-2">
              <Clock4 className="w-4 h-4 text-indigo-600" />
              Scrub Global Reference Hour (UTC)
            </span>
            <span className="font-mono text-indigo-600 tabular-nums">{String(meetingHourUtc).padStart(2, '0')}:00 UTC</span>
          </div>
          <input
            type="range"
            min={0}
            max={23}
            value={meetingHourUtc}
            onChange={(e) => setMeetingHourUtc(Number(e.target.value))}
            className="w-full accent-[#4F46E5]"
          />
        </div>

        <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-4 gap-4">
          {WORLD_ZONES.map((z) => {
            const formatted = new Intl.DateTimeFormat('en-US', {
              timeZone: z.tz,
              hour: '2-digit',
              minute: '2-digit',
              hour12: true,
            }).format(baseDate);
            const hour24 = Number(
              new Intl.DateTimeFormat('en-US', {
                timeZone: z.tz,
                hour: 'numeric',
                hour12: false,
              }).format(baseDate)
            );
            const inWorkHours = hour24 >= 9 && hour24 <= 18;
            return (
              <div
                key={z.city}
                className="bg-white dark:bg-slate-900 border border-slate-200 dark:border-slate-800 rounded-2xl p-4 space-y-1.5"
              >
                <div className="text-xs font-semibold text-slate-500">{z.city}</div>
                <div className="text-2xl font-bold text-slate-900 dark:text-white tabular-nums">
                  {formatted}
                </div>
                <span
                  className={`inline-block px-2 py-0.5 rounded-full text-[10px] font-semibold ${
                    inWorkHours
                      ? 'bg-emerald-50 text-emerald-700 dark:bg-emerald-950/60 dark:text-emerald-300'
                      : 'bg-slate-100 text-slate-500 dark:bg-slate-800'
                  }`}
                >
                  {inWorkHours ? 'Business Hours' : 'Off Hours'}
                </span>
              </div>
            );
          })}
        </div>
      </div>
    );
  }

  // 9. BMI Calculator
  if (tool.uiFamily === 'bmi-calculator') {
    const hM = heightCm / 100;
    const bmi = weightKg / Math.max(0.1, hM * hM);
    const category =
      bmi < 18.5 ? 'Underweight' : bmi < 25 ? 'Healthy Weight' : bmi < 30 ? 'Overweight' : 'Obesity';
    return (
      <div className="grid grid-cols-1 lg:grid-cols-3 gap-6">
        <ToolSettings title="Body Measurements">
          <div>
            <div className="flex justify-between text-xs mb-1">
              <span>Weight (kg)</span>
              <span className="font-bold tabular-nums">{weightKg} kg</span>
            </div>
            <input
              type="range"
              min={35}
              max={160}
              value={weightKg}
              onChange={(e) => setWeightKg(Number(e.target.value))}
              className="w-full accent-[#4F46E5]"
            />
          </div>
          <div>
            <div className="flex justify-between text-xs mb-1">
              <span>Height (cm)</span>
              <span className="font-bold tabular-nums">{heightCm} cm</span>
            </div>
            <input
              type="range"
              min={130}
              max={220}
              value={heightCm}
              onChange={(e) => setHeightCm(Number(e.target.value))}
              className="w-full accent-[#4F46E5]"
            />
          </div>
        </ToolSettings>

        <div className="lg:col-span-2 bg-white dark:bg-slate-900 border border-slate-200 dark:border-slate-800 rounded-2xl p-6 space-y-4">
          <div className="flex items-center justify-between">
            <div>
              <div className="text-xs font-semibold uppercase text-indigo-600 flex items-center gap-1.5">
                <HeartPulse className="w-4 h-4" /> Body Mass Index (WHO)
              </div>
              <div className="text-4xl font-extrabold tabular-nums mt-1">{bmi.toFixed(1)}</div>
            </div>
            <span className="px-3.5 py-1.5 rounded-full bg-indigo-50 dark:bg-indigo-950/60 text-[#4F46E5] dark:text-indigo-300 text-xs font-bold">
              {category}
            </span>
          </div>
          <div className="grid grid-cols-4 gap-2 text-[11px] text-center font-semibold">
            <div className="p-2 rounded-lg bg-sky-50 text-sky-700">&lt; 18.5 Under</div>
            <div className="p-2 rounded-lg bg-emerald-50 text-emerald-700">18.5–24.9 Normal</div>
            <div className="p-2 rounded-lg bg-amber-50 text-amber-700">25–29.9 Over</div>
            <div className="p-2 rounded-lg bg-rose-50 text-rose-700">30+ Obese</div>
          </div>
        </div>
      </div>
    );
  }

  // 10. Calorie / TDEE Calculator
  if (tool.uiFamily === 'calorie-calculator') {
    const bmr = 10 * weightKg + 6.25 * heightCm - 5 * calAge + (calGender === 'male' ? 5 : -161);
    const tdee = Math.round(bmr * activityFactor);
    const proteinG = Math.round((tdee * 0.3) / 4);
    const carbsG = Math.round((tdee * 0.4) / 4);
    const fatsG = Math.round((tdee * 0.3) / 9);
    return (
      <div className="grid grid-cols-1 lg:grid-cols-3 gap-6">
        <ToolSettings title="Metabolic Profile">
          <div className="flex gap-2">
            {(['male', 'female'] as const).map((g) => (
              <button
                key={g}
                type="button"
                onClick={() => setCalGender(g)}
                className={`flex-1 py-2 rounded-xl text-xs font-semibold capitalize border cursor-pointer ${
                  calGender === g ? 'bg-[#4F46E5] text-white border-[#4F46E5]' : 'border-slate-200 dark:border-slate-700'
                }`}
              >
                {g}
              </button>
            ))}
          </div>
          <div className="grid grid-cols-3 gap-2 text-xs">
            <div>
              <label>Age</label>
              <input
                type="number"
                value={calAge}
                onChange={(e) => setCalAge(Number(e.target.value))}
                className="mt-1 w-full px-2 py-1.5 rounded-lg border border-slate-200 dark:border-slate-700 bg-white dark:bg-slate-950 tabular-nums"
              />
            </div>
            <div>
              <label>Weight (kg)</label>
              <input
                type="number"
                value={weightKg}
                onChange={(e) => setWeightKg(Number(e.target.value))}
                className="mt-1 w-full px-2 py-1.5 rounded-lg border border-slate-200 dark:border-slate-700 bg-white dark:bg-slate-950 tabular-nums"
              />
            </div>
            <div>
              <label>Height (cm)</label>
              <input
                type="number"
                value={heightCm}
                onChange={(e) => setHeightCm(Number(e.target.value))}
                className="mt-1 w-full px-2 py-1.5 rounded-lg border border-slate-200 dark:border-slate-700 bg-white dark:bg-slate-950 tabular-nums"
              />
            </div>
          </div>
          <div>
            <label className="text-xs font-medium">Activity Level</label>
            <select
              value={activityFactor}
              onChange={(e) => setActivityFactor(Number(e.target.value))}
              className="mt-1 w-full px-3 py-2 rounded-xl border border-slate-200 dark:border-slate-700 bg-white dark:bg-slate-950 text-xs"
            >
              <option value={1.2}>Sedentary (Desk job)</option>
              <option value={1.375}>Light Exercise (1–3 days/wk)</option>
              <option value={1.55}>Moderate Exercise (3–5 days/wk)</option>
              <option value={1.725}>Heavy Athlete (6–7 days/wk)</option>
            </select>
          </div>
        </ToolSettings>

        <div className="lg:col-span-2 bg-white dark:bg-slate-900 border border-slate-200 dark:border-slate-800 rounded-2xl p-6 space-y-5">
          <div className="flex items-center gap-2 text-xs font-semibold uppercase text-orange-600">
            <Flame className="w-4 h-4" /> Daily Maintenance Calories (TDEE)
          </div>
          <div className="text-4xl font-extrabold tabular-nums">{tdee.toLocaleString()} kcal / day</div>
          <div className="grid grid-cols-3 gap-3 tabular-nums">
            <div className="p-4 rounded-xl bg-indigo-50 dark:bg-indigo-950/40">
              <div className="text-xs text-indigo-600">Protein (30%)</div>
              <div className="text-xl font-bold mt-1">{proteinG} g</div>
            </div>
            <div className="p-4 rounded-xl bg-emerald-50 dark:bg-emerald-950/40">
              <div className="text-xs text-emerald-700">Carbs (40%)</div>
              <div className="text-xl font-bold mt-1">{carbsG} g</div>
            </div>
            <div className="p-4 rounded-xl bg-amber-50 dark:bg-amber-950/40">
              <div className="text-xs text-amber-700">Healthy Fats (30%)</div>
              <div className="text-xl font-bold mt-1">{fatsG} g</div>
            </div>
          </div>
        </div>
      </div>
    );
  }

  // 11 & 12. Age Calculator & Date Difference
  const d1 = new Date(tool.uiFamily === 'age-calculator' ? dobStr : startDateStr);
  const d2 = tool.uiFamily === 'age-calculator' ? new Date() : new Date(endDateStr);
  const diffMs = Math.abs(d2.getTime() - d1.getTime());
  const totalDays = Math.floor(diffMs / (1000 * 60 * 60 * 24));
  const years = Math.floor(totalDays / 365.25);
  const remMonths = Math.floor((totalDays % 365.25) / 30.44);
  const remDays = Math.floor((totalDays % 365.25) % 30.44);
  const businessDays = Math.round((totalDays * 5) / 7);

  return (
    <div className="grid grid-cols-1 lg:grid-cols-3 gap-6">
      <ToolSettings title={tool.uiFamily === 'age-calculator' ? 'Birth Date' : 'Date Range'}>
        {tool.uiFamily === 'age-calculator' ? (
          <div>
            <label className="text-xs font-medium">Date of Birth</label>
            <input
              type="date"
              value={dobStr}
              onChange={(e) => setDobStr(e.target.value)}
              className="mt-1 w-full px-3 py-2 rounded-xl border border-slate-200 dark:border-slate-700 bg-white dark:bg-slate-950 text-sm"
            />
          </div>
        ) : (
          <div className="space-y-3">
            <div>
              <label className="text-xs font-medium">Start Date</label>
              <input
                type="date"
                value={startDateStr}
                onChange={(e) => setStartDateStr(e.target.value)}
                className="mt-1 w-full px-3 py-2 rounded-xl border border-slate-200 dark:border-slate-700 bg-white dark:bg-slate-950 text-sm"
              />
            </div>
            <div>
              <label className="text-xs font-medium">End Date</label>
              <input
                type="date"
                value={endDateStr}
                onChange={(e) => setEndDateStr(e.target.value)}
                className="mt-1 w-full px-3 py-2 rounded-xl border border-slate-200 dark:border-slate-700 bg-white dark:bg-slate-950 text-sm"
              />
            </div>
          </div>
        )}
      </ToolSettings>

      <div className="lg:col-span-2 bg-white dark:bg-slate-900 border border-slate-200 dark:border-slate-800 rounded-2xl p-6 space-y-4">
        <div className="flex items-center gap-2 text-xs font-semibold uppercase text-indigo-600">
          {tool.uiFamily === 'age-calculator' ? <Calculator className="w-4 h-4" /> : <CalendarDays className="w-4 h-4" />}
          Chronological Breakdown
        </div>
        <div className="text-3xl font-extrabold text-slate-900 dark:text-white tabular-nums">
          {years} years, {remMonths} months, {remDays} days
        </div>
        <div className="grid grid-cols-3 gap-3 tabular-nums">
          <div className="p-3.5 rounded-xl bg-slate-50 dark:bg-slate-800/60">
            <div className="text-xs text-slate-400">Total Calendar Days</div>
            <div className="text-lg font-bold mt-0.5">{totalDays.toLocaleString()}</div>
          </div>
          <div className="p-3.5 rounded-xl bg-slate-50 dark:bg-slate-800/60">
            <div className="text-xs text-slate-400">Approx. Business Days</div>
            <div className="text-lg font-bold mt-0.5">{businessDays.toLocaleString()}</div>
          </div>
          <div className="p-3.5 rounded-xl bg-slate-50 dark:bg-slate-800/60">
            <div className="text-xs text-slate-400">Total Weeks</div>
            <div className="text-lg font-bold mt-0.5">{Math.floor(totalDays / 7).toLocaleString()}</div>
          </div>
        </div>
      </div>
    </div>
  );
};
