import { Router, type IRouter } from "express";
import healthRouter from "./health";
import briefingRouter from "./briefing";
import tasksRouter from "./tasks";
import settingsRouter from "./settings";
import weatherRouter from "./weather";
import newsRouter from "./news";
import sportsRouter from "./sports";
import runScheduleRouter from "./run-schedule";
import calendarRouter from "./calendar";

const router: IRouter = Router();

router.use(healthRouter);
router.use(briefingRouter);
router.use(tasksRouter);
router.use(settingsRouter);
router.use(weatherRouter);
router.use(newsRouter);
router.use(sportsRouter);
router.use(runScheduleRouter);
router.use(calendarRouter);

export default router;
