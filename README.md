# Rental Tracker

A simple, local-first tool for tracking Trade Me rental properties. It is a single-page React app with no account, server, API, or scraping.

## Run locally

```bash
npm install
npm run dev
```

Open the local URL shown by Vite.

## Test

```bash
npm test
```

The tests cover fixed property sorting, Trade Me URL normalization, and JSON/image import-export round trips.

## Build

```bash
npm run build
```

The generated `dist` folder is a static site and can be deployed to Vercel or another static host.

## Data storage

Properties and their compressed cover-image Blobs are stored in the current browser's IndexedDB using Dexie. Data persists across refreshes and browser restarts on that browser profile.

## Backup

Use **Export** to download a versioned JSON backup. Cover images are converted to base64 data URLs so the backup is self-contained.

## Restore

Use **Import** and choose either:

- **Merge** — add new properties and update matches using the normalized Trade Me URL.
- **Replace existing data** — remove current data and restore the selected backup after confirmation.

The file is fully validated and images are decoded before a database transaction starts, so an invalid file does not partially replace current data.

## Important

Clearing browser data for this site can delete its IndexedDB database. Export a backup regularly, especially before clearing site data or moving to another browser or device.
