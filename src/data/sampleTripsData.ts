import type { Trip } from '../types/trip';

export const SAMPLE_TRIPS: Trip[] = [
  {
    id: 'trip-euro-classic',
    title: 'Romantic Grand Tour: Paris & Amsterdam',
    description: 'A 6-day journey connecting Parisian art, sunset boulevards, and gastronomy with Amsterdam’s idyllic canals and Golden Age masterpieces.',
    coverImage: 'https://images.unsplash.com/photo-1502602898657-3e91760cbb34?auto=format&fit=crop&w=1600&q=80',
    startDate: '2026-09-10',
    endDate: '2026-09-15',
    travelersCount: 2,
    currency: 'USD',
    cities: [
      {
        id: 'tc-paris-1',
        cityId: 'paris',
        cityName: 'Paris',
        country: 'France',
        image: 'https://images.unsplash.com/photo-1502602898657-3e91760cbb34?auto=format&fit=crop&w=800&q=80',
        arrivalDate: '2026-09-10',
        departureDate: '2026-09-12',
        order: 1
      },
      {
        id: 'tc-ams-1',
        cityId: 'amsterdam',
        cityName: 'Amsterdam',
        country: 'Netherlands',
        image: 'https://images.unsplash.com/photo-1512470876302-972faa2aa9a4?auto=format&fit=crop&w=800&q=80',
        arrivalDate: '2026-09-13',
        departureDate: '2026-09-15',
        order: 2
      }
    ],
    itineraryDays: [
      {
        id: 'day-1',
        dayNumber: 1,
        date: '2026-09-10',
        cityId: 'paris',
        cityName: 'Paris',
        activities: [
          {
            id: 'ia-1',
            activityId: 'act-paris-3',
            name: 'Artisanal Bakery & Pastry Walking Tour in Le Marais',
            category: 'food',
            time: '09:30',
            durationHours: 2.5,
            costUSD: 60,
            notes: 'Start morning with warm croissants & espresso near Place des Vosges.'
          },
          {
            id: 'ia-2',
            activityId: 'act-paris-1',
            name: 'Skip-the-Line Louvre Museum Masterpieces Tour',
            category: 'culture',
            time: '14:00',
            durationHours: 3,
            costUSD: 45,
            notes: 'Mona Lisa and Denon Wing exploration.'
          },
          {
            id: 'ia-3',
            activityId: 'act-paris-4',
            name: 'Romantic Seine River Evening Cruise',
            category: 'sightseeing',
            time: '19:30',
            durationHours: 1.5,
            costUSD: 25,
            notes: 'Catch twilight views of Notre Dame and Eiffel Tower light sparkle.'
          }
        ]
      },
      {
        id: 'day-2',
        dayNumber: 2,
        date: '2026-09-11',
        cityId: 'paris',
        cityName: 'Paris',
        activities: [
          {
            id: 'ia-4',
            activityId: 'act-paris-2',
            name: 'Sunset Eiffel Tower Summit & Champagne',
            category: 'sightseeing',
            time: '17:00',
            durationHours: 2.5,
            costUSD: 55,
            notes: 'Summit tickets reserved for 17:30 elevator ascent.'
          }
        ]
      },
      {
        id: 'day-3',
        dayNumber: 3,
        date: '2026-09-12',
        cityId: 'paris',
        cityName: 'Paris',
        activities: [
          {
            id: 'ia-custom-1',
            name: 'Montmartre & Sacré-Cœur Bohemian Afternoon Stroll',
            category: 'sightseeing',
            time: '11:00',
            durationHours: 2.5,
            costUSD: 0,
            notes: 'Explore Place du Tertre artists and scenic stairways.',
            isCustom: true
          }
        ]
      },
      {
        id: 'day-4',
        dayNumber: 4,
        date: '2026-09-13',
        cityId: 'amsterdam',
        cityName: 'Amsterdam',
        activities: [
          {
            id: 'ia-5',
            activityId: 'act-ams-1',
            name: 'Canal Open-Boat Cruise with Dutch Cheese & Wine',
            category: 'sightseeing',
            time: '15:30',
            durationHours: 1.5,
            costUSD: 32,
            notes: 'Scenic canal tour through UNESCO Herengracht and Prinsengracht.'
          }
        ]
      },
      {
        id: 'day-5',
        dayNumber: 5,
        date: '2026-09-14',
        cityId: 'amsterdam',
        cityName: 'Amsterdam',
        activities: [
          {
            id: 'ia-6',
            activityId: 'act-ams-2',
            name: 'Rijksmuseum Guided Masterpieces & Vermeer Gallery',
            category: 'culture',
            time: '10:00',
            durationHours: 2.5,
            costUSD: 42,
            notes: 'Focus on Rembrandt Night Watch & Johannes Vermeer.'
          },
          {
            id: 'ia-7',
            activityId: 'act-ams-3',
            name: 'Jordaan Hidden Courtyards & Café Bike Tour',
            category: 'nature',
            time: '14:30',
            durationHours: 2.5,
            costUSD: 35,
            notes: 'Rent classic city bicycles near Westerkerk.'
          }
        ]
      },
      {
        id: 'day-6',
        dayNumber: 6,
        date: '2026-09-15',
        cityId: 'amsterdam',
        cityName: 'Amsterdam',
        activities: [
          {
            id: 'ia-custom-2',
            name: 'Vondelpark Picnic & Souvenir Shopping in Nine Streets',
            category: 'shopping',
            time: '11:00',
            durationHours: 3,
            costUSD: 30,
            notes: 'Pick up Dutch stroopwafels and artisanal gifts.',
            isCustom: true
          }
        ]
      }
    ],
    customCosts: {
      accommodationPerNightUSD: 160,
      foodPerDayUSD: 70,
      transportUSD: 180,
      otherUSD: 60
    },
    isPublic: true,
    shareCode: 'GT-EURO-9021',
    createdAt: '2026-08-15T10:00:00.000Z',
    updatedAt: '2026-08-20T14:30:00.000Z'
  },
  {
    id: 'trip-japan-odyssey',
    title: 'Japan Odyssey: Tokyo Neon to Kyoto Zen',
    description: 'An unforgettable 7-day immersion through Tokyo’s bustling districts and Tsukiji food markets, followed by Kyoto’s serene bamboo groves and sacred shrines.',
    coverImage: 'https://images.unsplash.com/photo-1493976040374-85c8e12f0c0e?auto=format&fit=crop&w=1600&q=80',
    startDate: '2026-10-15',
    endDate: '2026-10-21',
    travelersCount: 1,
    currency: 'USD',
    cities: [
      {
        id: 'tc-tokyo-1',
        cityId: 'tokyo',
        cityName: 'Tokyo',
        country: 'Japan',
        image: 'https://images.unsplash.com/photo-1503899036084-c55cdd92da26?auto=format&fit=crop&w=800&q=80',
        arrivalDate: '2026-10-15',
        departureDate: '2026-10-18',
        order: 1
      },
      {
        id: 'tc-kyoto-1',
        cityId: 'kyoto',
        cityName: 'Kyoto',
        country: 'Japan',
        image: 'https://images.unsplash.com/photo-1493976040374-85c8e12f0c0e?auto=format&fit=crop&w=800&q=80',
        arrivalDate: '2026-10-19',
        departureDate: '2026-10-21',
        order: 2
      }
    ],
    itineraryDays: [
      {
        id: 'day-jp-1',
        dayNumber: 1,
        date: '2026-10-15',
        cityId: 'tokyo',
        cityName: 'Tokyo',
        activities: [
          {
            id: 'ia-jp-1',
            activityId: 'act-tokyo-1',
            name: 'Tsukiji Outer Market Morning Street Food Safari',
            category: 'food',
            time: '09:00',
            durationHours: 2.5,
            costUSD: 50,
            notes: 'Fresh tuna sashimi, wagyu skewers, and matcha.'
          },
          {
            id: 'ia-jp-2',
            activityId: 'act-tokyo-2',
            name: 'Historic Senso-ji Temple & Asakusa Rickshaw Ride',
            category: 'culture',
            time: '13:30',
            durationHours: 2,
            costUSD: 35,
            notes: 'Incense blessing and traditional Nakamise street.'
          }
        ]
      },
      {
        id: 'day-jp-2',
        dayNumber: 2,
        date: '2026-10-16',
        cityId: 'tokyo',
        cityName: 'Tokyo',
        activities: [
          {
            id: 'ia-jp-3',
            activityId: 'act-tokyo-3',
            name: 'Shibuya Sky Twilight Observation Deck Experience',
            category: 'sightseeing',
            time: '16:30',
            durationHours: 1.5,
            costUSD: 22,
            notes: 'Catch dusk over the Shibuya scramble crossing.'
          }
        ]
      },
      {
        id: 'day-jp-3',
        dayNumber: 3,
        date: '2026-10-17',
        cityId: 'tokyo',
        cityName: 'Tokyo',
        activities: [
          {
            id: 'ia-jp-4',
            activityId: 'act-tokyo-4',
            name: 'Akihabara Retro Gaming & Anime Explorer',
            category: 'entertainment',
            time: '13:00',
            durationHours: 3,
            costUSD: 30,
            notes: 'Mandarake and Super Potato retro stores.'
          }
        ]
      },
      {
        id: 'day-jp-4',
        dayNumber: 4,
        date: '2026-10-18',
        cityId: 'kyoto',
        cityName: 'Kyoto',
        activities: [
          {
            id: 'ia-jp-5',
            name: 'Shinkansen Bullet Train Journey & Gion Evening Stroll',
            category: 'sightseeing',
            time: '11:00',
            durationHours: 3,
            costUSD: 0,
            notes: 'Tokaido Shinkansen scenic ride with view of Mt Fuji on right side.',
            isCustom: true
          }
        ]
      },
      {
        id: 'day-jp-5',
        dayNumber: 5,
        date: '2026-10-19',
        cityId: 'kyoto',
        cityName: 'Kyoto',
        activities: [
          {
            id: 'ia-jp-6',
            activityId: 'act-kyoto-1',
            name: 'Fushimi Inari-Taisha Thousand Torii Gate Morning Walk',
            category: 'culture',
            time: '07:30',
            durationHours: 2.5,
            costUSD: 20,
            notes: 'Early morning hike to beat the crowds.'
          },
          {
            id: 'ia-jp-7',
            activityId: 'act-kyoto-3',
            name: 'Traditional Machiya Tea Ceremony & Matcha Ritual',
            category: 'culture',
            time: '15:00',
            durationHours: 1.5,
            costUSD: 40,
            notes: 'Authentic tearoom ceremony in Gion.'
          }
        ]
      },
      {
        id: 'day-jp-6',
        dayNumber: 6,
        date: '2026-10-20',
        cityId: 'kyoto',
        cityName: 'Kyoto',
        activities: [
          {
            id: 'ia-jp-8',
            activityId: 'act-kyoto-2',
            name: 'Arashiyama Bamboo Grove & Tenryu-ji Zen Gardens',
            category: 'nature',
            time: '09:00',
            durationHours: 3,
            costUSD: 25,
            notes: 'Peaceful bamboo walk and koi pond gardens.'
          }
        ]
      },
      {
        id: 'day-jp-7',
        dayNumber: 7,
        date: '2026-10-21',
        cityId: 'kyoto',
        cityName: 'Kyoto',
        activities: [
          {
            id: 'ia-jp-custom-1',
            name: 'Nishiki Market Culinary Tour & Souvenirs',
            category: 'food',
            time: '11:00',
            durationHours: 2,
            costUSD: 25,
            notes: 'Kyoto kitchen food stalls and handmade chopsticks.',
            isCustom: true
          }
        ]
      }
    ],
    customCosts: {
      accommodationPerNightUSD: 140,
      foodPerDayUSD: 60,
      transportUSD: 240,
      otherUSD: 50
    },
    isPublic: true,
    shareCode: 'GT-JAPAN-4082',
    createdAt: '2026-08-18T08:00:00.000Z',
    updatedAt: '2026-08-22T12:00:00.000Z'
  }
];
