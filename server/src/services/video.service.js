import { prisma } from "../lib/prisma.js";
import { AppError } from "../utils/appError.js";
import { appendActivityLog } from "../utils/audit.js";

function formatDurationMmSs(seconds) {
  const total = Number(seconds) || 0;
  const mins = Math.floor(total / 60);
  const secs = total % 60;
  return `${String(mins).padStart(2, "0")}:${String(secs).padStart(2, "0")}`;
}

export function formatVideo(video) {
  const durationSeconds = video.durationSeconds ?? 600;
  const durationMinutes = Math.max(1, Math.round(durationSeconds / 60));
  return {
    id: video.id,
    title: video.title,
    description: video.description ?? "",
    category: video.category ?? "Upper body",
    durationSeconds,
    durationMinutes,
    duration: formatDurationMmSs(durationSeconds),
    durationLabel: `${durationMinutes} min`,
    videoUrl: video.videoUrl ?? "",
    thumbnailUrl: video.thumbnailUrl ?? null,
    difficultyLevel: video.difficultyLevel ?? "Easy",
    intensity: video.difficultyLevel ?? "Easy",
    suitableFromWeek: video.suitableFromWeek ?? 0,
    fromWeek: video.suitableFromWeek ?? 0,
    estimatedCalories: video.estimatedCalories ?? durationMinutes * 8,
    exercisesCount: video.exercisesCount ?? 2,
    setsCount: video.setsCount ?? 2,
    isPublished: video.isPublished,
    createdAt: video.createdAt,
    updatedAt: video.updatedAt,
  };
}

export async function listVideos({ search, category, intensity, publishedOnly } = {}) {
  const where = {
    ...(publishedOnly ? { isPublished: true } : {}),
    ...(category ? { category: { equals: category, mode: "insensitive" } } : {}),
    ...(intensity ? { difficultyLevel: { equals: intensity, mode: "insensitive" } } : {}),
    ...(search
      ? {
          OR: [
            { title: { contains: search, mode: "insensitive" } },
            { category: { contains: search, mode: "insensitive" } },
            { difficultyLevel: { contains: search, mode: "insensitive" } },
          ],
        }
      : {}),
  };

  const videos = await prisma.workoutVideo.findMany({
    where,
    orderBy: { createdAt: "asc" },
  });

  return videos.map(formatVideo);
}

export async function createVideo(input, requester) {
  const durationMinutes = Math.max(1, Math.round(input.durationSeconds / 60));
  const video = await prisma.workoutVideo.create({
    data: {
      title: input.title,
      description: input.description ?? null,
      category: input.category,
      durationSeconds: input.durationSeconds,
      videoUrl: input.videoUrl,
      thumbnailUrl: input.thumbnailUrl ?? null,
      difficultyLevel: input.difficultyLevel,
      suitableFromWeek: input.suitableFromWeek ?? 0,
      estimatedCalories: input.estimatedCalories ?? durationMinutes * 8,
      exercisesCount: input.exercisesCount ?? 2,
      setsCount: input.setsCount ?? 2,
      isPublished: input.isPublished ?? true,
      createdById: requester.id,
    },
  });

  await appendActivityLog(
    requester.email,
    `Uploaded workout video "${video.title}"`,
    requester.id,
  );

  return formatVideo(video);
}

export async function updateVideo(videoId, input, requester) {
  const existing = await prisma.workoutVideo.findUnique({ where: { id: videoId } });
  if (!existing) {
    throw new AppError(404, "Workout video not found");
  }

  const updated = await prisma.workoutVideo.update({
    where: { id: videoId },
    data: {
      ...(input.title !== undefined ? { title: input.title } : {}),
      ...(input.description !== undefined ? { description: input.description } : {}),
      ...(input.category !== undefined ? { category: input.category } : {}),
      ...(input.durationSeconds !== undefined ? { durationSeconds: input.durationSeconds } : {}),
      ...(input.videoUrl !== undefined ? { videoUrl: input.videoUrl } : {}),
      ...(input.thumbnailUrl !== undefined ? { thumbnailUrl: input.thumbnailUrl } : {}),
      ...(input.difficultyLevel !== undefined ? { difficultyLevel: input.difficultyLevel } : {}),
      ...(input.suitableFromWeek !== undefined ? { suitableFromWeek: input.suitableFromWeek } : {}),
      ...(input.estimatedCalories !== undefined ? { estimatedCalories: input.estimatedCalories } : {}),
      ...(input.exercisesCount !== undefined ? { exercisesCount: input.exercisesCount } : {}),
      ...(input.setsCount !== undefined ? { setsCount: input.setsCount } : {}),
      ...(input.isPublished !== undefined ? { isPublished: input.isPublished } : {}),
    },
  });

  await appendActivityLog(
    requester.email,
    `Updated workout video "${updated.title}"`,
    requester.id,
  );

  return formatVideo(updated);
}

export async function deleteVideo(videoId, requester) {
  const existing = await prisma.workoutVideo.findUnique({ where: { id: videoId } });
  if (!existing) {
    throw new AppError(404, "Workout video not found");
  }

  await prisma.workoutVideo.delete({ where: { id: videoId } });

  await appendActivityLog(
    requester.email,
    `Deleted workout video "${existing.title}"`,
    requester.id,
  );

  return { id: videoId };
}
