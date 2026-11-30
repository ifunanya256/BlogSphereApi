import express from "express";
import cors from "cors";
import helmet from "helmet";
import dotenv from "dotenv";
import { env } from "./config/env";
import { connectDb } from "./config/db";
import { errorHandler, logger, responseInterceptor } from "./middleware";
import router from "./routes";
import path from "node:path";
import { v2 as cloudinary } from "cloudinary";
dotenv.config();

cloudinary.config({
	cloud_name: 'qui83swl',
	secure: true,
	api_key: process.env.CLOUDINARY_API_KEY,
	api_secret:  process.env.CLOUDINARY_API_SECRET,
})
const app = express();

app.use(express.json());
app.use(cors());
app.use(helmet());
app.use(logger);
app.use(responseInterceptor)
app.use("/uploads", express.static(path.join(process.cwd(), "uploads")));

app.use("/api/v1", router);

app.use(errorHandler);

async function start() {
	await connectDb();

	app.listen(env.PORT, () => {
		console.log(`server is running on http://localhost:${env.PORT}/api/v1`);
	});
}

start().catch((err) => {
	console.error("failed to start", err);
	process.exit(1);
});
