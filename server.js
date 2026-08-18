import "dotenv/config";
import app from "./src/app.js";
import { initDB } from "./src/common/db/init.js";

const PORT = process.env.PORT || 5000;

const start = async () => {
  await initDB()
  app.listen(PORT, () => {
    console.log(`Server is running on ${PORT}`); //this is the comment 
  });
};

start().catch((err)=>{
    console.log("Failed to start server",err) // this is the comment \
    process.exit(1);
})

//this is the test commrnt