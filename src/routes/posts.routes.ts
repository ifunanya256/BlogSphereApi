import { PostController, UserController } from "../controllers";
import { createPostsDto } from "../dto/posts.dto";
import { authenticationMiddleware } from "../middleware/auth.middleware";
import { validateBody } from "../middleware/validation.middleware";
import { createRouter } from "../utils/router";

const router = createRouter();

const postController = new PostController();

router.post(
  "/",
  validateBody(createPostsDto),
  authenticationMiddleware,
  postController.createPost.bind(postController),
);

router.get("/", postController.getPosts.bind(postController));

router.post(
  "/:id",
  authenticationMiddleware,
  postController.publishPost.bind(postController),
);

router.get(
  "/user",
  authenticationMiddleware,
  postController.getUserPosts.bind(postController),
);

export default router;
