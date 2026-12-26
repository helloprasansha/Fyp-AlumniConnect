import { pgTable, uuid, varchar, timestamp } from "drizzle-orm/pg-core";

export const colleges = pgTable("colleges", {
  id: uuid("college_id").defaultRandom().primaryKey(),
  name: varchar("name", { length: 150 }).notNull(),
  emailDomain: varchar("email_domain", { length: 255 }).notNull().unique(),
  address: varchar("address", { length: 255 }).notNull(),
  contactEmail: varchar("contact_email", { length: 255 }).notNull(),
  status: varchar("status", { length: 30 }).notNull().default("pending"),
  createdAt: timestamp("created_at", { withTimezone: true }).notNull().defaultNow(),
});