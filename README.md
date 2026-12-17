# Charge Pass · EV charging membership calculator

Would you save money by buying a charging pass for a road trip? Compare
the prices at each stop, include the membership fee once and export your
working to CSV. All calculations run locally in the browser. No account,
location data or charger connection required.

**[Open the free EV pass calculator](https://sabre-coder.github.io/ev-pass-check/)**
· [Calculation code](docs/price.mjs) · [Example CSV](example.csv) · [Worked example](#a-busy-month-and-a-quiet-month)

![Fictional three-stop comparison with charging costs, pass fee and a six dollar and sixty-two cent saving](preview.png)

## Kerbside charging

[Compare one visit with a daily free allowance](https://sabre-coder.github.io/ev-pass-check/kerbside/).
Enter the energy left in your allowance, a connection fee, minimum charge,
parking and other costs. It compares the same kWh at a second, flat-rate stop.

In the fictional 14 kWh example, 7 kWh are free. At 58¢ per remaining kWh
plus a $1.20 session fee, street charging costs $5.26 before parking. The
alternative costs $7.56. Street parking up to $2.30 keeps the first stop at
or below that price. Pay $3 for parking and the other stop saves $0.70.

- Leave the parking amount out of the other-fees field on the street side.
  For the alternative, include every extra cost in its single fees input.
- For a second visit on the same day, subtract the first visit's free energy
  from the remaining allowance. Use the current quote and time restrictions.
- Save a CSV for a full calculation. A blank parking break-even means the
  street visit already costs more with free parking. The difference is the
  saving at the street site, negative when the alternative costs less.
- Copy a link to share a comparison manually. Only the nine validated amounts
  go in the fragment after the hash sign. It can appear in browser history.
  The page stores no locations, accounts or session records.

The [fee model](docs/kerbside/fee.mjs) rounds energy to the nearest cent
before applying the minimum to a positive energy and connection subtotal.
Idle fees and parking are added afterwards. Confirm the rules at your site.
For flat membership pricing over several trips, use the main calculator.

[Kerbside Month](KERBSIDE.md) shares the allowance across up to 62 visits
in a month. [Preview a four-visit example](kerbside-month.png). The same
household licence covers this spreadsheet and the 12-period workbook below.
You can try fictional data in either for free.

## A busy month and a quiet month

Enter **cents** per kWh for energy rates, **dollars** for fees and the energy
the operator bills. Use the same site and time for both prices. This example
uses fictional tax-inclusive figures and a $12 monthly pass.

| Stop | kWh | Standard ¢ | Member ¢ | Common fees | Standard | Member before pass fee |
| --- | ---: | ---: | ---: | ---: | ---: | ---: |
| 1 | 40 | 78 | 60 | $0.00 | $31.20 | $24.00 |
| 2 | 35 | 72 | 62 | $2.10 | $27.30 | $23.80 |
| 3 | 44 | 82 | 64 | $0.90 | $36.98 | $29.06 |
| Total | 119 | | | $3.00 | $95.48 | $76.86 |

The member rate saves $18.62 before the fee. After paying $12 the saving is
**$6.62**. If the next period has just one 12.5 kWh session at an 8 cent
discount, the saving on electricity is $1. A second $12 fee puts that period
$11 behind, wiping out the benefit of the trip. A period without stops can
still cost the full membership fee.

## Reuse the results

The free CSV has one row per stop followed by a blank line, a summary header
and the period totals. The first five columns are the period number, kWh,
standard and member rates in cents per kWh, and common fees in dollars.
To compare several periods in your own spreadsheet, sum the last column
of the stop rows by billing period, then deduct each membership fee once.
Keep the summary separate so you avoid adding the same stop twice.

### Optional 12-period workbook

[Preview the sheet](workbook-preview.png) · [Download the example workbook](https://github.com/sabre-coder/ev-pass-check/releases/tag/v1.0.0)
· [Household terms](WORKBOOK.md)

The separate XLSX workbook covers 180 stops and 12 billing periods. It
compares paying standard rates, keeping the pass and using the pass in
only the periods where it saves money. The last figure assumes you can
switch at no cost with perfect foresight. Test fictional data freely.
Use with your own data costs **3,800 sats or 0.00125 ETH** once per household.
[Scan a payment request](#licence-payment-requests).
All browser calculations and CSV exports are free.

1. Make a working copy. Clear the four sample stops in `Stops!A7:E10`.
2. Paste the first five columns of just the CSV stop rows as values into
   the blue cells. Set the first column to the correct billing period
   for each stop. The CSV starts with period 1.
3. Enter all 12 membership fees in `Review!B7:B18`, including the fees for
   quiet periods. The summary flags incomplete rows and invalid charges.

## Licence payment requests

The calculator, CSV export and fictional workbook trials are free. One household payment covers real data in both 1.0 workbooks.

Choose **one** network. Compare the recipient, network and amount in your
wallet with the [v1 workbook terms](https://github.com/sabre-coder/ev-pass-check/blob/v1.0.0/WORKBOOK.md). Stop if anything differs.
Cover network fees separately. Payments are irreversible. Keep your
confirmed transaction ID private as proof of payment.

<details>
<summary>Bitcoin mainnet · 3,800 sats (0.00003800 BTC)</summary>

![Bitcoin payment for the household workbook](payment/bitcoin.png)

`bc1qgrl4xqvdu03hwacv02jtky4cp6yls0fq05mywx`

[On-chain Bitcoin request](https://bips.dev/321/). No Lightning invoice.

</details>

<details>
<summary>Ethereum mainnet · 0.00125 native ETH</summary>

![Ethereum payment for the household workbook](payment/ethereum.png)

`0xb67072a78A7a59B9cD2d50605595d1Da4332b65F`

[Native transfer request](https://eips.ethereum.org/EIPS/eip-681). Chain 1.
The amount is 1,250,000,000,000,000 wei. No token approval is needed.

</details>

## Assumptions

- Use one network and currency per comparison. Match eligible stops
  with the provider’s actual billing dates. Member prices can differ
  across stops. [Tesla Australia](https://www.tesla.com/en_au/support/charging/supercharging-other-evs)
  describes site-specific pricing. Check the provider’s own app for quotes.
- Each individual energy charge rounds to the nearest cent, half up.
  The model then adds common fees and applies the subscription fee once
  per billing period. Operator rounding may differ.
- Use only flat fees with per-kWh prices. Leave out vouchers, included
  energy, minimum spends, detours, differing parking fees and conditional
  offers. [Evie Mates](https://support.goevie.com.au/hc/en-us/articles/15400289577231-Evie-Mates),
  for instance, depends on earlier charging in the period.
- All examples are fictional. This independent tool has no operator
  affiliation and was built with AI assistance. Check the prices you enter
  and your actual contract terms before making a decision.

## Developers

Run the free MIT calculator with Python 3 on loopback. Visit
`http://127.0.0.1:8090/` and keep the page open while entering your stops.
Reloading starts over. Export your results first.

```sh
python3 -m http.server --bind 127.0.0.1 --directory docs 8090
```

The pure calculation module requires no dependencies. It accepts decimal
strings for inputs. It returns prices and totals in integer cents, energy
in thousandths of a kWh, and row rates in thousandths of a cent per kWh.

```js
import {compare, example, asCSV} from './docs/price.mjs';
const r = compare(example.fee, example.stops);
console.log(r.saving); // 662 cents
console.log(asCSV(example.fee, example.stops));
```

Run `node --test test/*.test.mjs` on Node.js 22. Tests include rounding,
the $12 example, ties, quiet periods, fractional rates, invalid inputs and
5,000 membership comparisons and 10,000 kerbside cost checks against
independent integer calculations.
