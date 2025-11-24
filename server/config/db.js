import mongoose from "mongoose";

//function to connect to the mongo db database
const connectDB = async () => {
  mongoose.connection.on("connected", () => console.log("Database Connected"));
  await mongoose.connect(`${process.env.MONGODB_URI}/JobPortaldb`);
};

export default connectDB;
