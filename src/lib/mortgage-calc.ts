// DSCR mortgage math for /calculator-dscr: a fixed-rate loan paid off in equal monthly payments over 30 years,
// plus the property's monthly taxes, insurance and HOA. DSCR is monthly rent ÷ that full monthly payment.

// Jasmine's DSCR loans amortize over 30 years.
export const TERM_YEARS = 30;

export type MortgageInputs = {
  price: number;
  downPayment: number;
  rate: number; // whole-number percent, 7.5 = 7.5%
  monthlyRent: number;
  yearlyTaxes: number;
  yearlyInsurance: number;
  monthlyHoa: number;
};

export type AmortizationYear = { year: number; principal: number; interest: number; balance: number };

export function mortgage(i: MortgageInputs) {
  const loan = Math.max(i.price - i.downPayment, 0);
  const months = TERM_YEARS * 12;
  const r = i.rate / 100 / 12;
  const principalAndInterest = r === 0 ? loan / months : (loan * r) / (1 - (1 + r) ** -months);
  const taxes = i.yearlyTaxes / 12;
  const insurance = i.yearlyInsurance / 12;
  const monthlyPayment = principalAndInterest + taxes + insurance + i.monthlyHoa;
  const dscr = monthlyPayment > 0 && i.monthlyRent > 0 ? i.monthlyRent / monthlyPayment : undefined;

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

  return { loan, months, principalAndInterest, taxes, insurance, hoa: i.monthlyHoa, monthlyPayment, dscr, schedule, totalInterest };
}
