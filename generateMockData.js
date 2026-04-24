const fs = require('fs');

// Expanded lists – each with 50+ entries
const maleNames = [
  'James', 'John', 'Robert', 'Michael', 'William', 'David', 'Richard', 'Joseph', 'Thomas', 'Charles',
  'Christopher', 'Daniel', 'Matthew', 'Anthony', 'Donald', 'Mark', 'Paul', 'Steven', 'Andrew', 'Kenneth',
  'Joshua', 'Kevin', 'Brian', 'George', 'Edward', 'Ronald', 'Timothy', 'Jason', 'Jeffrey', 'Ryan',
  'Jacob', 'Gary', 'Nicholas', 'Eric', 'Jonathan', 'Stephen', 'Larry', 'Justin', 'Scott', 'Brandon',
  'Frank', 'Benjamin', 'Gregory', 'Samuel', 'Raymond', 'Patrick', 'Alexander', 'Jack', 'Dennis', 'Jerry'
];
const femaleNames = [
  'Mary', 'Patricia', 'Jennifer', 'Linda', 'Elizabeth', 'Barbara', 'Susan', 'Jessica', 'Sarah', 'Karen',
  'Nancy', 'Margaret', 'Lisa', 'Betty', 'Dorothy', 'Sandra', 'Ashley', 'Kimberly', 'Donna', 'Emily',
  'Michelle', 'Carol', 'Amanda', 'Melissa', 'Deborah', 'Stephanie', 'Rebecca', 'Laura', 'Sharon', 'Cynthia',
  'Kathleen', 'Amy', 'Shirley', 'Angela', 'Helen', 'Anna', 'Brenda', 'Pamela', 'Nicole', 'Emma',
  'Samantha', 'Katherine', 'Christine', 'Debra', 'Rachel', 'Carolyn', 'Janet', 'Maria', 'Heather', 'Diane'
];
const lastNames = [
  'Smith', 'Johnson', 'Williams', 'Brown', 'Jones', 'Garcia', 'Miller', 'Davis', 'Rodriguez', 'Martinez',
  'Wilson', 'Anderson', 'Taylor', 'Thomas', 'Moore', 'Jackson', 'Martin', 'Lee', 'White', 'Harris',
  'Clark', 'Lewis', 'Walker', 'Hall', 'Allen', 'Young', 'King', 'Wright', 'Scott', 'Green',
  'Baker', 'Adams', 'Nelson', 'Hill', 'Ramirez', 'Campbell', 'Mitchell', 'Roberts', 'Carter', 'Phillips',
  'Evans', 'Turner', 'Torres', 'Parker', 'Collins', 'Edwards', 'Stewart', 'Flores', 'Morris', 'Nguyen'
];

function getRandomItem(arr) {
  return arr[Math.floor(Math.random() * arr.length)];
}

function randomAge() {
  return Math.floor(Math.random() * 80) + 1;
}

function getAgeGroup(age) {
  if (age <= 12) return 'child';
  if (age <= 19) return 'teenager';
  if (age <= 59) return 'adult';
  return 'senior';
}

function randomProbability() {
  return parseFloat((Math.random() * 0.3 + 0.6).toFixed(2));
}

const countries = [
  { id: 'NG', name: 'Nigeria', prob: 0.85 },
  { id: 'GH', name: 'Ghana', prob: 0.78 },
  { id: 'KE', name: 'Kenya', prob: 0.82 },
  { id: 'ZA', name: 'South Africa', prob: 0.88 },
  { id: 'US', name: 'United States', prob: 0.92 },
  { id: 'GB', name: 'United Kingdom', prob: 0.89 },
  { id: 'CA', name: 'Canada', prob: 0.87 },
  { id: 'AU', name: 'Australia', prob: 0.86 },
  { id: 'IN', name: 'India', prob: 0.91 },
  { id: 'BR', name: 'Brazil', prob: 0.83 },
  { id: 'FR', name: 'France', prob: 0.84 },
  { id: 'DE', name: 'Germany', prob: 0.88 },
  { id: 'JP', name: 'Japan', prob: 0.90 },
  { id: 'CN', name: 'China', prob: 0.93 },
  { id: 'MX', name: 'Mexico', prob: 0.81 },
];

const profiles = [];
const usedNames = new Set();

// Now we have 50 male + 50 female = 100 first names, and 50 last names → 5000 unique combos.
// More than enough for 2026 profiles.

for (let i = 0; i < 2026; i++) {
  let name;
  let gender;
  do {
    gender = Math.random() > 0.5 ? 'male' : 'female';
    const firstName = gender === 'male' ? getRandomItem(maleNames) : getRandomItem(femaleNames);
    const lastName = getRandomItem(lastNames);
    name = `${firstName} ${lastName}`.toLowerCase();
  } while (usedNames.has(name));
  usedNames.add(name);

  const age = randomAge();
  const age_group = getAgeGroup(age);
  const country = getRandomItem(countries);
  const gender_probability = randomProbability();
  const country_probability = country.prob * (0.8 + Math.random() * 0.2);

  profiles.push({
    name,
    gender,
    gender_probability,
    age,
    age_group,
    country_id: country.id,
    country_name: country.name,
    country_probability: parseFloat(country_probability.toFixed(2)),
    created_at: new Date(Date.now() - Math.random() * 30 * 24 * 60 * 60 * 1000).toISOString(),
  });

  // Optional: progress log every 500 iterations
  if ((i + 1) % 500 === 0) console.log(`Generated ${i + 1} profiles...`);
}

fs.writeFileSync('profiles-2026.json', JSON.stringify(profiles, null, 2));
console.log('Done! Generated 2026 unique profiles in profiles-2026.json');