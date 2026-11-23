import { defineRelations } from "drizzle-orm";
import {
	// integer,
	pgTable,
	varchar,
	boolean,
	uuid,
	timestamp,
	text,
	pgEnum,
	index,
	primaryKey,
} from "drizzle-orm/pg-core";

export const roleEnum = pgEnum("role", ["user", "admin"]);

export const userTable = pgTable("user", {
	id: uuid().primaryKey().defaultRandom(),
	username: varchar().notNull().unique(),
	email: varchar().notNull().unique(),
	password: varchar().notNull(),
	avatarUrl: text("avatar_url"),
	role: roleEnum("role").notNull().default("user"),
	createdAt: timestamp("created_at", { withTimezone: true })
		.defaultNow()
		.notNull(),
	updatedAt: timestamp("updated_at", { withTimezone: true })
		.defaultNow()
		.$onUpdate(() => new Date())
		.notNull(),
});

export const postsTable = pgTable(
	"posts",
	{
		id: uuid().primaryKey().defaultRandom(),
		authorId: uuid("author_id")
			.notNull()
			.references(() => userTable.id, { onDelete: "cascade" }),
		title: varchar("title", { length: 200 }).notNull(),
		slug: varchar("slug", { length: 220 }).notNull().unique(),
		body: text("body").notNull(),
		coverImageUrl: text("cover_image_url"),
		published: boolean("published").notNull().default(false),
		createdAt: timestamp("created_at", { withTimezone: true })
			.notNull()
			.defaultNow(),
		updatedAt: timestamp("updated_at", { withTimezone: true })
			.notNull()
			.defaultNow()
			.$onUpdate(() => new Date()),
	},
	(t) => [
		index("posts_author_idx").on(t.authorId),
		index("posts_created_idx").on(t.createdAt),
	],
);

export const commentsTable = pgTable(
	"comments",
	{
		id: uuid().primaryKey().defaultRandom(),
		postId: uuid("post_id")
			.notNull()
			.references(() => postsTable.id, { onDelete: "cascade" }),
		userId: uuid("user_id")
			.notNull()
			.references(() => userTable.id, { onDelete: "cascade" }),
		body: text("body").notNull(),
		createdAt: timestamp("created_at", { withTimezone: true })
			.notNull()
			.defaultNow(),
	},
	(t) => [index("comments_post_idx").on(t.postId)],
);

export const categoriesTable = pgTable("categories", {
	id: uuid().primaryKey().defaultRandom(),
	name: varchar("name", { length: 60 }).notNull().unique(),
	slug: varchar("slug", { length: 80 }).notNull().unique(),
});

export const postCategoriesTable = pgTable(
	"post_categories",
	{
		postId: uuid("post_id")
			.notNull()
			.references(() => postsTable.id, { onDelete: "cascade" }),
		categoryId: uuid("category_id")
			.notNull()
			.references(() => categoriesTable.id, { onDelete: "cascade" }),
	},
	(t) => [primaryKey({ columns: [t.postId, t.categoryId] })],
);

// ---------- Relations (for db.query.* with: { ... }) ----------

export const relations = defineRelations(
	{
		userTable,
		postsTable,
		commentsTable,
		categoriesTable,
		postCategoriesTable,
	},
	(r) => ({
		userTable: {
			posts: r.many.postsTable(),
			comments: r.many.commentsTable(),
		},
		postsTable: {
			author: r.one.userTable({
				from: r.postsTable.authorId,
				to: r.userTable.id,
			}),
			comments: r.many.commentsTable(),
			postCategories: r.many.postCategoriesTable(),
		},
		commentsTable: {
			post: r.one.postsTable({
				from: r.commentsTable.postId,
				to: r.postsTable.id,
			}),
			author: r.one.userTable({
				from: r.commentsTable.userId,
				to: r.userTable.id,
			}),
		},
		categoriesTable: {
			postCategories: r.many.postCategoriesTable(),
		},
		postCategoriesTable: {
			post: r.one.postsTable({
				from: r.postCategoriesTable.postId,
				to: r.postsTable.id,
			}),
			category: r.one.categoriesTable({
				from: r.postCategoriesTable.categoryId,
				to: r.categoriesTable.id,
			}),
		},
	}),
);
