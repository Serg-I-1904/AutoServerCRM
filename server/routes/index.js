const Router = require("express");

const router = new Router();

const userRouter = require("./userRouter");
const carRouter = require("./carRouter");
const serviceRouter = require("./serviceRouter");
const adminRouter = require("./adminRoutes");
const serviceTypeRouter = require("./serviceTypeRoutes");
const reviewRouter = require("./reviewRoutes");

router.use("/user", userRouter);

router.use("/car", carRouter);

router.use("/service", serviceRouter);

router.use("/admin", adminRouter);

router.use("/service-type", serviceTypeRouter);

router.use("/review", reviewRouter);

module.exports = router;
