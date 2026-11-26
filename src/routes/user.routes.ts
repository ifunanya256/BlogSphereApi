import { createRouter } from "../utils/router";
import { UserController } from "../controllers/";
import { authenticationMiddleware } from "../middleware/auth.middleware";
import { avatarUpload } from "../middleware/upload.middleware";

const router = createRouter();

const userController = new UserController();

router.get(
	"/whoami",
	authenticationMiddleware,
	userController.whoami.bind(userController),
);

router.patch(
	"/upload",
	authenticationMiddleware,
	avatarUpload.single("image"),
	userController.uploadAvatar.bind(userController),
);

export default router;
