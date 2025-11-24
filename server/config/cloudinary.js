import { v2 as cloidinary } from "cloudinary";

const connectCloudinary = async () => {
  cloidinary.config({
    cloud_name: process.env.CLOUDNARY_NAME,
    api_key: process.env.CLOUDNARY_API_KEY,
    api_secret: process.env.CLOUDNARY_SECRET_KEY,
  });
};

export default connectCloudinary;
