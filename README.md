# GlobeTrotter — Curated Editorial Travel Planning

**GlobeTrotter** is a photo-first, editorial travel companion built to inspire wanderlust and simplify complex trip planning. Explore hand-picked world destinations, sequence multi-city routes, schedule activities chronologically by time of day, calculate realistic budgets in your local currency, and share memorable journeys.

---

## Key Features

### 1. Discovery & Predictive Exploration
- **Photo-First Editorial Hero**: Immersive imagery with real-time predictive search across destinations, countries, and landmark keywords (*Paris, Tokyo, Colosseum, temples*).
- **Curated Collections**: Browse trips by style (*Bohemian & Romance*, *Heritage & Dynasties*, *Glaciers & Nature*, *Budget Backpacking*).
- **Comprehensive Explorer**: Filter by Region (*Europe*, *Asia*, *Americas*, *Africa*), Budget level (*$ Budget*, *$$ Moderate*, *$$$ Luxury*), and Sorting (*Popularity*, *Cost: Low to High*, *Name*).

### 2. Destination Deep-Dives & Curated Activities
- **Destination Stats**: Daily budget estimates, recommended stay duration, best season to visit, and popularity index.
- **Lightbox Photography Gallery**: Full-screen photo gallery browser.
- **Activity Browser**: Filter authentic experiences by category (*Culture & Heritage*, *Sightseeing*, *Food & Dining*, *Nature & Outdoors*, *Adventure*, *Entertainment*) and schedule them directly into any trip day.

### 3. Multi-City Route Sequencing Engine
- **Chronological Date Engine**: Reordering cities automatically preserves each city's stay duration while re-sequencing dates contiguously without overlaps or date regressions.
- **Add / Remove Destinations**: Seamlessly add new stops with custom stay lengths or delete destinations with safe day reassignment.

### 4. Day-by-Day Itinerary Scheduler
- **Chronological Timeline**: Schedules activities sorted by time of day (`09:00`, `14:00`, `19:30`).
- **In-Place Inline Editor**: Quickly modify activity times, costs, and custom notes without leaving the schedule.
- **Custom Events**: Add custom bookings, flights, train transfers, and dinner reservations.
- **Day Notes / Journal**: Record private day notes and morning meeting points.

### 5. Interactive Budget Engine
- **Multi-Currency Support**: Real-time conversion across USD ($), EUR (€), INR (₹), and GBP (£).
- **Interactive Tuning Sliders**: Customize accommodation tiers, daily meals per person, transit expenses, and emergency buffers.
- **Visual Budget Distribution**: Percentage visualizer and per-traveler calculation mode.

### 6. Public Showcase & Wishlist
- **Shareable Itinerary Showcase**: Read-only showcase via unique share codes (e.g. `/share/GT-EURO-9021`) with clean print/export formatting.
- **1-Click Duplication / Clone**: Clone any shared itinerary directly into your local workspace.
- **Wishlist Bookmarks**: Save destinations to your personal bucket list.

---

## Technology Stack & Architecture

- **Framework**: React 18 + TypeScript + Vite
- **Styling**: Vanilla CSS with custom Editorial Design System (`variables.css`, `typography.css`, `global.css`)
- **Routing**: `react-router-dom` v7
- **Icons**: `lucide-react`
- **Architecture**: Decoupled, API-Ready Service Layer (`ICityService`, `IActivityService`, `ITripService`) returning Promises with LocalStorage persistence and instant sample data hydration.

---

## Getting Started

### Prerequisites
- Node.js (v18+)
- npm or pnpm

### Development Server
```bash
npm install
npm run dev
```
Open `http://localhost:5173/` in your browser.

### Production Build
```bash
npm run build
```
Creates an optimized production bundle in `./dist`.
