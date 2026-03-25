import cron from "node-cron";

export const startMetricsRecomputeJob = () => {
  cron.schedule("0 3 * * *", () => {
    console.log("Scheduled metrics recompute job placeholder triggered");
  });
};
