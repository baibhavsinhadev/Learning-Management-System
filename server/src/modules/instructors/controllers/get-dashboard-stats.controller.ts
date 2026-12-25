import type { RequestHandler } from "express";

import { getAuthContext } from "#app/middlewares/auth.middleware";

import { sendSuccess } from "#app/utils/api-response";

import { INSTRUCTOR_MESSAGES } from "../instructor.constants.js";
import { getDashboardStats } from "../services/index.js";

const getDashboardStatsController: RequestHandler = async (req, res) => {
  const auth = getAuthContext(req);
  const stats = await getDashboardStats(auth);

  sendSuccess(res, {
    message: INSTRUCTOR_MESSAGES.DASHBOARD_STATS_SUCCESS,
    data: stats,
  });
};

export default getDashboardStatsController;
