# Service Logs Manager

A React app for managing service logs with drafts, auto-save, and full CRUD. Built with **React**, **Redux Toolkit**, **TypeScript**, **MUI**, **React Hook Form**, **Yup**, and **redux-persist**.

## Features

- **Draft creation & auto-save**: Create drafts and have form data auto-saved as you type; data persists across reloads.
- **Form validation**: React Hook Form + Yup (required fields, number/date validation).
- **Date behavior**: Start date defaults to today, end date to tomorrow; changing start date updates end date to the next day.
- **Draft status**: "Saving...", "Draft saved", and a checkmark for saved drafts.
- **Service logs table**: Search by provider, order, car, description; filter by type and date range.
- **Edit & delete**: Edit logs in a dialog; delete with confirmation.

## Run

```bash
npm install
npm run dev
```

Open [http://localhost:5173](http://localhost:5173).

## Build

```bash
npm run build
npm run preview
```

## Tech stack

- **React 18** + **TypeScript**
- **Redux Toolkit** for state (drafts + service logs)
- **redux-persist** (localStorage) so data survives reload
- **MUI** + **Emotion** (CSS-in-JS)
- **React Hook Form** + **Yup** + **@hookform/resolvers** for the form
