# Global Conflict Dashboard — Complete Code Documentation

A full-stack React web application that visualizes global political violence data, tracks Sustainable Development Goal (SDG) indicators affected by conflict, and provides a real-time war-updates feed with role-based access control.

---

## Table of Contents

1. [Project Overview](#project-overview)
2. [Tech Stack](#tech-stack)
3. [Folder Structure](#folder-structure)
4. [Root-Level Files](#root-level-files)
   - [index.js](#srcindexjs)
   - [index.css](#srcindexcss)
   - [App.js](#srcappjs)
   - [AppShell.css](#srcappshellcss)
   - [data.json](#srcdatajson)
   - [loginUsers.json](#srcloginusersjson)
   - [parseData.js](#parsedatajs)
5. [Features Folder](#features-folder)
   - [violence-analytics](#1-violence-analytics-feature)
     - [ViolenceAnalytics.js](#violenceanalyticsjs)
     - [WorldMap.js](#worldmapjs)
     - [Charts.js](#chartsjs)
     - [ViolenceAnalytics.css](#violenceanalyticscss)
   - [SDG-indicators](#2-sdg-indicators-feature)
     - [sdgConflictDashBoard.js](#sdgconflictdashboardjs)
     - [useSdgConflict.js](#usesdgconflictjs)
     - [WarUpdatesFeature.js](#warupdatesfeaturejs)
     - [WarUpdatesPanel.js](#warupdatespaneljs)
     - [SdgConflictDashboard.css](#sdgconflictdashboardcss)
6. [Backend](#backend)
7. [Database — MongoDB Atlas](#database--mongodb-atlas)
8. [How to Run](#how-to-run)

---

## Project Overview

The application has **three tabs** a user sees after logging in:

| Tab | Feature | Description |
|---|---|---|
| **Violence Analytics** | Interactive world map + charts | Visualize political-violence events per country/year |
| **SDG Indicators** | SDG impact dashboard | See how conflict affects SDG 1 (Poverty), SDG 2 (Hunger), SDG 16 (Peace & Justice) |
| **War Updates** | Real-time feed | Admins post conflict updates; all users can read them |

---

## Tech Stack

| Layer | Technology |
|---|---|
| Frontend Framework | React 18 (Create React App) |
| Charts & Graphs | Recharts |
| Map Rendering | react-simple-maps + world-atlas TopoJSON |
| Styling | Vanilla CSS (no Tailwind) |
| Backend Server | Express.js (Node) |
| Database | MongoDB Atlas (cloud) + Mongoose ODM |
| Data Import | SheetJS (xlsx) |
| Auth Mechanism | Token-based session management (UUID tokens) |

---

## Folder Structure

```
Global-Conflict-Dashboard-main/
├── backend/
│   ├── server.js              # Express API server (auth + war updates + MongoDB)
│   └── warUpdates.json        # Legacy seed data (now stored in MongoDB)
├── public/                    # Static assets & Excel source data
├── .env                       # MongoDB Atlas URI (NOT committed to git)
├── src/
│   ├── index.js               # React entry point
│   ├── index.css              # Global base styles
│   ├── App.js                 # Root component (auth + routing + layout)
│   ├── AppShell.css           # Styles for login page, navbar, and shell
│   ├── data.json              # Parsed conflict data (Country, Year, Events)
│   ├── loginUsers.json        # Seed user credentials (seeded into MongoDB)
│   └── features/
│       ├── violence-analytics/
│       │   ├── ViolenceAnalytics.js    # Page-level wrapper component
│       │   ├── WorldMap.js             # Interactive choropleth map
│       │   ├── Charts.js              # Trend, comparison, & ranking charts
│       │   └── ViolenceAnalytics.css   # Styles for the entire feature
│       └── SDG-indicators/
│           ├── sdgConflictDashBoard.js # SDG dashboard with metrics & charts
│           ├── useSdgConflict.js       # Custom React hook for SDG data
│           ├── WarUpdatesFeature.js    # Wrapper for the war-updates tab
│           ├── WarUpdatesPanel.js      # CRUD panel for war updates
│           └── SdgConflictDashboard.css# Styles for SDG & war-updates UI
├── parseData.js               # Node script to convert Excel → data.json
├── package.json               # Dependencies and scripts
└── .readme.md                 # ← You are here
```

---

## Root-Level Files

### `src/index.js`

**Purpose:** The application entry point — the first JavaScript file the browser executes.

**What it does:**
1. Imports `React`, `ReactDOM`, the global CSS (`index.css`), and the `App` component.
2. Calls `ReactDOM.createRoot()` targeting the `<div id="root">` element in `public/index.html`.
3. Renders the `<App />` component wrapped in `<React.StrictMode>` (which enables extra development warnings for potential problems like deprecated APIs and side-effects).

**Why it exists:** React needs a single bootstrapping file that connects the component tree to the real DOM. This file serves that purpose and nothing more.

---

### `src/index.css`

**Purpose:** Global CSS reset/defaults loaded before any component styles.

**What it does:**
- Removes the browser's default `margin` on `<body>`.
- Sets a system font stack (`-apple-system, BlinkMacSystemFont, Segoe UI, Roboto, …`) ensuring the app looks native on every operating system.
- Enables font smoothing (`-webkit-font-smoothing: antialiased`) for crisper text on macOS/iOS.
- Sets a monospace font stack for `<code>` elements.

**Why it exists:** Without a CSS reset, browsers apply inconsistent default margins and fonts. This file normalizes that baseline for all components.

---

### `src/App.js`

**Purpose:** The root component — manages authentication, tab navigation, and renders the correct feature panel.

#### State Variables

| State | Type | Purpose |
|---|---|---|
| `activeTab` | string | Tracks which tab is active — `'violence'`, `'feature2'`, or `'warUpdates'` |
| `isSignUpMode` | boolean | Toggles the login form between Sign In and Sign Up modes |
| `email` | string | Bound to the email input field |
| `password` | string | Bound to the password input field |
| `confirmPassword` | string | Bound to the confirm-password field (sign-up only) |
| `loginError` | string | Displays validation/server error messages on the auth form |
| `authMessage` | string | Displays success messages (e.g., "Account created") |
| `authToken` | string | The session token returned from the backend after login |
| `userRole` | string | The role of the logged-in user (`'user'` or `'admin'`) |
| `loggedInEmail` | string | The email of the currently authenticated user |

> `authToken`, `userRole`, and `loggedInEmail` are initialized from `localStorage` so sessions persist across page reloads.

#### Functions

##### `handleLogin(event)`
- **What:** Sends a `POST` request to `/api/auth/login` with `email` and `password`.
- **Why:** Authenticates the user against the backend. On success, stores the returned token, role, and email in both React state and `localStorage`. On failure, shows an error message.
- **Flow:** `preventDefault()` → `fetch POST` → parse JSON → if `response.ok`, save credentials; else, throw error → catch block sets `loginError`.

##### `handleSignUp(event)`
- **What:** Sends a `POST` request to `/api/auth/signup` with the normalized email and password.
- **Why:** Creates a new user account on the backend. Validates that email/password are present and that `password === confirmPassword` before sending.
- **Flow:** Client-side validation → `fetch POST` → on success, shows a success message and switches back to sign-in mode. On failure, shows the error.

##### `toggleAuthMode()`
- **What:** Flips `isSignUpMode` between `true` and `false`.
- **Why:** Lets the user switch between the "Sign In" and "Create Account" forms. Also clears all input fields and error messages to give a clean slate.

##### `handleLogout()`
- **What:** Clears `authToken`, `userRole`, and `loggedInEmail` from state and `localStorage`.
- **Why:** Logging out means the user must re-authenticate. Clearing localStorage ensures the session doesn't persist across page reloads.

##### `tabs` (useMemo)
- **What:** A memoized array of tab objects (`key` + `label`).
- **Why:** Since the tab definitions never change, `useMemo` with an empty dependency array ensures this array is created once and never re-allocated, avoiding unnecessary re-renders of the navigation bar.

##### `content` (IIFE switch)
- **What:** An immediately-invoked function that returns `<ViolenceAnalytics />`, `<SdgConflictDashboard />`, or `<WarUpdatesFeature />` depending on `activeTab`.
- **Why:** Clean pattern to avoid inline ternaries. The `default` case returns `null` as a safety net.

#### Rendering Logic

1. **If not logged in (`!isLoggedIn`):** Renders the **login/signup card** — a centered form with email, password, optional confirm-password, error/success messages, submit button, and a toggle link.
2. **If logged in:** Renders the **app shell** — a sticky top navigation bar with tab buttons and a logout button, plus the `<main>` area that shows the currently active feature content.

---

### `src/AppShell.css`

**Purpose:** Styles for the login page and the main app shell (top bar, navigation, content area).

#### Key Style Groups

| Class(es) | What it styles |
|---|---|
| `.loginPage` | Full-viewport centered grid for the login card |
| `.loginCard` | White card with border, rounded corners, and shadow |
| `.loginForm`, `.loginForm label`, `.loginForm input` | Form layout (CSS Grid gap), label typography, input borders/focus ring |
| `.loginButton` | Dark (`#111827`) submit button with white text |
| `.loginError` / `.loginSuccess` | Red / green message text |
| `.authSwitchButton` | Blue link-style button to toggle sign-in/sign-up |
| `.topBar` | Sticky, translucent header with `backdrop-filter: blur(10px)` (glassmorphism) |
| `.topBarInner` | Max-width constrained flex container |
| `.brand` | Bold brand name text |
| `.nav`, `.navButton` | Horizontal flex navigation with pill-shaped buttons |
| `.navButtonActive` | Dark fill for the currently active tab |
| `.main` | Content area padding |
| `.placeholder` | Generic card style (unused currently, available for future panels) |
| `@media (max-width: 720px)` | Responsive: stacks nav vertically on small screens |

---

### `src/data.json`

**Purpose:** The core dataset that powers the Violence Analytics feature.

**Structure:** A JSON array of objects, each representing one country-year data point:

```json
{
  "Country": "Afghanistan",
  "Year": 2017,
  "Events": 12582
}
```

| Field | Type | Description |
|---|---|---|
| `Country` | string | Country name (e.g., "Afghanistan", "DR Congo") |
| `Year` | number | Calendar year of the recorded events |
| `Events` | number | Count of political violence events for that country in that year |

**Source:** Generated from an ACLED (Armed Conflict Location & Event Data) Excel spreadsheet by running `node parseData.js`. The file contains **~13,500 rows** covering **230+ countries** from **1997 to 2026**.

**Why it exists:** Embedding the data as a static JSON import means the React app doesn't need to make API calls for conflict statistics — the data loads instantly with the JavaScript bundle.

---

### `src/loginUsers.json`

**Purpose:** Seed data for user authentication. The backend loads this file on startup to populate its in-memory user list.

**Structure:**

```json
[
  { "email": "demo",          "password": "demo123",  "role": "user"  },
  { "email": "admin",         "password": "admin123", "role": "admin" },
  { "email": "user@test.com", "password": "pass123",  "role": "user"  }
]
```

| Field | Type | Description |
|---|---|---|
| `email` | string | The user's login identifier |
| `password` | string | Plain-text password (development-only; never do this in production) |
| `role` | string | Either `"user"` (read-only) or `"admin"` (can post war updates) |

**Why it exists:** Provides pre-configured accounts so the app works out-of-the-box without a database. New accounts created via the signup API are added to the in-memory array but **not** written back to this file.

---

### `parseData.js`

**Purpose:** A Node.js utility script that converts an Excel spreadsheet of ACLED conflict data into `src/data.json`.

#### Functions

##### `isFiniteNumber(value)`
- **What:** Returns `true` if `value` is a finite JavaScript number.
- **Why:** Guards against `NaN`, `Infinity`, and non-number types before using a value as a numeric field.

##### `parseNumber(value)`
- **What:** Converts a raw cell value (string or number) into a clean number. Strips commas, trims whitespace, and returns `null` for unparseable values.
- **Why:** Excel cells can contain formatted strings like `"12,582"` — this function normalizes them.

##### `pickKey(obj, candidates)`
- **What:** Given an object and an array of candidate key names, finds the first matching key (case-insensitive).
- **Why:** Different Excel files may have headers like `"Country"`, `"country"`, or `"Location"`. This function handles all variations.

#### Processing Logic

The script handles **two data formats** automatically:
1. **Long/tidy format** (columns: Country, Year, Events) — maps each row directly.
2. **Wide format** (first column is Country, subsequent columns are year numbers like `1997`, `1998`, …) — pivots the data into long format.

**Run with:** `npm run import:data`

---

## Features Folder

The `src/features/` directory is organized by feature domain. Each sub-folder is a self-contained module with its own components, hooks, and styles.

---

### 1. Violence Analytics Feature

**Location:** `src/features/violence-analytics/`

This feature provides an interactive world map and statistical charts for exploring political violence events across countries and years.

---

#### `ViolenceAnalytics.js`

**Purpose:** Page-level wrapper component for the Violence Analytics tab. Acts as the layout orchestrator.

##### `ViolenceAnalytics()` (default export)
- **What:** Renders a header (`<h1>Violence analytics</h1>` + subtitle) followed by a grid containing all four visualization components.
- **Why:** Separating the page layout from individual visualizations keeps components focused and reusable.
- **Children rendered:**
  1. `<WorldMap />` — Interactive choropleth map
  2. `<TrendChart />` — Line chart of events over time
  3. `<CountryComparison />` — Bar chart of top countries in a single year
  4. `<TopCountries />` — Ranked list with progress bars

---

#### `WorldMap.js`

**Purpose:** Renders an interactive SVG world map using `react-simple-maps`. Users click countries to see year-by-year event data.

##### `normalizeCountryName(value)`
- **What:** Converts a country name string to a lowercase, accent-stripped, cleaned version.
- **Why:** Map data uses names like "United States of America" while the dataset uses "United States". Normalizing names enables fuzzy matching.
- **Steps:** Unicode-normalize (NFKD) → strip diacritics → lowercase → remove parenthetical text → remove non-alpha chars → collapse spaces.

##### `COUNTRY_ALIASES` (constant object)
- **What:** A lookup table mapping alternative country names to their dataset equivalents.
- **Why:** The TopoJSON map and the ACLED dataset use different naming conventions. For example:
  - `"United States of America"` → `"United States"`
  - `"Russian Federation"` → `"Russia"`
  - `"Democratic Republic of the Congo"` → `"DR Congo"`
- All keys and values are pre-normalized through `normalizeCountryName()`.

##### `DATA_BY_COUNTRY` (IIFE constant)
- **What:** An immediately-invoked function that builds a `Map<string, Array>` from `data.json`, keyed by normalized country name.
- **Why:** Pre-indexing the data into a Map gives O(1) lookup per country click, instead of scanning the full 13,500-row array each time.

##### `WorldMap()` (named export)
- **What:** The main React component. Maintains two pieces of state:
  - `selectedCountry` — the country the user has clicked (shows the detail panel)
  - `hoveredCountry` — the country the mouse is over (changes fill color)

##### `getCountryIncidents(countryName)`
- **What:** Resolves a map country name → normalized name → alias (if any) → lookup in `DATA_BY_COUNTRY`.
- **Why:** Single entry point for data retrieval that handles aliasing transparently.

##### `handleCountryClick(geo)`
- **What:** Extracts `geo.properties.name`, fetches incidents, and sets `selectedCountry` state.
- **Why:** Updates the detail panel below the map to show the clicked country's data.

##### Rendering
- **Map:** Uses `<ComposableMap>` with Mercator projection. Each `<Geography>` gets conditional fill colors:
  - Light gray (`#f3f4f6`) = no data available
  - Medium gray (`#e5e7eb`) = has data, not selected
  - Dark gray (`#6b7280`) = hovered
  - Black (`#111827`) = selected/pressed
- **Detail panel:** Appears below the map when a country is selected. Shows:
  - Country name + close button
  - A table of Year → Events (sorted chronologically)
  - Total events summary
  - "No data available" message for countries not in the dataset

---

#### `Charts.js`

**Purpose:** Three chart components that visualize the conflict data in different ways.

##### Helper Functions (module-level)

###### `getTrendData()`
- **What:** Aggregates all events by year across all countries. Returns `[{ year, events }, ...]` sorted by year.
- **Why:** Powers the trend line chart showing global violence over time.
- **How:** Iterates through `data.json`, sums events per year using an object accumulator, converts to array, and sorts.

###### `getCountryComparison()`
- **What:** Filters for year 2019, sorts countries by event count descending, and takes the top 20.
- **Why:** Shows a bar chart comparison of the most conflict-affected countries in a single year.
- **Returns:** `{ filtered, year }` — the filtered data array and the year used (2019).

###### `getTopCountries()`
- **What:** Sums all events per country across all years, sorts descending, takes top 20.
- **Why:** Identifies the most conflict-affected nations historically.

##### `COLORS` (constant array)
- Gray/dark color palette used for chart elements: `['#111827', '#374151', '#4b5563', '#6b7280', '#9ca3af', '#1f2937']`

##### `TrendChart()` (named export)
- **What:** Renders a Recharts `<LineChart>` showing total events over years.
- **Why:** Reveals temporal patterns — spikes, trends, and anomalies in global violence.
- **Recharts components used:** `ResponsiveContainer`, `LineChart`, `Line`, `XAxis`, `YAxis`, `CartesianGrid`, `Tooltip`, `Legend`.

##### `CountryComparison()` (named export)
- **What:** Renders a Recharts `<BarChart>` comparing top 20 countries for year 2019.
- **Why:** Enables direct comparison of conflict intensity across nations for a snapshot year.
- **Details:** X-axis labels are rotated 45° for readability. Each bar gets a different shade from the `COLORS` palette.

##### `TopCountries()` (named export)
- **What:** Renders a custom ranked list (not a Recharts chart) with numbered badges and horizontal progress bars.
- **Why:** Provides an alternative visualization that's easier to scan than a bar chart for ranked data.
- **How:** Each country gets a circular rank badge, a progress bar sized relative to the #1 country, and a formatted event count.

---

#### `ViolenceAnalytics.css`

**Purpose:** All styles for the Violence Analytics feature.

| Style Group | What it does |
|---|---|
| `.va`, `.vaHeader` | Layout wrapper (max-width 1100px, centered) and header typography |
| `.dashboard-container` | CSS Grid — single column on mobile, two columns on ≥980px; map spans full width |
| `.chart-container`, `.map-container` | White card with rounded corners, border, and drop shadow |
| `.ranking-list`, `.ranking-item` | Vertical flex list with hover lift animation |
| `.rank-badge` | Dark circular badge for rank numbers |
| `.progress-bar`, `.progress-fill` | Horizontal bar with animated width transition |
| `.map-wrapper` | Gray background container with scrollable map area |
| `.country-details` | Panel that appears below the map when a country is clicked |
| `.incidents-table` | Full-width table with dark header and striped-ish rows |
| `.no-data` | Dashed-border empty state |
| `@media (max-width: 768px)` | Reduces padding on mobile |

---

### 2. SDG Indicators Feature

**Location:** `src/features/SDG-indicators/`

This feature visualizes how armed conflicts impact UN Sustainable Development Goals and provides a real-time war-updates communication channel.

---

#### `sdgConflictDashBoard.js`

**Purpose:** The main dashboard component for SDG conflict analysis. Renders metrics, comparison charts, country scores, trends, and timelines for the selected SDG.

##### Constants

###### `TIER_STYLES` (object)
- Maps tier names (`'Critical'`, `'Severe'`, `'Moderate'`) to CSS class names for color-coded badges.

###### `SDG_OPTIONS` (array)
- The three SDG tabs: SDG 1 (No Poverty), SDG 2 (Zero Hunger), SDG 16 (Peace & Justice).

##### Sub-Components

###### `MetricCards({ metrics })`
- **What:** Renders a 4-column grid of summary metric cards.
- **Why:** Gives an at-a-glance overview — e.g., "43 countries in crisis", "8.4% extreme poverty rate".
- **Props:** `metrics` — array of `{ label, value, delta, negative }`.
- **Styling:** Red text for negative deltas, green for positive.

###### `CompareChart({ compare })`
- **What:** Renders a "before vs after" comparison with two horizontal progress bars per metric.
- **Why:** Shows the tangible impact of conflict on specific indicators (e.g., poverty headcount went from 18% to 34%).
- **Props:** `compare` — array of `{ label, before, after, unit }`.
- **Logic:** Calculates the numeric difference, shows it as `+16pp` or `-25 pts`. After-bar color is red if things worsened, green if improved.

###### `CountryScores({ countries })`
- **What:** Renders a ranked list of countries with impact scores (0–100) and tier badges.
- **Why:** Identifies which countries are most severely affected for the selected SDG.
- **Props:** `countries` — array of `{ name, score, tier }`.
- **Color coding:** Score >80 = red bar, >60 = orange bar, ≤60 = green bar. Tier badge uses `TIER_STYLES` CSS classes.

###### `TrendLine({ trend, trendLabel })`
- **What:** Renders a Recharts `<LineChart>` showing a 5-year trend.
- **Why:** Visualizes whether the SDG indicator is getting better or worse over time.
- **Props:** `trend` — array of `{ year, value }`; `trendLabel` — description text.

###### `Timeline({ timeline })`
- **What:** Renders a vertical timeline of key conflict events with severity-colored dots.
- **Why:** Provides a narrative context for the data — what major events caused the numbers to change.
- **Props:** `timeline` — array of `{ year, text, severity }`.
- **Dot colors:** `critical` = red, `severe` = orange, `moderate` = green.

##### `SdgConflictDashboard()` (default export)
- **State:** `activeSdg` (default: `1`) — which SDG tab is selected.
- **Data:** Calls `useSdgConflict({ sdg: activeSdg })` custom hook.
- **Rendering flow:**
  1. Header with title, description, and refresh button.
  2. SDG tab pills (SDG 1 / SDG 2 / SDG 16).
  3. Loading/error states.
  4. When data is ready: MetricCards → CompareChart + CountryScores (2-column grid) → TrendLine + Timeline (2-column grid) → data sources.

---

#### `useSdgConflict.js`

**Purpose:** A custom React hook that provides SDG conflict data with loading/error states and a refetch capability.

##### `SDG_DATA` (constant object)
- **What:** A hardcoded dataset containing complete SDG analysis for three goals (SDG 1, 2, and 16).
- **Why:** Acts as a mock data source. In production, this would be replaced by API calls.
- **Structure per SDG:**
  - `sdg`, `label`, `description` — metadata
  - `metrics` — array of 4 summary cards
  - `compare` — array of before/after comparisons
  - `countries` — array of most-affected countries with scores and tiers
  - `trend` — 5-year time series
  - `trendLabel` — description for the trend chart
  - `timeline` — key events with severity levels
  - `meta.sources` — data source attribution (e.g., "UN SDG Database", "World Bank")

##### `useSdgConflict(options)` (named export)
- **Parameters:** `options.sdg` — which SDG number to load (1, 2, or 16).
- **Returns:** `{ data, loading, error, refetch }`
  - `data` — the SDG data object (or `null` while loading)
  - `loading` — boolean, `true` during the simulated fetch
  - `error` — error message string (or `null`)
  - `refetch` — function to trigger a reload
- **How it works:**
  1. Uses `useState` for `data`, `loading`, `error`, and a `tick` counter.
  2. `refetch` = increments `tick`, which triggers the `useEffect`.
  3. `useEffect` simulates network latency with a 120ms `setTimeout`, then:
     - If the requested SDG doesn't exist in `SDG_DATA`, sets an error.
     - Otherwise, sets the data.
  4. Cleanup function clears the timeout on unmount or re-trigger.

**Why a custom hook:** Separates data-fetching logic from UI. The dashboard component doesn't need to know whether data comes from an API or a local object.

---

#### `WarUpdatesFeature.js`

**Purpose:** A thin wrapper component that provides the layout header for the "War Updates" tab.

##### `WarUpdatesFeature({ authToken, userRole, currentUser })` (default export)
- **What:** Renders a header section ("War Updates" title + description) and the `<WarUpdatesPanel>` component.
- **Why:** Follows the same header pattern as the SDG dashboard. Separates page-level layout from the panel's CRUD logic.
- **Props passed through to WarUpdatesPanel:** `authToken`, `userRole`, `currentUser`.

---

#### `WarUpdatesPanel.js`

**Purpose:** The interactive panel where admins can post war updates and all users can view the update feed.

##### State Variables

| State | Type | Purpose |
|---|---|---|
| `updates` | array | The list of war update messages fetched from the backend |
| `loading` | boolean | Whether a fetch is in progress |
| `error` | string | Error message to display |
| `message` | string | Bound to the textarea for composing new updates (admin only) |
| `posting` | boolean | Whether a post request is in progress (disables button) |

##### `isAdmin` (derived)
- `userRole === 'admin'` — determines if the current user sees the post form or a read-only message.

##### `fetchUpdates()` (useCallback)
- **What:** Sends a `GET` request to `/api/war-updates` with the auth token in the `Authorization` header.
- **Why:** Loads the latest war updates from the backend. Called on mount and when the refresh button is clicked.
- **Error handling:** Sets `error` state if the request fails; uses `finally` block to always clear `loading`.

##### `useEffect` (auto-fetch)
- **What:** Calls `fetchUpdates()` when the component mounts or when `authToken` changes.
- **Why:** Ensures the feed is loaded immediately when the user navigates to this tab.

##### `handlePostUpdate(event)` (async)
- **What:** Sends a `POST` request to `/api/war-updates` with the trimmed message body.
- **Why:** Allows admins to publish new conflict updates.
- **Flow:** Validate → `fetch POST` → on success, clear textarea and prepend the new update to the `updates` array (optimistic-like update). On failure, show error.

##### Rendering
- **Header row:** Title ("War Updates Feed"), current user info, refresh button.
- **Admin form:** Textarea + "Post message" button (only shown if `isAdmin`).
- **Read-only notice:** Shown for non-admin users.
- **Update list:** Each update rendered as an `<article>` with the message text and "Posted by {author}".
- **Empty state:** "No updates yet." message when the array is empty.

---

#### `SdgConflictDashboard.css`

**Purpose:** All styles for both the SDG dashboard and the War Updates panel.

| Style Group | What it does |
|---|---|
| `.sdgDashboardWrap` | Max-width container |
| `.sdgHeader` | Flex layout for title + refresh button |
| `.sdgTabs`, `.sdgTabBtn` | Pill-shaped tab buttons; active tab uses blue (`#1d4ed8`) |
| `.sdgMetricsGrid` | 4-column grid for metric cards (2-col on mobile) |
| `.sdgMetricCard` | White bordered card with label, value, delta |
| `.sdgBad` / `.sdgGood` | Red/green text for negative/positive indicators |
| `.sdgTwoColGrid` | 2-column grid for comparison panels (1-col on mobile) |
| `.sdgPanel` | White bordered panel used as a section container |
| `.sdgCompareList`, `.sdgProgressRow` | Before/after comparison bars |
| `.sdgCountryList`, `.sdgCountryRow` | Country score rows with progress bars and tier badges |
| `.sdgTier*` | Color-coded tier badges (Critical=red, Severe=orange, Moderate=green) |
| `.sdgTimelineList`, `.sdgDot` | Vertical timeline with colored severity dots |
| `.sdgSources`, `.sdgSourceTag` | Data source attribution tags |
| `.sdgWarPanel`, `.sdgWarForm` | War updates form and feed styling |
| `.sdgWarItem` | Individual update card |
| `@media (max-width: 980px)` | Responsive: 2-col metrics → 2-col, 2-col panels → 1-col |
| `@media (max-width: 640px)` | Responsive: narrower country name column |

---

## Backend

**Location:** `backend/server.js`

An Express.js REST API providing authentication and war-update CRUD operations.

### Utility Functions

| Function | Description |
|---|---|
| `readJson(filePath, fallback)` | Safely reads and parses a JSON file. Returns `fallback` if the file doesn't exist or isn't a valid array. |
| `writeJson(filePath, data)` | Writes data to a JSON file with 2-space indentation. |
| `createSession(user)` | Generates a UUID token, stores it in the `sessions` Map with user info, and returns the token. |

### Middleware

#### `authMiddleware(req, res, next)`
- **What:** Validates the `Authorization` header. Supports two schemes:
  1. **Bearer token:** Looks up the token in the in-memory `sessions` Map.
  2. **Basic auth:** Decodes Base64 credentials and checks against the `users` array.
- **Why:** Protects routes that require authentication (e.g., posting war updates).
- Returns `401 Unauthorized` if neither method succeeds.

### API Endpoints

| Method | Route | Auth | Description |
|---|---|---|---|
| `GET` | `/api/health` | No | Returns `{ ok: true }` — simple health check |
| `POST` | `/api/auth/login` | No | Accepts `{ email, password }`, returns `{ token, user: { email, role } }` |
| `POST` | `/api/auth/signup` | No | Accepts `{ email, password }`, creates user, returns success message |
| `GET` | `/api/war-updates` | No | Returns all war updates in reverse chronological order |
| `POST` | `/api/war-updates` | Yes (admin only) | Accepts `{ message }`, creates a new war update, returns the created record |

### Data Persistence
- **Users:** Loaded from `loginUsers.json` into memory on startup. New signups are added to the in-memory array only.
- **Sessions:** Stored in a `Map` (in-memory). Lost on server restart.
- **War updates:** Stored in `backend/warUpdates.json`. Persisted to disk on every write.

---

## How to Run

### Prerequisites
- Node.js (v18+)
- npm

### Installation

```bash
cd Global-Conflict-Dashboard-main
npm install
```

### Running the Backend API

```bash
npm run start:api
# → Express server on http://localhost:8000
```

### Running the Frontend

```bash
npm start
# → React dev server on http://localhost:3000
```

### Importing Fresh Data from Excel

Place the Excel file in `public/` and run:

```bash
npm run import:data
# → Generates src/data.json
```

### Default Login Credentials

> These accounts must be manually inserted into the `users` collection in MongoDB Compass before first use (see [Database — MongoDB Atlas](#database--mongodb-atlas)).

| Email | Password | Role |
|---|---|---|
| `demo` | `demo123` | user |
| `admin` | `admin123` | admin |
| `user@test.com` | `pass123` | user |

---

## Database — MongoDB Atlas

All user accounts and war updates are stored in **MongoDB Atlas** (cloud-hosted MongoDB). The backend connects via the **Mongoose** ODM.

### Collections

| Collection | Stores | Written by |
|---|---|---|
| `users` | User email, password, role | Signup API (`POST /api/auth/signup`) |
| `war_updates` | Message, author, timestamps | War-update API (`POST /api/war-updates`) |

### Mongoose Models (defined in `backend/server.js`)

#### `User` model — `users` collection

```js
{
  email:    String  // required, unique, lowercase, trimmed
  password: String  // required (plain-text, dev only)
  role:     String  // 'user' | 'admin'  (default: 'user')
}
```

#### `WarUpdate` model — `war_updates` collection

```js
{
  id:        String     // UUID (auto-generated)
  message:   String     // required
  author:    String     // required — email of the admin who posted
  createdAt: Date       // auto-added by Mongoose timestamps
  updatedAt: Date       // auto-added by Mongoose timestamps
}
```

### Environment Setup — `.env`

Create a `.env` file in the project root (it is **git-ignored** and never committed):

```env
MONGO_URI=mongodb+srv://<username>:<password>@<cluster>.mongodb.net/global_conflict_db?retryWrites=true&w=majority
```

Get your connection string from:
> **MongoDB Atlas → Your Cluster → Connect → Drivers → Node.js** → copy the URI → replace `<password>` with your DB user's password.

### Seeding Initial Data in Compass

After creating the Atlas cluster and connecting Compass:

1. Open Compass → connect to your cluster
2. Create database: `global_conflict_db`
3. Create collections: `users` and `war_updates`
4. In the `users` collection, insert:

```json
[
  { "email": "demo",         "password": "demo123",  "role": "user"  },
  { "email": "admin",        "password": "admin123", "role": "admin" },
  { "email": "user@test.com","password": "pass123",  "role": "user"  }
]
```

5. In the `war_updates` collection, optionally insert the seed updates from `backend/warUpdates.json`.

### Verifying Live Changes in Compass

Compass does **not** auto-refresh. After any app action (signup / post update):
- Open the relevant collection in Compass
- Click the **↺ Refresh** button — the new document will appear immediately

### Health Check

With the backend running, open:
```
http://localhost:8000/api/health
```
Response: `{ "ok": true, "db": "connected" }`

---

> **Note:** This project stores passwords in plain text and uses in-memory sessions. This is acceptable for a college project/demo but should never be used in production. In production, use bcrypt for password hashing, JWTs or secure session stores, and HTTPS.
