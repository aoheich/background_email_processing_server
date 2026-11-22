import { Queue } from "bullmq";
import { producerRedisConnection } from "../config/redis.js";

const emailQueue = new Queue("emailQ", {
  connection: producerRedisConnection,
});

export default emailQueue;