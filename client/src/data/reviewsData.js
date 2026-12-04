/**
 * Customer Reviews Data for the Home Page Slider
 *
 * Edit, add, or reorder customer reviews in this single `customerReviews` array.
 * Fields per review:
 * - id: unique identifier string
 * - customerName: customer's display name
 * - role: optional location or project type (e.g. "Homeowner, Ahmedabad")
 * - rating: star rating from 1 to 5
 * - reviewText: customer's review text
 */
export const customerReviews = [
  // Synced with locale keys under home.reviews.items.<id>
  {
    id: 'rev-1',
    customerName: 'Aarav Singhania',
    role: 'Homeowner, Mumbai',
    rating: 5,
    reviewText:
      'The craftsmanship is absolutely unparalleled. They transformed our bare apartment into a luxurious haven. Every piece of furniture tells a story of dedication and precision.',
  },
  {
    id: 'rev-2',
    customerName: 'Nisha Desai',
    role: 'Interior Designer, Ahmedabad',
    rating: 5,
    reviewText:
      "As a designer, I am extremely particular about finishes and proportions. R.S. Vishwakarma & Company didn't just meet my expectations; they exceeded them. Their bespoke woodwork is world-class.",
  },
  {
    id: 'rev-3',
    customerName: 'Vikram Mehta',
    role: 'Corporate Director, Pune',
    rating: 5,
    reviewText:
      'We hired them for our executive boardrooms. The premium teak tables and custom wall paneling completely elevated the professional ambiance of our workspace. Flawless execution.',
  },
  {
    id: 'rev-4',
    customerName: 'Priya Sharma',
    role: 'Boutique Hotel Owner, Goa',
    rating: 5,
    reviewText:
      'Their attention to detail is what sets them apart. From the magnificent reception desk to the intricate lounge seating, everything was tailored perfectly to our luxury theme.',
  },
  {
    id: 'rev-5',
    customerName: 'Karan Patel',
    role: 'Villa Owner, Chandkheda',
    rating: 5,
    reviewText:
      'From 3D design to our modular kitchen and walk-in wardrobes, the turnkey team delivered on schedule with marine-grade plywood and a spotless PU finish.',
  },
];
