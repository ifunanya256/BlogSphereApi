import { InferSelectModel } from "drizzle-orm";
import { JwtPayload } from "../global/jwt/jwt";

declare global {
	namespace Express {
		interface Request {
			user?: JwtPayload;
		}
	}
}
