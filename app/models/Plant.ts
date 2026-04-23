/**
 * Plant Model - Agropedia
 *
 * Handles plant-related database operations.
 */
import { BaseModel, BaseRecord } from "./BaseModel";

export type PlantCategory = 'obat' | 'hias' | 'pangan';
export type PlantStatus = 'draft' | 'published';

export interface PlantRecord extends BaseRecord {
  id: string;
  name_local: string;
  name_latin: string;
  slug: string;
  category: PlantCategory;
  description: string;
  fun_fact: string | null;
  location_at_school: string | null;
  image: string | null;
  status: PlantStatus;
  validated_source: boolean;
  validated_language: boolean;
  validated_photo: boolean;
  view_count: number;
  user_id: string;
  created_at: number;
  updated_at: number;
}

export interface CreatePlantData {
  id: string;
  name_local: string;
  name_latin: string;
  slug: string;
  category: PlantCategory;
  description: string;
  fun_fact?: string | null;
  location_at_school?: string | null;
  image?: string | null;
  status?: PlantStatus;
  validated_source?: boolean;
  validated_language?: boolean;
  validated_photo?: boolean;
  user_id: string;
}

export interface UpdatePlantData {
  name_local?: string;
  name_latin?: string;
  slug?: string;
  category?: PlantCategory;
  description?: string;
  fun_fact?: string | null;
  location_at_school?: string | null;
  image?: string | null;
  status?: PlantStatus;
  validated_source?: boolean;
  validated_language?: boolean;
  validated_photo?: boolean;
}

class PlantModel extends BaseModel<PlantRecord> {
  protected tableName = "plants";

  async findBySlug(slug: string): Promise<PlantRecord | undefined> {
    return this.query().where("slug", slug).first();
  }

  async slugExists(slug: string, excludeId?: string): Promise<boolean> {
    let query = this.query().where("slug", slug);
    if (excludeId) {
      query = query.whereNot("id", excludeId);
    }
    const plant = await query.first();
    return !!plant;
  }

  async getPublished(): Promise<PlantRecord[]> {
    return this.query().where("status", "published").orderBy("name_local", "asc");
  }

  async incrementViewCount(id: string): Promise<void> {
    await this.query().where("id", id).increment("view_count", 1);
  }

  async getTopByViews(limit = 5): Promise<PlantRecord[]> {
    return this.query()
      .where("status", "published")
      .orderBy("view_count", "desc")
      .limit(limit);
  }

  async countByStatus(status: PlantStatus): Promise<number> {
    const result = await this.query().where("status", status).count("id as count").first();
    return Number((result as Record<string, unknown>)?.count ?? 0);
  }

  async getRecent(limit = 5): Promise<PlantRecord[]> {
    return this.query().orderBy("created_at", "desc").limit(limit);
  }

  async getAllOrdered(): Promise<PlantRecord[]> {
    return this.query().orderBy("name_local", "asc");
  }

  buildSearchQuery(search?: string, category?: string, status?: string) {
    let query = this.query().orderBy("created_at", "desc");

    if (search) {
      const sanitized = search.replace(/[%_]/g, '');
      const pattern = `%${sanitized}%`;
      query = query.where(function () {
        this.where('name_local', 'like', pattern)
          .orWhere('name_latin', 'like', pattern)
          .orWhere('location_at_school', 'like', pattern);
      });
    }

    if (category && category !== 'all') {
      query = query.where('category', category);
    }

    if (status && status !== 'all') {
      query = query.where('status', status);
    }

    return query;
  }

  buildPublicQuery(search?: string, category?: string) {
    let query = this.query().where('status', 'published').orderBy("name_local", "asc");

    if (search) {
      const sanitized = search.replace(/[%_]/g, '');
      const pattern = `%${sanitized}%`;
      query = query.where(function () {
        this.where('name_local', 'like', pattern)
          .orWhere('name_latin', 'like', pattern);
      });
    }

    if (category && category !== 'all') {
      query = query.where('category', category);
    }

    return query;
  }

  static generateSlug(nameLatin: string): string {
    return nameLatin
      .toLowerCase()
      .trim()
      .replace(/[^a-z0-9\s-]/g, '')
      .replace(/\s+/g, '-')
      .replace(/-+/g, '-');
  }
}

export const Plant = new PlantModel();
export { PlantModel };
export default Plant;
