import axios from "axios";

interface GenderizeResponse {
  name: string;
  gender: string | null;
  probability: number;
  count: number;
}

interface AgifyResponse {
  name: string;
  age: number | null;
  count: number;
}

interface NationalizeResponse {
  name: string;
  country: Array<{ country_id: string; probability: number }>;
}

async function fetchGender(name: string) {
  const response = await axios.get<GenderizeResponse>(`https://api.genderize.io?name=${name}`);
  if (!response.data.gender || response.data.count === 0) {
    throw new Error("Genderize returned an invalid response");
  }
  return {
    gender: response.data.gender,
    gender_probability: response.data.probability,
  };
}

async function fetchAge(name: string) {
  const response = await axios.get<AgifyResponse>(
    `https://api.agify.io?name=${name}`,
    { timeout: 5000 }
  );
  const data = response.data;
  if (data.age === null || data.age === undefined) {
    throw new Error("Agify returned an invalid response");
  }
  return { age: data.age };
}

async function fetchNationality(name: string) {
  const response = await axios.get<NationalizeResponse>(
    `https://api.nationalize.io?name=${name}`,
    { timeout: 5000 }
  );
  const data = response.data;
  if (!data.country || data.country.length === 0) {
    throw new Error("Nationalize returned an invalid response");
  }
  const topCountry = data.country[0];
  return {
    country_id: topCountry.country_id,
    country_probability: topCountry.probability,
  };
}

export function getAgeGroup(age: number): string {
  if (age >= 0 && age <= 12) return "child";
  if (age >= 13 && age <= 19) return "teenager";
  if (age >= 20 && age <= 59) return "adult";
  return "senior";
}

export async function enrichName(name: string) {
  const [genderData, ageData, nationalityData] = await Promise.all([
    fetchGender(name),
    fetchAge(name),
    fetchNationality(name),
  ]);

  const ageGroup = getAgeGroup(ageData.age);

  return {
    name,
    gender: genderData.gender,
    gender_probability: genderData.gender_probability,
    age: ageData.age,
    age_group: ageGroup,
    country_id: nationalityData.country_id,
    country_probability: nationalityData.country_probability,
  };
}