// Mortgage math for /calculator-mortgage: a fixed-rate loan paid off in equal monthly payments over the term,
// plus the property's monthly taxes, insurance, HOA and PMI. Visitors say whether it's a DSCR loan:
//   DSCR loan: 30-year term, at least 20% down, no PMI, and DSCR = monthly rent ÷ the full monthly payment.
//   Regular mortgage: any of the TERMS, any down payment, PMI if they have it, and no rent or DSCR.
// The rules are applied here, so the page and the emailed report always agree.

// The loan terms visitors can pick for a regular mortgage, longest first; the first is the default.
export const TERMS = [30, 20, 15, 10] as const;
// Jasmine's DSCR loans are 30-year loans...
export const DSCR_TERM_YEARS = 30;
// ...and need at least this much down, as a percent of the purchase price.
export const DSCR_MIN_DOWN_PCT = 20;

export type MortgageInputs = {
  dscrLoan: number; // 1 for a DSCR loan, 0 for a regular mortgage (a number so it travels like the others)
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
  const dscrLoan = i.dscrLoan === 1;
  const downPayment = dscrLoan ? Math.max(i.downPayment, (i.price * DSCR_MIN_DOWN_PCT) / 100) : i.downPayment;
  const pmi = dscrLoan ? 0 : i.monthlyPmi;
  const rent = dscrLoan ? i.monthlyRent : 0;
  const loan = Math.max(i.price - downPayment, 0);
  const termYears = dscrLoan ? DSCR_TERM_YEARS : (TERMS as readonly number[]).includes(i.termYears) ? i.termYears : TERMS[0];
  const months = termYears * 12;
  const r = i.rate / 100 / 12;
  const principalAndInterest = r === 0 ? loan / months : (loan * r) / (1 - (1 + r) ** -months);
  const taxes = i.monthlyTaxes;
  const insurance = i.monthlyInsurance;
  const monthlyPayment = principalAndInterest + taxes + insurance + i.monthlyHoa + pmi;
  const dscr = monthlyPayment > 0 && rent > 0 ? rent / monthlyPayment : undefined;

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

  return {
    dscrLoan,
    downPayment,
    rent,
    loan,
    termYears,
    months,
    principalAndInterest,
    taxes,
    insurance,
    hoa: i.monthlyHoa,
    pmi,
    monthlyPayment,
    dscr,
    schedule,
    totalInterest,
  };
}

export type MortgageResult = ReturnType<typeof mortgage>;

const INPUT_KEYS: (keyof MortgageInputs)[] = [
  "dscrLoan",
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
export const hasLoan = (i: MortgageInputs) => mortgage(i).loan > 0 && i.rate > 0;
