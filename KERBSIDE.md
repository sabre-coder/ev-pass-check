# Kerbside Month · Charge Pass 1.0

Does a daily charging allowance still save you money after parking? Try the [free calculator](https://sabre-coder.github.io/ev-pass-check/kerbside/)
for one stop. For repeat visits, the workbook shares each day's free energy
across stops and compares a month of street charging with a second option.

[Download Kerbside-Month.xlsx](https://github.com/sabre-coder/ev-pass-check/releases/download/kerbside-v1.0.0/Kerbside-Month.xlsx)
· [SHA-256](KERBSIDE-SHA256SUMS) · [Household terms](#household-terms)

## Try the example for free

Four visits use 43 kWh. On day 4 you take 5 kWh of a 7 kWh allowance.
You come back for another 6 kWh that evening. Only 2 kWh are still free.
The street charger saves $1.22 across the two stops. Over the whole
month, the alternative costs **$23.22** and wins by **six cents**.

![Example monthly totals for four visits, $23.28 at the street charger and $23.22 at the other charger](kerbside-month.png)

To test recalculation, change the daily allowance in **Month B4** to 12.
Street charging should now save $8.16. Change it back to 7.

## Use a private copy

1. Set your daily allowance in **Month B4**. Use zero if you have none.
2. Clear the contents of **Visits A7:I10** to remove the four examples.
   Keep the formulas in column J. Use one file for each calendar month.
3. Add up to 62 visits in time order. Use the day number, billed kWh,
   street rate in cents per kWh, connection fee, minimum, parking, idle
   or other charges, second rate in cents per kWh and second stop fees.
   Enter fees in Australian dollars and zero where a fee does not apply.
4. For the calculator CSV, copy the first energy value into column B and
   the seven values in CSV columns C–I into columns C–I. Enter the day
   yourself. The workbook calculates the available energy at each visit.
5. Check the status on **Month**. An incomplete visit or invalid allowance
   hides totals. **Costs** shows each stop. A parking limit of *None*
   means the street visit would cost more even with free parking.

The comparison assumes one daily allowance on one network. Enter all
eligible visits for each day, including earlier visits that used up some
of the allowance. Compare all visits at the street rate with all visits
at the other rate. Switching between the two could change each result.

Each energy charge rounds to cents, half up. The minimum applies to a
positive street energy and connection subtotal. Parking and idle charges
are added afterwards. The alternative accepts one energy rate and the sum
of all extras per stop. Check your own tariff, eligibility, reset time
and billing rules. Membership fees, charging losses, travel, fines, time
and tiered pricing are outside this model. The examples are fictional.

## Household terms

**Already have a Charge Pass 1.0 household licence? Both files are covered.**

You may test fictional data for free. For real household data, one payment
of **3,800 sats** on Bitcoin mainnet or **0.00125 native ETH** on Ethereum
mainnet covers both Kerbside-Month.xlsx 1.0 and Charge-Pass.xlsx 1.0.
This extends the [original household terms](https://github.com/sabre-coder/ev-pass-check/blob/v1.0.0/WORKBOOK.md)
to the new file. The same usage, backup, report and redistribution terms
apply. Copyright 2026 sabre-coder.

[Payment requests](README.md#licence-payment-requests) use the original
addresses. Check the network, amount, address and fee before paying.
Cover network fees separately. Keep the confirmation private. No account,
activation, subscription or wallet connection is required. The browser
comparisons and CSV downloads remain free.

We tested this workbook in Apple Numbers with fictional data. Excel and
Google Sheets are untested. Check the worked example and recalculate it
before relying on a result. The file has no macros, external links or
data connections. Built with AI assistance.
