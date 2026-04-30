# Beisser XML Invoice Audit Viewer

A static, paste-first XML viewer tailored for Beisser/DMSI-style ECForm invoice transmissions.

## Run locally

Open `index.html` in Chrome, Edge, or Firefox. No install and no server required.

## Use it

1. Paste raw XML into the large box, or choose/drag an XML or TXT file.
2. Click **Parse pasted XML**.
3. Review these tabs:
   - **Invoices**: header, PO, vendor/from, ship location, totals, terms, line totals.
   - **Line Items**: product IDs, descriptions, qty, UOM, unit price, estimated extension.
   - **Audit Flags**: red/yellow flags for issues.
   - **Vendor/PO Summary**: grouped totals by vendor/from and customer PO.
   - **Raw XML**: formatted XML for inspection/copying.

## Audit flags included

- Invoice total does not match calculated line sum.
- Negative invoice totals and negative line quantities.
- Discountable amount differs from total amount.
- Missing invoice/reference number.
- Missing customer PO/order number.
- Missing invoice date.
- Missing invoice quantity or unit price.
- Missing product identifiers.
- Missing item description.
- Discount or net due dates before invoice date.
- Discount due date after net due date.
- Invoice date more than 30 days after ship date.

## Deploy to GitHub Pages

1. Create a new GitHub repository.
2. Upload `index.html` and optionally `sample.xml`.
3. Go to **Settings > Pages**.
4. Set source to **Deploy from a branch**.
5. Choose `main` branch and `/root` folder.
6. Save. GitHub will provide a public URL.

Because this is a static HTML app, pasted XML is parsed in your browser and is not sent to a server by this code.
