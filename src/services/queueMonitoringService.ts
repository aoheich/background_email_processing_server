import emailQueue from "../queues/emailQueue.js";

const jobQueueDetails = async () => {
    const counts = await emailQueue.getJobCounts("waiting", "completed", "active", "failed", "delayed");
    return counts;
};


export default jobQueueDetails;