import { Router } from "express";
import authRouter from "./auth.routes.js";
import dietRouter from "./diet.routes.js";
import foodRouter from "./food.routes.js";
import healthRouter from "./health.routes.js";
import helpRequestRouter from "./helpRequest.routes.js";
import overviewRouter from "./overview.routes.js";
import progressRouter from "./progress.routes.js";
import settingsRouter from "./settings.routes.js";
import userRouter from "./user.routes.js";
import videoRouter from "./video.routes.js";
import workoutRouter from "./workout.routes.js";

const apiRouter = Router();

apiRouter.use("/health", healthRouter);
apiRouter.use("/auth", authRouter);
apiRouter.use("/users", userRouter);
apiRouter.use("/overview", overviewRouter);
apiRouter.use("/foods", foodRouter);
apiRouter.use("/diet", dietRouter);
apiRouter.use("/videos", videoRouter);
apiRouter.use("/workouts", workoutRouter);
apiRouter.use("/progress", progressRouter);
apiRouter.use("/help-requests", helpRequestRouter);
apiRouter.use("/settings", settingsRouter);

export default apiRouter;
