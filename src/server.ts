import app from "./app.js";
import "dotenv/config";
// import scheduleDailyEmail from "./services/emailScheduler.js";


const PORT = process.env.PORT || 3000;

// try {
//   await scheduleDailyEmail();
// } catch (error) {
//   console.log(error);
//   process.exit(1);
// }

app.listen(PORT, () => {
  console.log(`Server is running on port ${PORT}`);
});