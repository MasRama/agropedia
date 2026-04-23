/**
 * ExportController - Agropedia
 *
 * Data export (Excel/Word) and Google Drive backup.
 */
import type { NaraRequest, NaraResponse } from "@core";
import { BaseController, jsonSuccess, jsonError, jsonNotFound, jsonServerError } from "@core";
import { Plant } from "@models";
import Logger from "@services/Logger";
import { PLANT_MESSAGES } from "@config";
import { randomUUID } from "crypto";
import * as fs from "fs";
import * as path from "path";
import * as os from "os";

class ExportController extends BaseController {
  public async exportExcel(req: NaraRequest, res: NaraResponse) {
    this.requireAuth(req);

    try {
      const ExcelJS = await import("exceljs");
      const plants = await Plant.getAllOrdered();

      const workbook = new ExcelJS.default.Workbook();
      workbook.creator = "Agropedia";
      workbook.created = new Date();

      const sheet = workbook.addWorksheet("Data Tanaman");

      sheet.columns = [
        { header: "No", key: "no", width: 5 },
        { header: "Nama Lokal", key: "name_local", width: 20 },
        { header: "Nama Latin", key: "name_latin", width: 25 },
        { header: "Kategori", key: "category", width: 12 },
        { header: "Deskripsi", key: "description", width: 50 },
        { header: "Fun Fact", key: "fun_fact", width: 40 },
        { header: "Lokasi di Sekolah", key: "location_at_school", width: 25 },
        { header: "Status", key: "status", width: 12 },
        { header: "Jumlah Kunjungan", key: "view_count", width: 18 },
        { header: "Slug / URL", key: "slug", width: 30 },
      ];

      const headerRow = sheet.getRow(1);
      headerRow.eachCell((cell) => {
        cell.fill = { type: "pattern", pattern: "solid", fgColor: { argb: "FF15803D" } };
        cell.font = { color: { argb: "FFFFFFFF" }, bold: true };
        cell.alignment = { vertical: "middle", horizontal: "center" };
      });
      headerRow.height = 25;

      plants.forEach((plant, index) => {
        sheet.addRow({
          no: index + 1,
          name_local: plant.name_local,
          name_latin: plant.name_latin,
          category: plant.category,
          description: plant.description,
          fun_fact: plant.fun_fact || "-",
          location_at_school: plant.location_at_school || "-",
          status: plant.status === "published" ? "Published" : "Draft",
          view_count: plant.view_count,
          slug: plant.slug,
        });
      });

      for (let i = 2; i <= plants.length + 1; i++) {
        const row = sheet.getRow(i);
        if (i % 2 === 0) {
          row.eachCell((cell) => {
            cell.fill = { type: "pattern", pattern: "solid", fgColor: { argb: "FFF0FDF4" } };
          });
        }
        row.alignment = { wrapText: true, vertical: "top" };
      }

      const buffer = Buffer.from(await workbook.xlsx.writeBuffer());
      const filename = `agropedia-tanaman-${new Date().toISOString().split("T")[0]}.xlsx`;

      res.header("Content-Type", "application/vnd.openxmlformats-officedocument.spreadsheetml.sheet");
      res.header("Content-Disposition", `attachment; filename="${filename}"`);
      return res.send(buffer);
    } catch (error) {
      Logger.error("Failed to export Excel", error as Error);
      return jsonServerError(res, "Gagal mengekspor data");
    }
  }

  public async exportWord(req: NaraRequest, res: NaraResponse) {
    this.requireAuth(req);
    const id = this.getRequiredParam(req, 'id');

    const plant = await Plant.findById(id);
    if (!plant) {
      return jsonNotFound(res, PLANT_MESSAGES.NOT_FOUND);
    }

    try {
      const docx = await import("docx");
      const { Document, Packer, Paragraph, TextRun, HeadingLevel, AlignmentType } = docx;

      const children: InstanceType<typeof Paragraph>[] = [
        new Paragraph({
          text: "AGROPEDIA - Ensiklopedia Digital Tanaman Sekolah",
          heading: HeadingLevel.HEADING_1,
          alignment: AlignmentType.CENTER,
          spacing: { after: 200 },
        }),
        new Paragraph({
          children: [
            new TextRun({ text: "Nama Tanaman: ", bold: true, size: 24 }),
            new TextRun({ text: plant.name_local, size: 24 }),
          ],
          spacing: { after: 100 },
        }),
        new Paragraph({
          children: [
            new TextRun({ text: "Nama Latin: ", bold: true, size: 22 }),
            new TextRun({ text: plant.name_latin, size: 22, italics: true }),
          ],
          spacing: { after: 100 },
        }),
        new Paragraph({
          children: [
            new TextRun({ text: "Kategori: ", bold: true, size: 22 }),
            new TextRun({ text: plant.category.charAt(0).toUpperCase() + plant.category.slice(1), size: 22 }),
          ],
          spacing: { after: 100 },
        }),
        new Paragraph({
          children: [
            new TextRun({ text: "Lokasi di Sekolah: ", bold: true, size: 22 }),
            new TextRun({ text: plant.location_at_school || "-", size: 22 }),
          ],
          spacing: { after: 200 },
        }),
        new Paragraph({
          text: "Deskripsi",
          heading: HeadingLevel.HEADING_2,
          spacing: { after: 100 },
        }),
        new Paragraph({
          text: plant.description,
          spacing: { after: 200 },
        }),
      ];

      if (plant.fun_fact) {
        children.push(
          new Paragraph({
            text: "Fun Fact",
            heading: HeadingLevel.HEADING_2,
            spacing: { after: 100 },
          }),
          new Paragraph({
            text: plant.fun_fact,
            spacing: { after: 200 },
          }),
        );
      }

      children.push(
        new Paragraph({
          children: [
            new TextRun({ text: `Jumlah Kunjungan: `, bold: true, size: 20, color: "666666" }),
            new TextRun({ text: `${plant.view_count}x`, size: 20, color: "666666" }),
          ],
          spacing: { before: 400 },
        }),
        new Paragraph({
          children: [
            new TextRun({ text: `Diekspor dari Agropedia — ${new Date().toLocaleDateString("id-ID")}`, size: 18, color: "999999" }),
          ],
        }),
      );

      const doc = new Document({
        sections: [{ children }],
      });

      const buffer = await Packer.toBuffer(doc);
      const filename = `agropedia-${plant.slug}-${new Date().toISOString().split("T")[0]}.docx`;

      res.header("Content-Type", "application/vnd.openxmlformats-officedocument.wordprocessingml.document");
      res.header("Content-Disposition", `attachment; filename="${filename}"`);
      return res.send(buffer);
    } catch (error) {
      Logger.error("Failed to export Word", error as Error);
      return jsonServerError(res, "Gagal mengekspor dokumen");
    }
  }

  public async backupDrive(req: NaraRequest, res: NaraResponse) {
    this.requireAuth(req);

    try {
      const ExcelJS = await import("exceljs");
      const { google } = await import("googleapis");

      const plants = await Plant.getAllOrdered();

      const workbook = new ExcelJS.default.Workbook();
      workbook.creator = "Agropedia";
      const sheet = workbook.addWorksheet("Data Tanaman");

      sheet.columns = [
        { header: "Nama Lokal", key: "name_local", width: 20 },
        { header: "Nama Latin", key: "name_latin", width: 25 },
        { header: "Kategori", key: "category", width: 12 },
        { header: "Deskripsi", key: "description", width: 50 },
        { header: "Fun Fact", key: "fun_fact", width: 40 },
        { header: "Lokasi", key: "location_at_school", width: 25 },
        { header: "Status", key: "status", width: 12 },
        { header: "Kunjungan", key: "view_count", width: 12 },
      ];

      plants.forEach((plant) => {
        sheet.addRow({
          name_local: plant.name_local,
          name_latin: plant.name_latin,
          category: plant.category,
          description: plant.description,
          fun_fact: plant.fun_fact || "",
          location_at_school: plant.location_at_school || "",
          status: plant.status,
          view_count: plant.view_count,
        });
      });

      const tmpFile = path.join(os.tmpdir(), `agropedia-backup-${randomUUID()}.xlsx`);
      await workbook.xlsx.writeFile(tmpFile);

      const keyFilePath = process.env.GOOGLE_SERVICE_ACCOUNT_KEY;
      const folderId = process.env.GOOGLE_DRIVE_FOLDER_ID;

      if (!keyFilePath) {
        fs.unlinkSync(tmpFile);
        return jsonError(res, "Google Drive belum dikonfigurasi (GOOGLE_SERVICE_ACCOUNT_KEY tidak ditemukan)", 400);
      }

      const auth = new google.auth.GoogleAuth({
        keyFile: keyFilePath,
        scopes: ["https://www.googleapis.com/auth/drive"],
      });

      const drive = google.drive({ version: "v3", auth });

      const filename = `agropedia-backup-${new Date().toISOString().split("T")[0]}.xlsx`;
      const response = await drive.files.create({
        requestBody: {
          name: filename,
          mimeType: "application/vnd.openxmlformats-officedocument.spreadsheetml.sheet",
          ...(folderId ? { parents: [folderId] } : {}),
        },
        media: {
          mimeType: "application/vnd.openxmlformats-officedocument.spreadsheetml.sheet",
          body: fs.createReadStream(tmpFile),
        },
      });

      fs.unlinkSync(tmpFile);

      return jsonSuccess(res, PLANT_MESSAGES.BACKUP_SUCCESS, {
        fileId: response.data.id,
        fileName: filename,
        link: `https://drive.google.com/file/d/${response.data.id}`,
      });
    } catch (error) {
      Logger.error("Failed to backup to Drive", error as Error);
      return jsonServerError(res, "Gagal melakukan backup ke Google Drive");
    }
  }
}

export default new ExportController();
