
import {
  pgTable,
  uuid,
  varchar,
  timestamp,
  boolean,
  text,
  integer,
} from "drizzle-orm/pg-core";

export const colleges = pgTable("colleges", {
  id: uuid("college_id").defaultRandom().primaryKey(),
  name: varchar("name", { length: 150 }).notNull(),
  emailDomain: varchar("email_domain", { length: 255 }).notNull().unique(),
  address: varchar("address", { length: 255 }).notNull(),
  contactEmail: varchar("contact_email", { length: 255 }).notNull(),
  status: varchar("status", { length: 30 }).notNull().default("pending"),
  createdAt: timestamp("created_at", { withTimezone: true }).notNull().defaultNow(),
});

export const users = pgTable("users", {
  id: uuid("user_id").defaultRandom().primaryKey(),
  collegeId: uuid("college_id").references(() => colleges.id),
  name: varchar("name", { length: 150 }).notNull(),
  email: varchar("email", { length: 255 }).notNull().unique(),
  passwordHash: varchar("password_hash", { length: 255 }).notNull(),
  role: varchar("role", { length: 30 }).notNull(),
  accountStatus: varchar("account_status", { length: 30 }).notNull().default("pending"),
  emailVerified: boolean("email_verified").notNull().default(false),
  createdAt: timestamp("created_at", { withTimezone: true }).notNull().defaultNow(),
  updatedAt: timestamp("updated_at", { withTimezone: true }).notNull().defaultNow(),
});

export const verificationRequests = pgTable("verification_requests", {
  id: uuid("request_id").defaultRandom().primaryKey(),
  userId: uuid("user_id").notNull().references(() => users.id),
  collegeId: uuid("college_id").notNull().references(() => colleges.id),
  status: varchar("status", { length: 30 }).notNull().default("pending"),
  reviewedBy: uuid("reviewed_by").references(() => users.id),
  reviewedAt: timestamp("reviewed_at", { withTimezone: true }),
  rejectionReason: text("rejection_reason"),
  createdAt: timestamp("created_at", { withTimezone: true }).notNull().defaultNow(),
});

export const emailVerificationTokens = pgTable("email_verification_tokens", {
  id: uuid("token_id").defaultRandom().primaryKey(),
  userId: uuid("user_id").notNull().references(() => users.id),
  tokenHash: varchar("token_hash", { length: 255 }).notNull().unique(),
  expiresAt: timestamp("expires_at", { withTimezone: true }).notNull(),
  createdAt: timestamp("created_at", { withTimezone: true }).notNull().defaultNow(),
});

export const rateLimitAttempts = pgTable("rate_limit_attempts", {
  key: varchar("key", { length: 64 }).primaryKey(),
  count: integer("count").notNull().default(0),
  windowStart: timestamp("window_start", { withTimezone: true }).notNull().defaultNow(),
});
