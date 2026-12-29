import * as foodService from "../services/food.service.js";
import { sendSuccess } from "../utils/response.js";

export async function listFoods(req, res) {
  const items = await foodService.listFoods(req.validated.query);
  sendSuccess(res, 200, { items });
}

export async function createFood(req, res) {
  const item = await foodService.createFood(req.validated.body, req.user);
  sendSuccess(res, 201, { item }, "Food item created");
}

export async function updateFood(req, res) {
  const item = await foodService.updateFood(
    req.validated.params.foodId,
    req.validated.body,
    req.user,
  );
  sendSuccess(res, 200, { item }, "Food item updated");
}

export async function deleteFood(req, res) {
  const result = await foodService.deleteFood(
    req.validated.params.foodId,
    req.user,
  );
  sendSuccess(res, 200, result, "Food item removed");
}
