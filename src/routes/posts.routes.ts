import { PostController, UserController } from "../controllers";
import { createPostsDto, updatePostDto } from "../dto/posts.dto";
import { paginationDto } from "../dto/pagination.dto";
import { authenticationMiddleware } from "../middleware/auth.middleware";
import {
  validateBody,
  validateQuery,
} from "../middleware/validation.middleware";
import { createRouter } from "../utils/router";
import { postUpload } from "../middleware/upload.middleware";

const router = createRouter();

const postController = new PostController();

router.post(
  "/",
  postUpload.single("image"),
  validateBody(createPostsDto),
  authenticationMiddleware,
  postController.createPost.bind(postController),
);

router.get(
  "/",
  validateQuery(paginationDto),
  postController.getPosts.bind(postController),
);

router.get(
  "/:id",
  validateQuery(paginationDto),
  postController.getSinglePost.bind(postController),
);


router.post(
  "/:id",
  authenticationMiddleware,
  postController.publishPost.bind(postController),
);

router.get(
  "/user",
  authenticationMiddleware,
  validateQuery(paginationDto),
  postController.getUserPosts.bind(postController),
);

router.patch(
  "/:id",
  postUpload.single("picture"),
  validateBody(updatePostDto),
  authenticationMiddleware,
  postController.updateUserPost.bind(postController),
);

export default router;
