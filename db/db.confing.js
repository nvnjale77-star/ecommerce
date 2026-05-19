import mongoose from "mongoose";

const connectDb = async () => {
  try {
    await mongoose.connect("mongodb://localhost:27017/ecommmmm", {
      autoIndex: false, // don't build indexes in production
      maxPoolSize: 10, // maintain up to 10 socket connections
      serverSelectionTimeoutMS: 5000,
      socketTimeoutMS: 45000,
      family: 4, // use IPv4, skip IPv6 issues
    });
    console.log("Database connected successfully");
  } catch (error) {
    console.log(error);
    process.exit(1);
  }
};

export default connectDb;
