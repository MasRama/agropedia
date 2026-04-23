/**
 * PlantController - Agropedia
 *
 * Public encyclopedia (Inertia), admin CRUD (JSON), and QR code generation.
 */
import type { NaraRequest, NaraResponse } from "@core";
import {
  BaseController,
  jsonSuccess,
  jsonCreated,
  jsonError,
  jsonPaginated,
  jsonServerError,
  jsonNotFound,
} from "@core";
import { Plant, PlantRecord } from "@models";
import { paginate, parsePaginationQuery } from "@services/Paginator";
import Logger from "@services/Logger";
import Storage from "@services/Storage";
import { randomUUID } from "crypto";
import { PLANT, PLANT_MESSAGES, getEnv } from "@config";
import QRCode from "qrcode";

type UploadSuccessResult = { ok: true; path: string; url: string };
type UploadErrorResult = { ok: false; message: string; status: number };
type UploadResult = UploadSuccessResult | UploadErrorResult;

const ALLOWED_IMAGE_MIMES = ['image/jpeg', 'image/png', 'image/webp'];
const MAX_IMAGE_SIZE = 5 * 1024 * 1024;

function generateSlug(nameLatin: string): string {
  return nameLatin
    .toLowerCase()
    .trim()
    .replace(/[^a-z0-9\s-]/g, '')
    .replace(/\s+/g, '-')
    .replace(/-+/g, '-');
}

class PlantController extends BaseController {
  public async catalogPage(req: NaraRequest, res: NaraResponse) {
    this.requireInertia(res);
    return res.inertia("encyclopedia/Index");
  }

  public async detailPage(req: NaraRequest, res: NaraResponse) {
    const slug = this.getRequiredParam(req, 'slug');
    const plant = await Plant.findBySlug(slug);

    if (!plant || plant.status !== 'published') {
      this.requireInertia(res);
      return res.inertia("encyclopedia/NotFound");
    }

    Plant.incrementViewCount(plant.id).catch(() => {});

    this.requireInertia(res);
    return res.inertia("encyclopedia/Show", { plant: plant as unknown as Record<string, unknown> });
  }

  public async publicIndex(req: NaraRequest, res: NaraResponse) {
    const { page, limit } = parsePaginationQuery(req.query);
    const search = (req.query.search as string) || "";
    const category = (req.query.category as string) || "all";

    const query = Plant.buildPublicQuery(search, category);
    const result = await paginate<PlantRecord>(query, { page, limit: limit || 12 });

    return jsonPaginated(res, "OK", result.data, result.meta);
  }

  public async page(req: NaraRequest, res: NaraResponse) {
    this.requireInertia(res);
    return res.inertia("admin/plants/Index");
  }

  public async createPage(req: NaraRequest, res: NaraResponse) {
    this.requireInertia(res);
    return res.inertia("admin/plants/Form", { mode: "create" });
  }

  public async editPage(req: NaraRequest, res: NaraResponse) {
    const id = this.getRequiredParam(req, 'id');
    const plant = await Plant.findById(id);
    if (!plant) {
      this.requireInertia(res);
      return res.inertia("admin/plants/Index");
    }
    this.requireInertia(res);
    return res.inertia("admin/plants/Form", { mode: "edit", plant: plant as unknown as Record<string, unknown> });
  }

  public async index(req: NaraRequest, res: NaraResponse) {
    const { page, limit } = parsePaginationQuery(req.query);
    const search = (req.query.search as string) || "";
    const category = (req.query.category as string) || "all";
    const status = (req.query.status as string) || "all";

    const query = Plant.buildSearchQuery(search, category, status);
    const result = await paginate<PlantRecord>(query, { page, limit });

    return jsonPaginated(res, "OK", result.data, result.meta);
  }

  public async store(req: NaraRequest, res: NaraResponse) {
    this.requireAuth(req);

    try {
      const body = (await req.json()) as Record<string, unknown>;

      const nameLatin = String(body.name_latin || '').trim();
      if (!nameLatin) {
        return jsonError(res, "Nama latin wajib diisi", 422);
      }

      let slug = generateSlug(nameLatin);
      const originalSlug = slug;
      let counter = 1;
      while (await Plant.slugExists(slug)) {
        slug = `${originalSlug}-${counter++}`;
      }

      const plant = await Plant.create({
        id: randomUUID(),
        name_local: String(body.name_local || '').trim(),
        name_latin: nameLatin,
        slug,
        category: body.category as PlantRecord['category'],
        description: String(body.description || '').trim(),
        fun_fact: body.fun_fact ? String(body.fun_fact).trim() : null,
        location_at_school: body.location_at_school ? String(body.location_at_school).trim() : null,
        image: body.image ? String(body.image) : null,
        status: (body.status as PlantRecord['status']) || 'draft',
        validated_source: Boolean(body.validated_source),
        validated_language: Boolean(body.validated_language),
        validated_photo: Boolean(body.validated_photo),
        view_count: 0,
        user_id: req.user.id,
      });

      return jsonCreated(res, PLANT_MESSAGES.CREATED, plant);
    } catch (error) {
      Logger.error('Failed to create plant', error as Error);
      return jsonServerError(res, "Gagal menyimpan tanaman");
    }
  }

  public async update(req: NaraRequest, res: NaraResponse) {
    this.requireAuth(req);
    const id = this.getRequiredParam(req, 'id');

    const existing = await Plant.findById(id);
    if (!existing) {
      return jsonNotFound(res, PLANT_MESSAGES.NOT_FOUND);
    }

    try {
      const body = (await req.json()) as Record<string, unknown>;
      const payload: Record<string, unknown> = {};

      if (body.name_local !== undefined) payload.name_local = String(body.name_local).trim();

      if (body.name_latin !== undefined) {
        const newLatin = String(body.name_latin).trim();
        payload.name_latin = newLatin;
        if (newLatin !== existing.name_latin) {
          let slug = generateSlug(newLatin);
          const originalSlug = slug;
          let counter = 1;
          while (await Plant.slugExists(slug, id)) {
            slug = `${originalSlug}-${counter++}`;
          }
          payload.slug = slug;
        }
      }

      if (body.category !== undefined) payload.category = body.category;
      if (body.description !== undefined) payload.description = String(body.description).trim();
      if (body.fun_fact !== undefined) payload.fun_fact = body.fun_fact ? String(body.fun_fact).trim() : null;
      if (body.location_at_school !== undefined) payload.location_at_school = body.location_at_school ? String(body.location_at_school).trim() : null;
      if (body.image !== undefined) payload.image = body.image;
      if (body.status !== undefined) payload.status = body.status;
      if (body.validated_source !== undefined) payload.validated_source = Boolean(body.validated_source);
      if (body.validated_language !== undefined) payload.validated_language = Boolean(body.validated_language);
      if (body.validated_photo !== undefined) payload.validated_photo = Boolean(body.validated_photo);

      const updated = await Plant.update(id, payload);
      return jsonSuccess(res, PLANT_MESSAGES.UPDATED, updated);
    } catch (error) {
      Logger.error('Failed to update plant', error as Error);
      return jsonServerError(res, "Gagal mengupdate tanaman");
    }
  }

  public async destroy(req: NaraRequest, res: NaraResponse) {
    this.requireAuth(req);
    const id = this.getRequiredParam(req, 'id');

    const plant = await Plant.findById(id);
    if (!plant) {
      return jsonNotFound(res, PLANT_MESSAGES.NOT_FOUND);
    }

    if (plant.image) {
      try {
        await Storage.delete(plant.image);
      } catch {
        Logger.warn('Failed to delete plant image', { plantId: id, image: plant.image });
      }
    }

    await Plant.delete(id);
    return jsonSuccess(res, PLANT_MESSAGES.DELETED);
  }

  public async qrCode(req: NaraRequest, res: NaraResponse) {
    const id = this.getRequiredParam(req, 'id');
    const plant = await Plant.findById(id);

    if (!plant) {
      return jsonNotFound(res, PLANT_MESSAGES.NOT_FOUND);
    }

    const env = getEnv();
    const url = `${env.APP_URL}/plants/${plant.slug}`;

    try {
      const qrDataUrl = await QRCode.toDataURL(url, {
        width: PLANT.QR_SIZE,
        margin: 2,
        color: {
          dark: '#14532D',
          light: '#FFFFFF',
        },
      });

      return jsonSuccess(res, "QR code generated", {
        qrDataUrl,
        plantUrl: url,
        slug: plant.slug,
        name: plant.name_local,
      });
    } catch (error) {
      Logger.error('Failed to generate QR code', error as Error);
      return jsonServerError(res, "Gagal membuat QR code");
    }
  }

  public async uploadImage(req: NaraRequest, res: NaraResponse) {
    this.requireAuth(req);

    let uploadResult: UploadResult | null = null;
    let fileProcessed = false;
    let fileProcessingPromise: Promise<void> | null = null;

    try {
      await req.multipart((field: any) => {
        if (field.file && !fileProcessed) {
          fileProcessed = true;

          if (!ALLOWED_IMAGE_MIMES.includes(field.mime_type)) {
            uploadResult = {
              ok: false,
              message: "Format gambar tidak didukung. Gunakan JPG, PNG, atau WebP",
              status: 422,
            };
            return;
          }

          const ext = (field.mime_type as string).split('/')[1] === 'jpeg' ? 'jpg' : (field.mime_type as string).split('/')[1];
          const id = randomUUID();

          fileProcessingPromise = new Promise<void>((resolve, reject) => {
            const chunks: Buffer[] = [];
            const readable = field.file.stream;
            let totalBytes = 0;

            readable.on('data', (chunk: Buffer) => {
              totalBytes += chunk.length;
              if (totalBytes > MAX_IMAGE_SIZE) {
                readable.destroy(new Error('FILE_TOO_LARGE'));
                return;
              }
              chunks.push(chunk);
            });

            readable.on('error', (error: Error) => {
              if (error.message === 'FILE_TOO_LARGE') {
                uploadResult = {
                  ok: false,
                  message: 'Ukuran gambar maksimal 5MB',
                  status: 413,
                };
                return resolve();
              }
              reject(error);
            });

            readable.on('end', async () => {
              try {
                const buffer = Buffer.concat(chunks);
                const stored = await Storage.put(buffer, {
                  directory: PLANT.IMAGE_DIR,
                  name: id,
                  extension: ext,
                });
                uploadResult = { ok: true, path: stored.path, url: stored.url };
                resolve();
              } catch (err) {
                reject(err);
              }
            });
          });
        }
      });

      if (fileProcessingPromise) {
        await fileProcessingPromise;
      }

      if (!fileProcessed) {
        return jsonError(res, "File gambar tidak ditemukan", 422);
      }

      if (!uploadResult) {
        return jsonServerError(res, "Gagal mengupload gambar");
      }

      const result = uploadResult as UploadResult;
      if (!result.ok) {
        return jsonError(res, result.message, result.status);
      }

      return jsonSuccess(res, "Gambar berhasil diupload", { path: result.path, url: result.url });
    } catch (error) {
      Logger.error('Failed to upload plant image', error as Error);
      return jsonServerError(res, "Gagal mengupload gambar");
    }
  }
}

export default new PlantController();
