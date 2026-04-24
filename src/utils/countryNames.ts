const countryNameMap: Record<string, string> = {
  NG: "Nigeria",
  GH: "Ghana",
  KE: "Kenya",
  ZA: "South Africa",
  US: "United States",
  GB: "United Kingdom",
  CA: "Canada",
  AU: "Australia",
  IN: "India",
};

export function getCountryName(countryId: string): string {
  return countryNameMap[countryId] || countryId;
}