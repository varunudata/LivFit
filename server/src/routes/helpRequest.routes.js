import { Router } from "express";
import * as helpRequestController from "../controllers/helpRequest.controller.js";
import { authenticate, authorize } from "../middlewares/auth.middleware.js";
import { validate } from "../middlewares/validate.middleware.js";
import {
  addHelpMessageSchema,
  createHelpRequestSchema,
  helpRequestIdParamSchema,
  listHelpRequestsSchema,
  updateHelpStatusSchema,
} from "../validators/helpRequest.validator.js";

const helpRequestRouter = Router();

helpRequestRouter.use(authenticate);

helpRequestRouter.get(
  "/",
  validate(listHelpRequestsSchema),
  helpRequestController.listRequests,
);
helpRequestRouter.post(
  "/",
  validate(createHelpRequestSchema),
  helpRequestController.createRequest,
);
helpRequestRouter.post(
  "/:requestId/messages",
  validate(addHelpMessageSchema),
  helpRequestController.addMessage,
);
helpRequestRouter.patch(
  "/:requestId/status",
  authorize("STAFF", "ADMIN"),
  validate(updateHelpStatusSchema),
  helpRequestController.updateStatus,
);
helpRequestRouter.patch(
  "/:requestId/read",
  authorize("STAFF", "ADMIN"),
  validate(helpRequestIdParamSchema),
  helpRequestController.markRead,
);

export default helpRequestRouter;
