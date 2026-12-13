import { MigrateUpArgs, MigrateDownArgs, sql } from '@payloadcms/db-postgres'

export async function up({ db, payload, req }: MigrateUpArgs): Promise<void> {
  await db.execute(sql`
   CREATE TABLE "users_badges" (
  	"_order" integer NOT NULL,
  	"_parent_id" integer NOT NULL,
  	"id" varchar PRIMARY KEY NOT NULL,
  	"badge_id" varchar NOT NULL,
  	"unlocked_at" varchar NOT NULL
  );
  
  CREATE TABLE "_users_v_version_badges" (
  	"_order" integer NOT NULL,
  	"_parent_id" integer NOT NULL,
  	"id" serial PRIMARY KEY NOT NULL,
  	"badge_id" varchar NOT NULL,
  	"unlocked_at" varchar NOT NULL,
  	"_uuid" varchar
  );
  
  ALTER TABLE "users_badges" ADD CONSTRAINT "users_badges_parent_id_fk" FOREIGN KEY ("_parent_id") REFERENCES "public"."users"("id") ON DELETE cascade ON UPDATE no action;
  ALTER TABLE "_users_v_version_badges" ADD CONSTRAINT "_users_v_version_badges_parent_id_fk" FOREIGN KEY ("_parent_id") REFERENCES "public"."_users_v"("id") ON DELETE cascade ON UPDATE no action;
  CREATE INDEX "users_badges_order_idx" ON "users_badges" USING btree ("_order");
  CREATE INDEX "users_badges_parent_id_idx" ON "users_badges" USING btree ("_parent_id");
  CREATE INDEX "_users_v_version_badges_order_idx" ON "_users_v_version_badges" USING btree ("_order");
  CREATE INDEX "_users_v_version_badges_parent_id_idx" ON "_users_v_version_badges" USING btree ("_parent_id");`)
}

export async function down({ db, payload, req }: MigrateDownArgs): Promise<void> {
  await db.execute(sql`
   DROP TABLE "users_badges" CASCADE;
  DROP TABLE "_users_v_version_badges" CASCADE;`)
}
