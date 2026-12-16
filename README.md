# OriginCheck – Imported Product Record Verification System

A responsive student-project prototype for registering imported product records and allowing consumers to look them up using a serial number or QR code.
Live Demo - https://nishadi-ranasinghe.github.io/OriginCheck/

## Features
- Responsive dashboard and navigation
- Demo product registry with sample records
- Register product records
- Generate and download QR labels
- Verify products by serial number or QR camera scan
- Verified, flagged and not-found result states
- Local verification activity log
- Search and filter product registry
- Browser localStorage persistence

## How to run
1. Extract the ZIP file.
2. Open the `OriginCheck_Project` folder in Visual Studio Code.
3. Run `index.html` using the Live Server extension, or use any local static web server.
4. Internet access is required to load the QR-code and camera-scanner libraries from their CDNs.
5. Camera scanning generally requires `localhost` or HTTPS and browser camera permission.

You can also open `index.html` directly, but camera scanning may not work from a `file://` URL.

## Demo sample serial numbers
- `OC-IPH16-001` – sample matching record
- `OC-SAM-S25-002` – sample matching record
- `OC-SONY-XM-003` – sample record flagged for review

These are fictional training records, not real manufacturer records.

## Important authenticity limitation
This is an educational prototype. A result marked **Verified** means only that the entered serial number matches a record stored in this browser's local demo registry. It does **not** prove that the physical item is genuine, that the importer is authorized, or that an uploaded certificate is authentic.

A production system would need:
- Secure backend and database
- Authenticated manufacturer/authorized-importer accounts
- Trusted manufacturer or official import-record integrations
- Certificate validation and human review
- Server-side audit logs and anti-tampering controls
- Privacy, security and data-protection review

A QR code can be copied. QR scanning by itself is not proof of authenticity.

## Technologies
- HTML5
- CSS3
- Vanilla JavaScript
- Browser localStorage
- QRCode.js
- html5-qrcode

## Suggested future work
1. Add backend API and relational database.
2. Add role-based login for administrator, importer and customer.
3. Add official certificate verification workflow.
4. Add duplicate-scan alerts and audit dashboard.
5. Add manufacturer API integration.

## Portfolio description
**OriginCheck – Imported Product Authenticity & Verification System**

Designed and developed a responsive web prototype that allows users to register imported product records and check registered product information through serial-number lookup and QR-code scanning. Implemented a product registry, QR label generation, verification status display, search/filter functions and local activity history.

**Note:** Describe this as a product-record verification prototype unless official manufacturer or importer verification integrations have actually been implemented.
