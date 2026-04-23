/**
 * DashboardController - Agropedia
 *
 * Admin dashboard with plant statistics overview.
 */
import type { NaraRequest, NaraResponse } from "@core";
import { BaseController, jsonSuccess } from "@core";
import { Plant } from "@models";

class DashboardController extends BaseController {
  public async page(req: NaraRequest, res: NaraResponse) {
    this.requireInertia(res);
    return res.inertia("admin/dashboard");
  }

  public async stats(req: NaraRequest, res: NaraResponse) {
    const [totalPlants, published, draft, recentPlants, topPlants] = await Promise.all([
      Plant.count(),
      Plant.countByStatus('published'),
      Plant.countByStatus('draft'),
      Plant.getRecent(5),
      Plant.getTopByViews(5),
    ]);

    return jsonSuccess(res, "OK", {
      totalPlants,
      published,
      draft,
      recentPlants,
      topPlants,
    });
  }
}

export default new DashboardController();
