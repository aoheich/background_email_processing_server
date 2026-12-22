import emailQueue from "../queues/emailQueue.js";
import { AppError } from "../types/appError.js";

const addEmailJob = (email: string, subject: string, html: string, jobName: string, operationId: string) => {
    
    let priority: number;
    let delay: number = 0; // delay = 0 learning purposes 

    switch (jobName) {
        case "welcome-email": {
            priority = 5;
            break;
        }
        case "password-reset": {
            priority = 1;
            break;
        }
        case "security-alert": {
            priority = 2
            break;
        }
        case "promotional-email": {
            priority = 5;
            break;
        }
         case "delayed-email": {
            priority = 1;
            delay = 20000;
            break;
        }
        case "bulk-email": {
            priority = 1;
            break;
        }
        default: {  
            throw new AppError("Unsupported Email Job", 400)
        }
    }

    return emailQueue.add(jobName, {
        subject,
        email,
        html,
        operationId
    }, {
        jobId: operationId,
        attempts: 3,
        backoff: {
            type: "exponential",
            delay: 1000
        },
        priority: priority,
        delay: delay,
        removeOnFail: false
    })
}

export default addEmailJob;