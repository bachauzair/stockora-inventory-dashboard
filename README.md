# Stockora

An inventory dashboard for managing stock across several branches. Concept project built with Next.js.

## Screenshots

<table>
<tr><td align="center" width="50%"><img src="docs/screenshots/01-landing.jpg" alt="Landing page"><br><sub>Landing page</sub></td><td align="center" width="50%"><img src="docs/screenshots/02-inventory.jpg" alt="Inventory"><br><sub>Inventory</sub></td></tr>
<tr><td align="center" width="50%"><img src="docs/screenshots/03-products.jpg" alt="Products"><br><sub>Products</sub></td><td align="center" width="50%"><img src="docs/screenshots/04-purchases.jpg" alt="Purchases"><br><sub>Purchases</sub></td></tr>
<tr><td align="center" width="50%"><img src="docs/screenshots/05-reports.jpg" alt="Reports"><br><sub>Reports</sub></td><td></td></tr>
</table>

## What it does

Stockora is a web dashboard for tracking products and stock levels across warehouses and branches.

- Inventory, products and categories
- Purchases, customers and warehouses
- Reports with charts
- Team and settings pages
- A landing page that introduces the product

## Built with

Next.js, React, TypeScript, Tailwind CSS, Redux Toolkit for state, Recharts for charts, and a Supabase client with a database schema in `supabase/schema.sql`.

## Run it

```bash
npm install
npm run dev
```

Open http://localhost:3000. To connect your own Supabase project, copy `.env.example` to `.env.local` and fill in the values.

## Notes

Concept project with sample data. It is not a live business system.

## Author

Built by [Uzair Bacha](https://github.com/bachauzair) at [Bemrix Digital](https://bemrixdigital.com/work).
