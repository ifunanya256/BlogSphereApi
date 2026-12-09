import { CommentController } from "../controllers/comments.controller";
import { createCommentsDto, updateCommentsDto } from "../dto/comments.dto";
import { authenticationMiddleware } from "../middleware/auth.middleware";
import { validateBody } from "../middleware/validation.middleware";
import { createRouter } from "../utils/router";

const router = createRouter();

const commentController = new CommentController();

router.post(
  "/:id",
  validateBody(createCommentsDto),
  authenticationMiddleware,
  commentController.createComment.bind(commentController),
);

router.get(
  "/:id",
  authenticationMiddleware,
  commentController.getAllUserComments.bind(commentController),
);

router.patch(
  "/:id",
  validateBody(updateCommentsDto),
  authenticationMiddleware,
  commentController.updateUserComment.bind(commentController),
);

router.delete(
  "/:id",
  authenticationMiddleware,
  commentController.deleteUserComment.bind(commentController),
);

export default router;
