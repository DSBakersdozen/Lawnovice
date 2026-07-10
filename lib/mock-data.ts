export const specialties = [
  "Criminal Defense",
  "Family Law",
  "Property",
  "Employment",
  "Consumer Disputes",
  "Startup & Contracts",
  "Tax",
  "Cyber Crime"
];

export const featuredLawyers = [
  {
    id: "adv-aisha-menon",
    name: "Adv. Aisha Menon",
    city: "Mumbai",
    state: "Maharashtra",
    languages: ["English", "Hindi", "Marathi"],
    experienceYears: 11,
    consultationFeePaise: 250000,
    legalLineFeePaise: 399900,
    rating: 4.8,
    reviewCount: 126,
    specialties: ["Criminal Defense", "Cyber Crime"],
    nextAvailable: "Today, 7:30 PM",
    isLegalLineAvailable: true
  },
  {
    id: "adv-rohan-sen",
    name: "Adv. Rohan Sen",
    city: "Bengaluru",
    state: "Karnataka",
    languages: ["English", "Hindi", "Kannada"],
    experienceYears: 8,
    consultationFeePaise: 180000,
    legalLineFeePaise: 299900,
    rating: 4.7,
    reviewCount: 91,
    specialties: ["Startup & Contracts", "Employment"],
    nextAvailable: "Tomorrow, 11:00 AM",
    isLegalLineAvailable: true
  },
  {
    id: "adv-meera-iyer",
    name: "Adv. Meera Iyer",
    city: "Chennai",
    state: "Tamil Nadu",
    languages: ["English", "Tamil"],
    experienceYears: 14,
    consultationFeePaise: 320000,
    legalLineFeePaise: 449900,
    rating: 4.9,
    reviewCount: 168,
    specialties: ["Family Law", "Property"],
    nextAvailable: "Friday, 5:00 PM",
    isLegalLineAvailable: false
  }
];

export function formatInr(paise: number) {
  return new Intl.NumberFormat("en-IN", {
    style: "currency",
    currency: "INR",
    maximumFractionDigits: 0
  }).format(paise / 100);
}
