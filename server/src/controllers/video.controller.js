import * as videoService from "../services/video.service.js";
import { sendSuccess } from "../utils/response.js";

export async function listVideos(req, res) {
  const items = await videoService.listVideos(req.validated.query);
  sendSuccess(res, 200, { items });
}

export async function createVideo(req, res) {
  const item = await videoService.createVideo(req.validated.body, req.user);
  sendSuccess(res, 201, { item }, "Workout video created");
}

export async function updateVideo(req, res) {
  const item = await videoService.updateVideo(
    req.validated.params.videoId,
    req.validated.body,
    req.user,
  );
  sendSuccess(res, 200, { item }, "Workout video updated");
}

export async function deleteVideo(req, res) {
  const result = await videoService.deleteVideo(
    req.validated.params.videoId,
    req.user,
  );
  sendSuccess(res, 200, result, "Workout video deleted");
}
