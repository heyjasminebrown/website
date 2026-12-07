// Mortgage math for /calculator-mortgage: a fixed-rate loan paid off in equal monthly payments over the chosen
// term, plus the property's monthly taxes, insurance, HOA and PMI. DSCR is monthly rent ÷ the payment without PMI,
// since DSCR loans don't carry PMI.

// The loan terms visitors can pick, longest first; the first is the default.
export const TERMS = [30, 20, 15, 10] as const;
// Jasmine's DSCR loans are 30-year loans; the calculator says so once a rent is entered.
export const DSCR_TERM_YEARS = 30;
// ...and need at least this much down, as a percent of the purchase price.
export const DSCR_MIN_DOWN_PCT = 20;

export type MortgageInputs = {
  price: number;
  downPayment: number;
  rate: number; // whole-number percent, 7.5 = 7.5%
  termYears: number; // one of TERMS
  monthlyRent: number;
  monthlyTaxes: number;
  monthlyInsurance: number;
  monthlyHoa: number;
  monthlyPmi: number;
};

export type AmortizationYear = { year: number; principal: number; interest: number; balance: number };

export function mortgage(i: MortgageInputs) {
  const loan = Math.max(i.price - i.downPayment, 0);
  const termYears = (TERMS as readonly number[]).includes(i.termYears) ? i.termYears : TERMS[0];
  const months = termYears * 12;
  const r = i.rate / 100 / 12;
  const principalAndInterest = r === 0 ? loan / months : (loan * r) / (1 - (1 + r) ** -months);
  const taxes = i.monthlyTaxes;
  const insurance = i.monthlyInsurance;
  const monthlyPayment = principalAndInterest + taxes + insurance + i.monthlyHoa + i.monthlyPmi;
  // What DSCR divides into: everything but PMI.
  const dscrPayment = monthlyPayment - i.monthlyPmi;
  const dscr = dscrPayment > 0 && i.monthlyRent > 0 ? i.monthlyRent / dscrPayment : undefined;

  // Year-by-year: what each year's payments put toward principal and interest, and what's left owed.
  const schedule: AmortizationYear[] = [];
  let balance = loan;
  for (let m = 1; m <= months && loan > 0; m++) {
    const interest = balance * r;
    const principal = Math.min(principalAndInterest - interest, balance);
    balance -= principal;
    const year = Math.ceil(m / 12);
    if (!schedule[year - 1]) schedule[year - 1] = { year, principal: 0, interest: 0, balance: 0 };
    schedule[year - 1].principal += principal;
    schedule[year - 1].interest += interest;
    schedule[year - 1].balance = Math.max(balance, 0);
  }
  const totalInterest = schedule.reduce((sum, y) => sum + y.interest, 0);

  return { loan, termYears, months, principalAndInterest, taxes, insurance, hoa: i.monthlyHoa, pmi: i.monthlyPmi, monthlyPayment, dscrPayment, dscr, schedule, totalInterest };
}

export type MortgageResult = ReturnType<typeof mortgage>;

const INPUT_KEYS: (keyof MortgageInputs)[] = [
  "price",
  "downPayment",
  "rate",
  "termYears",
  "monthlyRent",
  "monthlyTaxes",
  "monthlyInsurance",
  "monthlyHoa",
  "monthlyPmi",
];

/** Reads the calculator's numbers from a submitted form; anything missing or invalid counts as 0. */
export function parseMortgageInputs(get: (key: string) => unknown): MortgageInputs {
  return Object.fromEntries(
    INPUT_KEYS.map((key) => {
      const n = Number(String(get(key) ?? "").replace(/[$,%\s]/g, ""));
      return [key, Number.isFinite(n) && n >= 0 && n < 1e10 ? n : 0];
    }),
  ) as MortgageInputs;
}

/** Enough to work out a payment: a loan to pay off and a rate. */
export const hasLoan = (i: MortgageInputs) => i.price - i.downPayment > 0 && i.rate > 0;
