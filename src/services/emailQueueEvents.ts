import { QueueEvents } from "bullmq";
import { workerRedisConnection } from "../config/redis.js";
import emailQueue from "../queues/emailQueue.js";
import emailDLQ from "../queues/emailDLQ.js";
import handleRedisErrors from "../utils/redisErrorHandler.js";

const queueEvents = new QueueEvents("emailQ", {
    connection: workerRedisConnection
})

handleRedisErrors(queueEvents, "Queue Events Connection");

// queueEvents.on("progress", async ({ jobId, data}) => {

//     console.log({
//         jobId: jobId,
//         jobProgress: `Progress ${data}%`
//     })
// })

// queueEvents.on("completed", async ({jobId}) => {
//     const job = await emailQueue.getJob(jobId);

//     console.log({
//         jobId: jobId,
//         jobName: job?.name,
//     })
// })

queueEvents.on("failed", async ({ jobId, failedReason }) => {

    const job = await emailQueue.getJob(jobId);

    if (!job) return;

    console.log("Attempts made:", job.attemptsMade)
    console.log("Maximum attempts:", job.opts.attempts);
    console.log("Failed job ID:", jobId);
    console.log("Failure reason:", failedReason);

    const maxAttempts = job.opts.attempts ?? 1;

    if (job.attemptsMade >= maxAttempts) {
        console.log("Job exhausted all retry attempts");
        console.log("Adding to DLQ");

        await emailDLQ.add(job.name, {
            ...job.data,
            originalJobId: job.id,
            failureReason: failedReason,
            attemptsMade: job.attemptsMade
        }, {
            jobId: `dlq-${job.id}`,
        });

    }

});

export default queueEvents;