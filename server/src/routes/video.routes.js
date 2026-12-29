import { Router } from "express";
import * as videoController from "../controllers/video.controller.js";
import { authenticate, authorize } from "../middlewares/auth.middleware.js";
import { validate } from "../middlewares/validate.middleware.js";
import {
  createVideoSchema,
  deleteVideoSchema,
  listVideosSchema,
  updateVideoSchema,
} from "../validators/video.validator.js";

const videoRouter = Router();

videoRouter.use(authenticate);

videoRouter.get("/", validate(listVideosSchema), videoController.listVideos);
videoRouter.post(
  "/",
  authorize("STAFF", "ADMIN"),
  validate(createVideoSchema),
  videoController.createVideo,
);
videoRouter.patch(
  "/:videoId",
  authorize("STAFF", "ADMIN"),
  validate(updateVideoSchema),
  videoController.updateVideo,
);
videoRouter.delete(
  "/:videoId",
  authorize("STAFF", "ADMIN"),
  validate(deleteVideoSchema),
  videoController.deleteVideo,
);

export default videoRouter;
