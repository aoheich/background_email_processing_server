import express, { type NextFunction, type Request, type Response } from "express";
import addEmailJob from "./services/emailProducerService.js";
import errorHandler from "./utils/errorHandler.js";
// import emailQueue from "./queues/emailQueue.js";
// import jobRecovery from "./services/emailRecoveryService.js";
// import jobQueueDetails from "./services/queueMonitoringService.js";
// import { AppError } from "./types/appError.js";

const app = express();

app.use(express.json());

app.get("/health", async (req: Request, res: Response, next: NextFunction) => {
    res.status(200).json("good")
})

app.post("/test", async (req: Request<{}, {}, { name: string, email: string }>, res, next) => {
    const { name, email } = req.body
    let html = `<h1>Hello ${name}</h1>
                <p>test email</p>`;
    let subject = "TESTS"

    const job = await addEmailJob(email, subject, html, "bulk-email")
    res.status(202).json({
        message: "Job added",
        jobId: job.id!
    })
})

// app.get("/failed", async (req: Request, res: Response, next: NextFunction) => {

//     const failedJobs = await emailQueue.getFailed();

//     const jobs = (failedJobs.map(job => ({
//         id: job.id,
//         name: job.name,
//         attemptsMade: job.attemptsMade,
//         failedReason: job.failedReason
//     })));

//     res.status(200).json(jobs);

// })

// app.post("/recover", async (req: Request<{}, {}, { id: string }>, res: Response, next: NextFunction) => {

//     const result = await jobRecovery(req.body.id);

//     res.status(202).json(result);

// })

// app.get("/queuestatus", async (req: Request, res: Response, next: NextFunction) => {

//     try {

//         const result = await jobQueueDetails();
//         res.status(200).json(result);

//     } catch (error) {
//         next(error)
//     }


// })


app.use(errorHandler);

export default app;