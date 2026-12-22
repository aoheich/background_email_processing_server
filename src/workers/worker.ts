import { Worker } from "bullmq";
import { workerRedisConnection } from "../config/redis.js";
import queueEvents from "../services/emailQueueEvents.js";
import emailQueue from "../queues/emailQueue.js";
import emailDLQ from "../queues/emailDLQ.js";
import { acquireLock, releaseLock, renewLock } from "../services/emailLockService.js";
import sendEmail from "../utils/emailProvider.js";
import { AppError } from "../types/appError.js";
import handleRedisErrors from "../utils/redisErrorHandler.js";

const emailWorker = new Worker("emailQ", async (job) => {

    const operationId = job.data.operationId;

    const lock = await acquireLock(operationId);

    if (lock == null) {
        throw new AppError("Lock Not Available", 409);
    }

    let lockLost = false;

    const interval = setInterval(async () => {
        try {
            const result = await renewLock(lock.lockKey, lock.lockToken)
            if (result != 1) {
                lockLost = true;
                clearInterval(interval);
                console.error(`Lock lost for job ${job.id}`);
            }
        } catch (error) {
            lockLost = true;
            clearInterval(interval);
            console.error(`Lock renewal failed for job ${job.id}`, error);
        }
    }, 10000)

    try {

        console.log("Job name:", job.name);
        console.log("Job data:", job.data);

        if (job.name === "bulk-email") {
            for (let i = 1; i <= 10; i++) {

                if (lockLost) {
                    throw new AppError("Lock lost before sending", 409);
                }

                await new Promise(resolve => setTimeout(resolve, 10000));

                const progress = (i / 10) * 100;

                await job.updateProgress(progress);

                console.log(`Progress: ${progress}%`);
            }

        }

       
    } finally {
        clearInterval(interval);
        try {
            await releaseLock(lock.lockKey, lock.lockToken);
        } catch (error) {
            console.error(`Failed to release lock for job ${job.id}`, error);
        }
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

handleRedisErrors(emailWorker, "Email Worker Connection");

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