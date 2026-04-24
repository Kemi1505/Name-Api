export interface ParsedFilters {
  gender?: string;
  age_group?: string;
  country_id?: string;
  min_age?: number;
  max_age?: number;
  // we ignore probability filters for simplicity
}

export function parseNaturalLanguageQuery(query: string): ParsedFilters {
  const q = query.toLowerCase();
  const filters: ParsedFilters = {};

  // 1. Gender detection
  if (q.includes("male") || q.includes("males") || q.includes("boy") || q.includes("men")) {
    filters.gender = "male";
  } else if (q.includes("female") || q.includes("females") || q.includes("girl") || q.includes("women")) {
    filters.gender = "female";
  }

  // 2. Age group detection (explicit)
  if (q.includes("child") || q.includes("children")) filters.age_group = "child";
  if (q.includes("teenager") || q.includes("teens")) filters.age_group = "teenager";
  if (q.includes("adult") || q.includes("adults")) filters.age_group = "adult";
  if (q.includes("senior") || q.includes("elderly")) filters.age_group = "senior";

  // 3. "young" -> 16-24 (not stored as age_group)
  if (q.includes("young")) {
    filters.min_age = 16;
    filters.max_age = 24;
  }

  // 4. Age range from "above X", "below X", "older than", "younger than"
  const aboveMatch = q.match(/(?:above|over|older than)\s+(\d+)/);
  if (aboveMatch) filters.min_age = parseInt(aboveMatch[1]);

  const belowMatch = q.match(/(?:below|under|younger than)\s+(\d+)/);
  if (belowMatch) filters.max_age = parseInt(belowMatch[1]);

  // 5. Country extraction ("from angola", "in nigeria")
  const countryMatch = q.match(/(?:from|in)\s+([a-z]+)/);
  if (countryMatch) {
    const countryName = countryMatch[1];
    // You need a mapping from common names to ISO codes. Simplified: only handle angola→AO, nigeria→NG, kenya→KE, etc.
    const countryMap: Record<string, string> = {
      angola: "AO", nigeria: "NG", kenya: "KE", ghana: "GH",
      southafrica: "ZA", egypt: "EG", morocco: "MA", usa: "US",
      uk: "GB", canada: "CA"
    };
    if (countryMap[countryName]) {
      filters.country_id = countryMap[countryName];
    }
  }

  // 6. Handle "male and female teenagers above 17"
  // Already covered: gender is set to something, but "male and female" not supported – pick one? We'll ignore both if ambiguous.
  // The spec says "male and female teenagers" – not implementable cleanly. We'll just ignore gender in that case.
  if (q.includes("and") && (q.includes("male") && q.includes("female"))) {
    delete filters.gender; // ambiguous
  }

  // If nothing was detected, throw error
  if (Object.keys(filters).length === 0) {
    throw new Error("Unable to interpret query");
  }

  return filters;
}