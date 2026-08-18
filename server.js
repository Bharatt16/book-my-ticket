import "dotenv/config";
import app from "./src/app.js";
import { initDB } from "./src/common/db/init.js";

const PORT = process.env.PORT || 5000;

const start = async () => { // Initialize the database connection
  await initDB()
  app.listen(PORT, () => {
    console.log(`Server is running on ${PORT}`);
  });
};

start().catch((err)=>{    // Handle any errors that occur during server startup
    console.log("Failed to start server",err)
    process.exit(1);
})
