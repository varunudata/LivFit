import { Router } from "express";
import * as foodController from "../controllers/food.controller.js";
import { authenticate, authorize } from "../middlewares/auth.middleware.js";
import { validate } from "../middlewares/validate.middleware.js";
import {
  createFoodSchema,
  deleteFoodSchema,
  listFoodsSchema,
  updateFoodSchema,
} from "../validators/food.validator.js";

const foodRouter = Router();

foodRouter.use(authenticate);

foodRouter.get("/", validate(listFoodsSchema), foodController.listFoods);
foodRouter.post(
  "/",
  authorize("STAFF", "ADMIN"),
  validate(createFoodSchema),
  foodController.createFood,
);
foodRouter.patch(
  "/:foodId",
  authorize("STAFF", "ADMIN"),
  validate(updateFoodSchema),
  foodController.updateFood,
);
foodRouter.delete(
  "/:foodId",
  authorize("STAFF", "ADMIN"),
  validate(deleteFoodSchema),
  foodController.deleteFood,
);

export default foodRouter;
