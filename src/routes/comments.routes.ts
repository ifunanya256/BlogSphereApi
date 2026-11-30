import { CommentController } from "../controllers/comments.controller";
import { createCommentsDto } from "../dto/comments.dto";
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

export default router;
