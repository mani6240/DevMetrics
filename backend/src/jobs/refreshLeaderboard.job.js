import cron from "node-cron";

export const startLeaderboardRefreshJob = () => {
  cron.schedule("30 2 * * *", () => {
    console.log("Scheduled leaderboard refresh job placeholder triggered");
  });
};
