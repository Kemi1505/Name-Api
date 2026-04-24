import { Repository } from "typeorm";
import { Profile } from "../entities/Profile";
import { enrichName } from "./apiClient";
import { uuidv7 } from 'uuidv7';
import { getCountryName } from "../utils/countryNames";

export class ProfileService {
  constructor(private profileRepo: Repository<Profile>) {}

  async createOrGetProfile(name: string): Promise<{ profile: Profile; isNew: boolean }> {
    const trimmedName = name.trim().toLowerCase();

    // Check existing
    const existing = await this.profileRepo.findOne({ where: { name: trimmedName } });
    if (existing) {
      return { profile: existing, isNew: false };
    }

    // Call external APIs
    const enrichedData = await enrichName(trimmedName);

    // Create new profile entity (without sample_size, with country_name)
    const newProfile = this.profileRepo.create({
      id: uuidv7(),
      name: trimmedName,
      gender: enrichedData.gender,
      gender_probability: enrichedData.gender_probability,
      age: enrichedData.age,
      age_group: enrichedData.age_group,
      country_id: enrichedData.country_id,
      country_name: getCountryName(enrichedData.country_id),
      country_probability: enrichedData.country_probability,
    });

    const savedProfile = await this.profileRepo.save(newProfile);
    return { profile: savedProfile, isNew: true };
  }

  async getProfileById(id: string): Promise<Profile | null> {
    return this.profileRepo.findOne({ where: { id } });
  }

  async getAllProfiles(filters: {
    gender?: string;
    country_id?: string;
    age_group?: string;
  }): Promise<Profile[]> {
    const query = this.profileRepo.createQueryBuilder("profile");

    if (filters.gender) {
      query.andWhere("LOWER(profile.gender) = LOWER(:gender)", { gender: filters.gender });
    }
    if (filters.country_id) {
      query.andWhere("LOWER(profile.country_id) = LOWER(:country_id)", { country_id: filters.country_id });
    }
    if (filters.age_group) {
      query.andWhere("LOWER(profile.age_group) = LOWER(:age_group)", { age_group: filters.age_group });
    }

    // Select only required fields for list response
    query.select([
      "profile.id",
      "profile.name",
      "profile.gender",
      "profile.age",
      "profile.age_group",
      "profile.country_id",
    ]);

    return query.getMany();
  }

  async deleteProfile(id: string): Promise<boolean> {
    const profile = await this.profileRepo.findOne({ where: { id } });
    if (!profile) return false;
    await this.profileRepo.delete(id);
    return true;
  }
}