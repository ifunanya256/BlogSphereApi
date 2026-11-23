import { createRouter } from "../utils/router";
import { UserController } from "../controllers/user.controller";
import { validateBody } from "../middleware/validation.middleware";
import { CreateUserDTO } from "../dto/user.dto";
import { authenticationMiddleware } from "../middleware/auth.middleware";
import { BcryptProvider } from "../global/hashing";

const router = createRouter();

const hashingProvider = new BcryptProvider();
const userController = new UserController(hashingProvider);

router.get(
  "/whoami",
  authenticationMiddleware,
  userController.whoami.bind(userController),
);

router.patch(
  "/update",
  authenticationMiddleware,
  userController.updateSingleProfile.bind(userController),
);

export default router;
