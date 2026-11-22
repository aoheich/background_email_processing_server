import { Worker } from "bullmq";
import { workerRedisConnection } from "../config/redis.js";
import queueEvents from "../services/emailQueueEvents.js";
import emailQueue from "../queues/emailQueue.js";
import emailDLQ from "../queues/emailDLQ.js";
import { acquireLock, releaseLock, renewLock } from "../services/emailLockService.js";
import sendEmail from "../utils/emailProvider.js";
import { AppError } from "../types/appError.js";
import { release } from "node:os";

const emailWorker = new Worker("emailQ", async (job) => {

    const operationId = job.data.operationId;

    const lock = await acquireLock(operationId);

    if (lock == null) {
        throw new AppError("Lock Not Available", 409);
    }

    try {

        console.log("Job name:", job.name);
        console.log("Job data:", job.data);

        await new Promise(resolve => setInterval(() => {
            renewLock(lock.lockKey, lock.lockToken);
            resolve
        }, 10000));

        if (job.name === "bulk-email") {
            for (let i = 1; i <= 10; i++) {
                await new Promise(resolve => setTimeout(resolve, 10000));

                const progress = (i / 10) * 100;

                await job.updateProgress(progress);

                console.log(`Progress: ${progress}%`);
            }
        }

        

    } finally {
        await releaseLock(lock.lockKey, lock.lockToken);
    }


},
    {
        connection: workerRedisConnection,
        concurrency: 5,
        limiter: {
            max: 10,
            duration: 10000
        }
    })

emailWorker.on("stalled", (jobId) => {
    console.log({
        jobId,
        message: "Job has stalled"
    });
});

const gracefulShutdown = async () => {
    console.log("Shutting down worker");

    await emailWorker.close();
    await queueEvents.close();
    await emailQueue.close();
    await emailDLQ.close();
    console.log("All queue resources closed successfully");

    process.exit(0);
};

process.on("SIGINT", gracefulShutdown);
process.on("SIGTERM", gracefulShutdown);