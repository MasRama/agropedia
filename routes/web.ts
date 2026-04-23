/**
 * Web Routes — Agropedia
 *
 * Ensiklopedia Digital Tanaman Sekolah
 */
import { createRouter } from "@core";
import AuthController from "@controllers/AuthController";
import UserController from "@controllers/UserController";
import OAuthController from "@controllers/OAuthController";
import AssetController from "@controllers/AssetController";
import PlantController from "@controllers/PlantController";
import DashboardController from "@controllers/DashboardController";
import ExportController from "@controllers/ExportController";
import Auth from "@middlewares/auth";
import { strictRateLimit } from "@middlewares/rateLimit";

const Route = createRouter();

// ============================================================
// PUBLIC ROUTES — No auth required
// ============================================================

// INERTIA: Public encyclopedia catalog (home page)
Route.get("/", [], PlantController.catalogPage);

// JSON: Public plant data for catalog fetch() — MUST be registered BEFORE /plants/:slug
Route.get("/plants/data", [], PlantController.publicIndex);

// INERTIA: Public plant detail (QR code scan target)
Route.get("/plants/:slug", [], PlantController.detailPage);

// ============================================================
// Authentication Routes
// ============================================================
Route.get("/login", [], AuthController.loginPage);
Route.post("/login", [strictRateLimit()], AuthController.processLogin);
Route.get("/register", [], AuthController.registerPage);
Route.post("/register", [strictRateLimit()], AuthController.processRegister);
Route.post("/logout", [], AuthController.logout);

// OAuth
Route.get("/google/redirect", [], OAuthController.googleRedirect);
Route.get("/google/callback", [], OAuthController.googleCallback);

// ============================================================
// Admin Routes — Auth required
// ============================================================

// INERTIA: Admin dashboard
Route.get("/admin/dashboard", [Auth], DashboardController.page);

// JSON: Dashboard stats for fetch()
Route.get("/admin/dashboard/stats", [Auth], DashboardController.stats);

// INERTIA: Admin plant pages (static routes BEFORE dynamic :id routes)
Route.get("/admin/plants", [Auth], PlantController.page);
Route.get("/admin/plants/create", [Auth], PlantController.createPage);

// JSON: Plant CRUD static endpoints (BEFORE :id routes)
Route.get("/admin/plants/data", [Auth], PlantController.index);
Route.post("/admin/plants/upload-image", [Auth], PlantController.uploadImage);
Route.post("/admin/plants", [Auth], PlantController.store);

// INERTIA + JSON: Dynamic :id routes
Route.get("/admin/plants/:id/edit", [Auth], PlantController.editPage);
Route.get("/admin/plants/:id/qr", [Auth], PlantController.qrCode);
Route.put("/admin/plants/:id", [Auth], PlantController.update);
Route.delete("/admin/plants/:id", [Auth], PlantController.destroy);

// ============================================================
// Profile & User Management Routes
// ============================================================
Route.get("/profile", [Auth], UserController.profilePage);
Route.post("/change-profile", [Auth], UserController.changeProfile);
Route.post("/change-password", [Auth], AuthController.changePassword);

// Admin user management
Route.get("/admin/users", [Auth], UserController.usersPage);
Route.get("/admin/users/data", [Auth], UserController.usersPage);
Route.post("/admin/users", [Auth], UserController.createUser);
Route.put("/admin/users/:id", [Auth], UserController.updateUser);
Route.delete("/admin/users", [Auth], UserController.deleteUsers);

// ============================================================
// Export & Backup Routes
// ============================================================
Route.get("/admin/export/excel", [Auth], ExportController.exportExcel);
Route.get("/admin/export/word/:id", [Auth], ExportController.exportWord);
Route.post("/admin/backup/drive", [Auth], ExportController.backupDrive);

// ============================================================
// Asset Routes
// ============================================================
Route.post("/assets/avatar", [Auth, strictRateLimit()], AssetController.uploadAsset);
Route.get("/assets/:file", [], AssetController.distFolder);
Route.get("/public/*", [], AssetController.publicFolder);
Route.get("/storage/*", [], AssetController.publicFolder);

export default Route.getRouter();
