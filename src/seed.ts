import "reflect-metadata";
import { AppDataSource } from "./data-source";
import { Profile } from "./entities/Profile";
import { uuidv7 } from 'uuidv7';
import * as fs from "fs";
import * as path from "path";

async function seed() {
  await AppDataSource.initialize();
  const profileRepo = AppDataSource.getRepository(Profile);

  // Read JSON file
  const jsonPath = path.join(__dirname, "../profiles-2026.json");
  const rawData = fs.readFileSync(jsonPath, "utf-8");
  const profilesData = JSON.parse(rawData);

  let inserted = 0;
  let skipped = 0;

  for (const item of profilesData) {
    // Check if name already exists
    const existing = await profileRepo.findOne({ where: { name: item.name.toLowerCase() } });
    if (existing) {
      skipped++;
      continue;
    }

    const profile = profileRepo.create({
      id: uuidv7(),
      name: item.name.toLowerCase(),
      gender: item.gender,
      gender_probability: item.gender_probability,
      age: item.age,
      age_group: item.age_group,      // should be one of child/teenager/adult/senior
      country_id: item.country_id,
      country_name: item.country_name,
      country_probability: item.country_probability,
      created_at: new Date(item.created_at),
    });
    await profileRepo.save(profile);
    inserted++;
  }

  console.log(`Seeding complete: ${inserted} inserted, ${skipped} skipped (duplicates).`);
  await AppDataSource.destroy();
}

seed().catch(console.error);