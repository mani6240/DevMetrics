import cron from "node-cron";

export const startGithubSyncJob = () => {
  cron.schedule("0 2 * * *", () => {
    console.log("Scheduled GitHub sync job placeholder triggered");
  });
};
