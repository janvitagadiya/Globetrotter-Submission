# 🌍 GlobeTrotter — Your World, Your Itinerary

**Plan smarter. Travel farther. Make every journey count.**

GlobeTrotter is a personalized multi-city travel planning application that helps travelers discover destinations, explore activities, organize trips, and manage their travel plans in one place.

Instead of juggling multiple tools, travelers can bring their travel ideas together and build an itinerary that fits their schedule and budget.

## ✨ Key Features

- **Destination Discovery:** Explore curated cities and discover places to visit.
- **City Exploration:** View destination information and discover activities available in each city.
- **Multi-City Trip Planning:** Build itineraries that include multiple destinations.
- **Flexible Trip Scheduling:** Organize destinations and manage the duration of your trip.
- **Budget Planning:** Track and manage estimated trip expenses.
- **Activity Discovery:** Explore activities to help plan what to do at each destination.
- **Authentication:** Sign up and log in using Supabase authentication.
- **Saved Trips & Destinations:** Save travel plans and destinations for later.
- **Personalized Experience:** Keep trip and saved-item data separated by authenticated user.

## 🛠️ Technology Stack

| Technology | Purpose |
|---|---|
| React 18 | User interface |
| TypeScript | Type safety |
| Vite | Development and build tooling |
| Tailwind CSS | Styling |
| Supabase | Authentication |
| Geoapify | Location and geocoding services |
| LocalStorage | Local trip and saved-item persistence |

## ⚙️ How It Works

1. **Discover:** Browse the curated destination collection.
2. **Explore:** Select a city and explore its available activities.
3. **Plan:** Create a trip and organize multiple destinations.
4. **Schedule:** Arrange your destinations and allocate time for each stop.
5. **Budget:** Manage estimated expenses while planning.
6. **Save:** Keep your trips and favorite destinations available for future visits.

## 🗺️ Destination Data

GlobeTrotter uses a curated destination dataset rather than loading a massive worldwide geography database.

This lightweight approach keeps the application easier to maintain and reduces the amount of data required by the project.

City search and discovery are therefore limited to the destinations included in the curated dataset.

## 🧰 Getting Started

### Prerequisites

- Node.js
- npm
- A Supabase project
- A Geoapify API key

### 1. Clone the repository

```bash
git clone https://github.com/janvitagadiya/Globetrotter-Submission.git
cd Globetrotter-Submission
```

### 2. Install dependencies

```bash
npm install
```

### 3. Configure environment variables

Create a `.env` file in the project root:

```env
VITE_SUPABASE_URL=your_supabase_project_url
VITE_SUPABASE_ANON_KEY=your_supabase_anon_key
VITE_GEOAPIFY_API_KEY=your_geoapify_api_key
```

Replace the placeholder values with your own credentials.

**Never commit your `.env` file or private credentials to GitHub.**

### 4. Start the development server

```bash
npm run dev
```

Open the local URL displayed in your terminal.

### 5. Build for production

```bash
npm run build
```

## 📁 Project Structure

```text
Globetrotter/
├── public/
│   └── data/
├── src/
│   ├── components/
│   ├── data/
│   ├── hooks/
│   ├── lib/
│   ├── pages/
│   ├── services/
│   ├── types/
│   ├── App.tsx
│   └── main.tsx
├── .gitignore
├── index.html
├── package.json
├── package-lock.json
├── tsconfig.json
└── vite.config.ts
```

## 🔐 Data & Authentication

- Supabase is used for user authentication.
- Trip and saved-item data are stored locally using LocalStorage.
- Local data is separated using the authenticated user's ID.
- API credentials are configured through environment variables.

**Note:** Trip and saved-item persistence is browser-local rather than server-side cloud synchronization.

## 🎯 Project Goal

GlobeTrotter aims to make travel planning more organized and accessible by bringing destination discovery, activity exploration, itinerary creation, and budget planning into one application.

The focus is on providing a practical and flexible experience for travelers planning journeys across multiple cities.

---

**Built with ❤️ for people who love exploring the world.**
