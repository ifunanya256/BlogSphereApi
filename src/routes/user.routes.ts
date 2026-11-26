import { createRouter } from "../utils/router";
import { UserController } from "../controllers/";
import { validateBody } from "../middleware/validation.middleware";
import { CreateUserDTO } from "../dto/user.dto";
import { authenticationMiddleware } from "../middleware/auth.middleware";
import { BcryptProvider } from "../global/hashing";
import { avatarUpload } from "../middleware/upload.middleware";

const router = createRouter();

const hashingProvider = new BcryptProvider();
const userController = new UserController(hashingProvider);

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
