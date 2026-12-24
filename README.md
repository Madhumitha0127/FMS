# FMS — Find My Seat

Monorepo containing the Find My Seat Android app, shared PHP/MySQL backend, and React + Vite website.

## Structure

- **`frontend/`** — Android application (`com.example.mysample`, Java/XML, includes on-device YOLOv8 TFLite attendance model)
- **`backend/`** — PHP REST API & SQL scripts for the shared `findseat` MySQL database (XAMPP `htdocs/findseat1/findseat`)
- **`website/`** — React + Vite + TypeScript web application mirroring the Android UI/UX and connected to the same PHP/MySQL backend
