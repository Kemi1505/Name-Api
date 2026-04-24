import "reflect-metadata";
import express, { Request, Response } from "express";
import cors from "cors";
import { AppDataSource } from "./data-source";
import { Profile } from "./entities/Profile";
import { ProfileService } from "./services/profileService";
import { parseNaturalLanguageQuery } from "./services/nlpParser";

const app = express();
const PORT = process.env.PORT || 3000;

// Middleware
app.use(cors({ origin: "*" }));
app.use(express.json());

let profileService: ProfileService;

const allowedParams = new Set([
  'gender', 'age_group', 'country_id',
  'min_age', 'max_age',
  'min_gender_probability', 'min_country_probability',
  'sort_by', 'order',
  'page', 'limit'
]);

// Initialize database connection
AppDataSource.initialize()
  .then(() => {
    console.log("PostgreSQL connected");
    const profileRepo = AppDataSource.getRepository(Profile);
    profileService = new ProfileService(profileRepo);

    // Start server only after DB is ready
    app.listen(PORT, () => {
      console.log(`Server running on port ${PORT}`);
    });
  })
  .catch((error) => {
    console.error("Database connection error:", error);
    process.exit(1);
  });

// ---------- Routes ----------

// GET /api/profiles/search
app.get("/api/profiles/search", async (req: Request, res: Response) => {
  try {
    const { q, page, limit } = req.query;
    if (!q || typeof q !== "string") {
      return res.status(400).json({ status: "error", message: "Missing or empty query parameter 'q'" });
    }

    // Parse natural language
    let filters;
    try {
      filters = parseNaturalLanguageQuery(q);
    } catch (err: any) {
      return res.status(400).json({ status: "error", message: err.message });
    }

    // Pagination
    const pageNum = Math.max(1, parseInt(page as string) || 1);
    let limitNum = Math.min(50, parseInt(limit as string) || 10);
    if (isNaN(limitNum)) limitNum = 10;

    // Build query
    const queryBuilder = AppDataSource.getRepository(Profile).createQueryBuilder("profile");

    if (filters.gender) queryBuilder.andWhere("profile.gender = :gender", { gender: filters.gender });
    if (filters.age_group) queryBuilder.andWhere("profile.age_group = :age_group", { age_group: filters.age_group });
    if (filters.country_id) queryBuilder.andWhere("profile.country_id = :country_id", { country_id: filters.country_id });
    if (filters.min_age) queryBuilder.andWhere("profile.age >= :min_age", { min_age: filters.min_age });
    if (filters.max_age) queryBuilder.andWhere("profile.age <= :max_age", { max_age: filters.max_age });

    const [data, total] = await queryBuilder
      .skip((pageNum - 1) * limitNum)
      .take(limitNum)
      .getManyAndCount();

    res.status(200).json({
      status: "success",
      page: pageNum,
      limit: limitNum,
      total,
      data,
    });
  } catch (error) {
    console.error(error);
    res.status(500).json({ status: "error", message: "Internal server error" });
  }
});

// POST /api/profiles
app.post("/api/profiles", async (req: Request, res: Response) => {
  try {
    const { name } = req.body;

    if (!name || typeof name !== "string" || name.trim() === "") {
      return res.status(400).json({
        status: "error",
        message: "Missing or empty name",
      });
    }

    let result;
    try {
      result = await profileService.createOrGetProfile(name);
    } catch (apiError: any) {
      const errMsg = apiError.message;
      if (errMsg.includes("Genderize")) {
        return res.status(502).json({ status: "error", message: "Genderize returned an invalid response" });
      } else if (errMsg.includes("Agify")) {
        return res.status(502).json({ status: "error", message: "Agify returned an invalid response" });
      } else if (errMsg.includes("Nationalize")) {
        return res.status(502).json({ status: "error", message: "Nationalize returned an invalid response" });
      }
      return res.status(502).json({ status: "error", message: "External API error" });
    }

    const statusCode = result.isNew ? 201 : 200;
    const responseBody: any = {
      status: "success",
      data: result.profile,
    };
    if (!result.isNew) {
      responseBody.message = "Profile already exists";
    }

    res.status(statusCode).json(responseBody);
  } catch (error) {
    console.error(error);
    res.status(500).json({ status: "error", message: "Internal server error" });
  }
});

// GET /api/profiles/:id
app.get("/api/profiles/:id", async (req: Request, res: Response) => {
  try {
    const id  = req.params.id as string;
    const profile = await profileService.getProfileById(id);

    if (!profile) {
      return res.status(404).json({ status: "error", message: "Profile not found" });
    }

    res.status(200).json({ status: "success", data: profile });
  } catch (error) {
    console.error(error);
    res.status(500).json({ status: "error", message: "Internal server error" });
  }
});

// GET /api/profiles
app.get("/api/profiles", async (req: Request, res: Response) => {
  try {
    // Validate query parameters
    const receivedParams = Object.keys(req.query);
    const invalidParams = receivedParams.filter(p => !allowedParams.has(p));
    if (invalidParams.length > 0) {
      return res.status(422).json({
        status: "error",
        message: "Invalid query parameters"
      });}
    // 1. Extract and validate query parameters
    const {
      gender, age_group, country_id,
      min_age, max_age,
      min_gender_probability, min_country_probability,
      sort_by, order,
      page, limit
    } = req.query;

    const pageNum = Math.max(1, parseInt(page as string) || 1);
    let limitNum = Math.min(50, parseInt(limit as string) || 10);
    if (isNaN(limitNum)) limitNum = 10;

    const sortBy = (sort_by === "age" || sort_by === "created_at" || sort_by === "gender_probability") 
      ? sort_by : "created_at";
    const sortOrder = (order === "asc" || order === "desc") ? order : "desc";

    // 2. Build query using QueryBuilder
    const queryBuilder = AppDataSource.getRepository(Profile)
      .createQueryBuilder("profile");

    // Applied filters
    if (gender) queryBuilder.andWhere("LOWER(profile.gender) = LOWER(:gender)", { gender });
    if (age_group) queryBuilder.andWhere("LOWER(profile.age_group) = LOWER(:age_group)", { age_group });
    if (country_id) queryBuilder.andWhere("LOWER(profile.country_id) = LOWER(:country_id)", { country_id });
    if (min_age) queryBuilder.andWhere("profile.age >= :min_age", { min_age: parseInt(min_age as string) });
    if (max_age) queryBuilder.andWhere("profile.age <= :max_age", { max_age: parseInt(max_age as string) });
    if (min_gender_probability) queryBuilder.andWhere("profile.gender_probability >= :min_gp", { min_gp: parseFloat(min_gender_probability as string) });
    if (min_country_probability) queryBuilder.andWhere("profile.country_probability >= :min_cp", { min_cp: parseFloat(min_country_probability as string) });

    // 3. Sorting & Pagination
    const [profiles, total] = await queryBuilder
      .orderBy(`profile.${sortBy}`, sortOrder.toUpperCase() as "ASC" | "DESC")
      .skip((pageNum - 1) * limitNum)
      .take(limitNum)
      .getManyAndCount();

    // 4. Response matches spec (no probability fields in list, but spec shows them? Wait, spec includes gender_probability etc. Keep as is)
    res.status(200).json({
      status: "success",
      page: pageNum,
      limit: limitNum,
      total,
      data: profiles,
    });
  } catch (error) {
    console.error(error);
    res.status(500).json({ status: "error", message: "Internal server error" });
  }
});



// DELETE /api/profiles/:id
app.delete("/api/profiles/:id", async (req: Request, res: Response) => {
  try {
    const id = req.params.id as string;
    const deleted = await profileService.deleteProfile(id);

    if (!deleted) {
      return res.status(404).json({ status: "error", message: "Profile not found" });
    }

    res.status(204).send();
  } catch (error) {
    console.error(error);
    res.status(500).json({ status: "error", message: "Internal server error" });
  }
});

// 404 handler
app.use((req: Request, res: Response) => {
  res.status(404).json({ status: "error", message: "Endpoint not found" });
});

// Global error handler
app.use((err: any, req: Request, res: Response, next: any) => {
  console.error(err);
  res.status(500).json({ status: "error", message: "Internal server error" });
});