# ShopLedger

ShopLedger is a small browser-based point-of-sale and bookkeeping app for a kirana and wholesale shop. It supports billing, stock tracking, customer Khata credit, GST calculations, printable invoices, and invoice-to-ledger reconciliation.

## Features

- Product catalog with HSN-based GST slabs and sellable-stock counts
- Cart pricing with active coupon rules and discounts applied before GST
- Cash, UPI, and registered-customer Khata checkout
- Order history, cancellation, customer settlements, and dashboard summaries
- Printable HTML invoices and GST reconciliation
- JSON-file storage for a lightweight local demonstration

## Architecture

![ShopLedger architecture](docs/architecture.svg)

The Express server serves the static UI from `public/` and mounts API routers from `routes/`. Business rules live in `lib/`; `lib/invoice.js` uses `lib/pricing.js` so invoice totals, HSN GST, and coupon discounts follow the checkout calculation.

## Requirements

- Node.js 18 or later
- npm (included with Node.js)

## Run locally

```powershell
npm install
npm start
```

Then open <http://localhost:3000>. Set `PORT` to use a different port.

Run the built-in tests with:

```powershell
node --test
```

## Data

`data/db.json` is the local store. This repository copy includes the product catalog and empty customer, order, settlement, and audit collections. Orders and settlements are written back to that file when the app is used.

## Notes for deployment

This is a demo application, not a hardened production service. It has no user authentication, stores data in a local JSON file, and contains a development admin key in `config.js`. Do not expose it to an untrusted network without replacing that key and adding appropriate authentication, persistence, and operational safeguards.
