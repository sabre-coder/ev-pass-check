# Charge Pass · Household workbook 1.0

The [free calculator source](docs/) and its tests use the [MIT licence](LICENSE).
The separately distributed Charge-Pass.xlsx file and its layout are covered by
the terms below. Copyright 2026 sabre-coder.

**One household licence covers both files.** The [Kerbside Month addendum](KERBSIDE.md#household-terms)
extends the same terms to the separate 31-day workbook. Existing 1.0
household licence holders can use it without a second payment.

## Try the included trip

Download [Charge-Pass.xlsx](https://github.com/sabre-coder/ev-pass-check/releases/download/v1.0.0/Charge-Pass.xlsx),
[check the file](SHA256SUMS) and open it in a compatible spreadsheet app.
Keep the original. Review the values on the **Review** tab and test using
fictional numbers at no charge. Only the blue cells take input.
The [preview](workbook-preview.png) shows the expected starting totals.

## Household use

To use the workbook with your own data, pay once for one household.
The licence covers use of this version by members of your household,
including backup copies, your own edits and sharing your reports. It
does not permit distributing the template, selling the file or hosting
it for use by others. This does not restrict the rights that apply by law.

Choose **one** of these options. Verify the network, asset, amount and
address against the [version 1.0 record](https://github.com/sabre-coder/ev-pass-check/blob/v1.0.0/WORKBOOK.md).
Send the exact amount and pay network fees separately. Check the fee and
the value in your currency before paying. Network payments may be irreversible.

**Bitcoin mainnet** · 3,800 sats (0.00003800 BTC)

```text
bc1qgrl4xqvdu03hwacv02jtky4cp6yls0fq05mywx
```

**Ethereum mainnet**, chain 1 · 0.00125 native ETH

```text
0xb67072a78A7a59B9cD2d50605595d1Da4332b65F
```

Keep the confirmed transaction ID and this file for your records. The licence
uses the honour system. There is no activation key, wallet connection, account
or subscription. Do not share private keys, payment records or your workbook
in a public issue. No payment is required for the web calculator, its exported
CSV or the MIT source code.

## Compatibility

The release is an XLSX workbook with formulas and cached example results.
It has no macros, external links or data connections. We tested the example,
changes to fees and energy use, a half-cent case, incomplete rows and invalid
fees using Apple Numbers. Excel and Google Sheets have not been tested. Check
the example after import. A file preview cannot recalculate results.

Each row uses one eligible stop on a single charging network. All tariffs
are supplied by the user. Consult the network for actual eligibility, taxes,
renewal dates, rounding and cancellation terms. The tool does not subscribe
you to a charging plan. It cannot guarantee savings.
