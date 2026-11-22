import emailQueue from "../queues/emailQueue.js";

const scheduleDailyEmail = async () => {
    const scheduledJob = await emailQueue.upsertJobScheduler("daily-email-report", {every: 10000}, {
        name: "daily-email-report",
        data: {
            total: 10,
            failed: 2,
            completed: 8 
        }
    });
    return scheduledJob
};

export default scheduleDailyEmail;