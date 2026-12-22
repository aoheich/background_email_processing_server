import { Queue } from "bullmq";
import { producerRedisConnection} from "../config/redis.js";
import handleRedisErrors from "../utils/redisErrorHandler.js";

const emailQueue = new Queue("emailQ", {
  connection: producerRedisConnection,
});

handleRedisErrors(emailQueue, "Email Queue Connection");

export default emailQueue;