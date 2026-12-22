
import type { QueueBase } from "bullmq";
import type { Redis } from "ioredis";

export default function handleRedisErrors(
  instance: QueueBase | Redis,
  name: string
) {
  let down = false;

  const reportError = (err: Error & { code?: string }) => {
    if (
      err.code !== "ECONNREFUSED" &&
      err.code !== "ECONNRESET"
    ) {
      console.error(`[${name}] Redis error:`, err);
      return;
    }

    if (down) return;

    down = true;
    console.error(`[${name}] Redis unavailable, retrying...`);
  };

  const recovered = () => {
    if (!down) return;

    down = false;
    console.log(`[${name}] Redis reconnected successfully`);
  };

  instance.on("error", reportError);
  instance.on("ready", recovered);
}
