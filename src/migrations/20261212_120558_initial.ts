import { MigrateUpArgs, MigrateDownArgs, sql } from '@payloadcms/db-postgres'

export async function up({ db, payload, req }: MigrateUpArgs): Promise<void> {
  await db.execute(sql`
   CREATE TYPE "public"."_locales" AS ENUM('en');
  CREATE TYPE "public"."enum_users_frictions" AS ENUM('scrolling', 'promises', 'empty', 'disconnected', 'overthinking', 'potential');
  CREATE TYPE "public"."enum_users_rituals_pillar" AS ENUM('physical', 'social', 'discipline', 'mental', 'intellect', 'ambition');
  CREATE TYPE "public"."enum_users_logged_moments_pillar" AS ENUM('physical', 'social', 'discipline', 'mental', 'intellect', 'ambition');
  CREATE TYPE "public"."enum_users_membership_status" AS ENUM('free', 'whop_member', 'founder');
  CREATE TYPE "public"."enum_users_anchor_pillar" AS ENUM('physical', 'social', 'discipline', 'mental', 'intellect', 'ambition');
  CREATE TYPE "public"."enum_users_pace" AS ENUM('gentle', 'steady', 'deep');
  CREATE TYPE "public"."enum_users_season" AS ENUM('rebuilding', 'drifting', 'restless', 'juggling');
  CREATE TYPE "public"."enum_users_best_time" AS ENUM('morning', 'midday', 'evening');
  CREATE TYPE "public"."enum_users_motivation" AS ENUM('visual', 'gentle-nudge', 'self-trust', 'purpose');
  CREATE TYPE "public"."enum_users_mood" AS ENUM('grounded', 'clear', 'tender', 'fired-up', 'foggy');
  CREATE TYPE "public"."enum_users_weekly_quest_pillar" AS ENUM('physical', 'social', 'discipline', 'mental', 'intellect', 'ambition');
  CREATE TYPE "public"."enum__users_v_version_frictions" AS ENUM('scrolling', 'promises', 'empty', 'disconnected', 'overthinking', 'potential');
  CREATE TYPE "public"."enum__users_v_version_rituals_pillar" AS ENUM('physical', 'social', 'discipline', 'mental', 'intellect', 'ambition');
  CREATE TYPE "public"."enum__users_v_version_logged_moments_pillar" AS ENUM('physical', 'social', 'discipline', 'mental', 'intellect', 'ambition');
  CREATE TYPE "public"."enum__users_v_version_membership_status" AS ENUM('free', 'whop_member', 'founder');
  CREATE TYPE "public"."enum__users_v_version_anchor_pillar" AS ENUM('physical', 'social', 'discipline', 'mental', 'intellect', 'ambition');
  CREATE TYPE "public"."enum__users_v_version_pace" AS ENUM('gentle', 'steady', 'deep');
  CREATE TYPE "public"."enum__users_v_version_season" AS ENUM('rebuilding', 'drifting', 'restless', 'juggling');
  CREATE TYPE "public"."enum__users_v_version_best_time" AS ENUM('morning', 'midday', 'evening');
  CREATE TYPE "public"."enum__users_v_version_motivation" AS ENUM('visual', 'gentle-nudge', 'self-trust', 'purpose');
  CREATE TYPE "public"."enum__users_v_version_mood" AS ENUM('grounded', 'clear', 'tender', 'fired-up', 'foggy');
  CREATE TYPE "public"."enum__users_v_version_weekly_quest_pillar" AS ENUM('physical', 'social', 'discipline', 'mental', 'intellect', 'ambition');
  CREATE TYPE "public"."enum_daily_reflections_mood" AS ENUM('grounded', 'clear', 'tender', 'fired-up', 'foggy');
  CREATE TYPE "public"."enum__daily_reflections_v_version_mood" AS ENUM('grounded', 'clear', 'tender', 'fired-up', 'foggy');
  CREATE TYPE "public"."enum_activity_events_event_type" AS ENUM('onboarding_started', 'blueprint_revealed', 'account_created', 'signed_in', 'ritual_completed', 'win_logged', 'quest_completed', 'day_sealed');
  CREATE TYPE "public"."enum_activity_events_pillar" AS ENUM('physical', 'social', 'discipline', 'mental', 'intellect', 'ambition');
  CREATE TYPE "public"."enum__activity_events_v_version_event_type" AS ENUM('onboarding_started', 'blueprint_revealed', 'account_created', 'signed_in', 'ritual_completed', 'win_logged', 'quest_completed', 'day_sealed');
  CREATE TYPE "public"."enum__activity_events_v_version_pillar" AS ENUM('physical', 'social', 'discipline', 'mental', 'intellect', 'ambition');
  CREATE TYPE "public"."enum_payload_llm_instructions_entity_type" AS ENUM('collection', 'global');
  CREATE TABLE "admins_sessions" (
  	"_order" integer NOT NULL,
  	"_parent_id" integer NOT NULL,
  	"id" varchar PRIMARY KEY NOT NULL,
  	"created_at" timestamp(3) with time zone,
  	"expires_at" timestamp(3) with time zone NOT NULL,
  	"refresh_count" numeric,
  	"refreshed_at" timestamp(3) with time zone,
  	"label" varchar,
  	"type" varchar,
  	"metadata" jsonb
  );
  
  CREATE TABLE "admins" (
  	"id" serial PRIMARY KEY NOT NULL,
  	"updated_at" timestamp(3) with time zone DEFAULT now() NOT NULL,
  	"created_at" timestamp(3) with time zone DEFAULT now() NOT NULL,
  	"email" varchar NOT NULL,
  	"reset_password_token" varchar,
  	"reset_password_expiration" timestamp(3) with time zone,
  	"salt" varchar,
  	"hash" varchar,
  	"reset_password_requested_at" timestamp(3) with time zone,
  	"login_attempts" numeric DEFAULT 0,
  	"lock_until" timestamp(3) with time zone
  );
  
  CREATE TABLE "admins_rels" (
  	"id" serial PRIMARY KEY NOT NULL,
  	"order" integer,
  	"parent_id" integer NOT NULL,
  	"path" varchar NOT NULL,
  	"admins_id" integer,
  	"users_id" integer
  );
  
  CREATE TABLE "users_frictions" (
  	"order" integer NOT NULL,
  	"parent_id" integer NOT NULL,
  	"value" "enum_users_frictions",
  	"id" serial PRIMARY KEY NOT NULL
  );
  
  CREATE TABLE "users_rituals" (
  	"_order" integer NOT NULL,
  	"_parent_id" integer NOT NULL,
  	"id" varchar PRIMARY KEY NOT NULL,
  	"ritual_id" varchar NOT NULL,
  	"title" varchar NOT NULL,
  	"subtitle" varchar,
  	"pillar" "enum_users_rituals_pillar" NOT NULL,
  	"minutes" numeric DEFAULT 10 NOT NULL,
  	"xp" numeric DEFAULT 8 NOT NULL,
  	"completed" boolean DEFAULT false,
  	"is_custom" boolean DEFAULT false
  );
  
  CREATE TABLE "users_logged_moments" (
  	"_order" integer NOT NULL,
  	"_parent_id" integer NOT NULL,
  	"id" varchar PRIMARY KEY NOT NULL,
  	"moment_id" varchar NOT NULL,
  	"title" varchar NOT NULL,
  	"pillar" "enum_users_logged_moments_pillar" NOT NULL,
  	"xp" numeric DEFAULT 6 NOT NULL,
  	"time_label" varchar
  );
  
  CREATE TABLE "users_sessions" (
  	"_order" integer NOT NULL,
  	"_parent_id" integer NOT NULL,
  	"id" varchar PRIMARY KEY NOT NULL,
  	"created_at" timestamp(3) with time zone,
  	"expires_at" timestamp(3) with time zone NOT NULL,
  	"refresh_count" numeric,
  	"refreshed_at" timestamp(3) with time zone,
  	"label" varchar,
  	"type" varchar,
  	"metadata" jsonb
  );
  
  CREATE TABLE "users" (
  	"id" serial PRIMARY KEY NOT NULL,
  	"name" varchar DEFAULT 'Explorer' NOT NULL,
  	"membership_status" "enum_users_membership_status" DEFAULT 'free',
  	"whop_member_id" varchar,
  	"archetype_level" numeric DEFAULT 1,
  	"archetype_title" varchar DEFAULT 'THE STARTER',
  	"rhythm_days" numeric DEFAULT 1,
  	"anchor_pillar" "enum_users_anchor_pillar" DEFAULT 'discipline',
  	"pace" "enum_users_pace" DEFAULT 'steady',
  	"season" "enum_users_season" DEFAULT 'restless',
  	"best_time" "enum_users_best_time" DEFAULT 'morning',
  	"motivation" "enum_users_motivation" DEFAULT 'visual',
  	"future_promise" varchar DEFAULT 'building the quiet confidence that comes from keeping my word.',
  	"mood" "enum_users_mood" DEFAULT 'grounded',
  	"last_active_date" varchar,
  	"day_closed" boolean DEFAULT false,
  	"evening_reflection" varchar,
  	"baseline_scores_physical" numeric DEFAULT 30,
  	"baseline_scores_social" numeric DEFAULT 30,
  	"baseline_scores_discipline" numeric DEFAULT 30,
  	"baseline_scores_mental" numeric DEFAULT 30,
  	"baseline_scores_intellect" numeric DEFAULT 30,
  	"baseline_scores_ambition" numeric DEFAULT 30,
  	"scores_physical" numeric DEFAULT 30,
  	"scores_social" numeric DEFAULT 30,
  	"scores_discipline" numeric DEFAULT 30,
  	"scores_mental" numeric DEFAULT 30,
  	"scores_intellect" numeric DEFAULT 30,
  	"scores_ambition" numeric DEFAULT 30,
  	"today_delta_physical" numeric DEFAULT 0,
  	"today_delta_social" numeric DEFAULT 0,
  	"today_delta_discipline" numeric DEFAULT 0,
  	"today_delta_mental" numeric DEFAULT 0,
  	"today_delta_intellect" numeric DEFAULT 0,
  	"today_delta_ambition" numeric DEFAULT 0,
  	"week_dots" jsonb DEFAULT '["upcoming","upcoming","upcoming","upcoming","upcoming","upcoming","today"]'::jsonb,
  	"weekly_quest_quest_id" varchar,
  	"weekly_quest_title" varchar,
  	"weekly_quest_description" varchar,
  	"weekly_quest_pillar" "enum_users_weekly_quest_pillar",
  	"weekly_quest_xp" numeric DEFAULT 15,
  	"weekly_quest_completed" boolean DEFAULT false,
  	"updated_at" timestamp(3) with time zone DEFAULT now() NOT NULL,
  	"created_at" timestamp(3) with time zone DEFAULT now() NOT NULL,
  	"email" varchar NOT NULL,
  	"reset_password_token" varchar,
  	"reset_password_expiration" timestamp(3) with time zone,
  	"salt" varchar,
  	"hash" varchar,
  	"reset_password_requested_at" timestamp(3) with time zone,
  	"login_attempts" numeric DEFAULT 0,
  	"lock_until" timestamp(3) with time zone
  );
  
  CREATE TABLE "users_rels" (
  	"id" serial PRIMARY KEY NOT NULL,
  	"order" integer,
  	"parent_id" integer NOT NULL,
  	"path" varchar NOT NULL,
  	"admins_id" integer,
  	"users_id" integer
  );
  
  CREATE TABLE "_users_v_version_frictions" (
  	"order" integer NOT NULL,
  	"parent_id" integer NOT NULL,
  	"value" "enum__users_v_version_frictions",
  	"id" serial PRIMARY KEY NOT NULL
  );
  
  CREATE TABLE "_users_v_version_rituals" (
  	"_order" integer NOT NULL,
  	"_parent_id" integer NOT NULL,
  	"id" serial PRIMARY KEY NOT NULL,
  	"ritual_id" varchar NOT NULL,
  	"title" varchar NOT NULL,
  	"subtitle" varchar,
  	"pillar" "enum__users_v_version_rituals_pillar" NOT NULL,
  	"minutes" numeric DEFAULT 10 NOT NULL,
  	"xp" numeric DEFAULT 8 NOT NULL,
  	"completed" boolean DEFAULT false,
  	"is_custom" boolean DEFAULT false,
  	"_uuid" varchar
  );
  
  CREATE TABLE "_users_v_version_logged_moments" (
  	"_order" integer NOT NULL,
  	"_parent_id" integer NOT NULL,
  	"id" serial PRIMARY KEY NOT NULL,
  	"moment_id" varchar NOT NULL,
  	"title" varchar NOT NULL,
  	"pillar" "enum__users_v_version_logged_moments_pillar" NOT NULL,
  	"xp" numeric DEFAULT 6 NOT NULL,
  	"time_label" varchar,
  	"_uuid" varchar
  );
  
  CREATE TABLE "_users_v_version_sessions" (
  	"_order" integer NOT NULL,
  	"_parent_id" integer NOT NULL,
  	"id" serial PRIMARY KEY NOT NULL,
  	"_uuid" varchar NOT NULL,
  	"created_at" timestamp(3) with time zone,
  	"expires_at" timestamp(3) with time zone NOT NULL,
  	"refresh_count" numeric,
  	"refreshed_at" timestamp(3) with time zone,
  	"label" varchar,
  	"type" varchar,
  	"metadata" jsonb
  );
  
  CREATE TABLE "_users_v" (
  	"id" serial PRIMARY KEY NOT NULL,
  	"parent_id" integer,
  	"version_name" varchar DEFAULT 'Explorer' NOT NULL,
  	"version_membership_status" "enum__users_v_version_membership_status" DEFAULT 'free',
  	"version_whop_member_id" varchar,
  	"version_archetype_level" numeric DEFAULT 1,
  	"version_archetype_title" varchar DEFAULT 'THE STARTER',
  	"version_rhythm_days" numeric DEFAULT 1,
  	"version_anchor_pillar" "enum__users_v_version_anchor_pillar" DEFAULT 'discipline',
  	"version_pace" "enum__users_v_version_pace" DEFAULT 'steady',
  	"version_season" "enum__users_v_version_season" DEFAULT 'restless',
  	"version_best_time" "enum__users_v_version_best_time" DEFAULT 'morning',
  	"version_motivation" "enum__users_v_version_motivation" DEFAULT 'visual',
  	"version_future_promise" varchar DEFAULT 'building the quiet confidence that comes from keeping my word.',
  	"version_mood" "enum__users_v_version_mood" DEFAULT 'grounded',
  	"version_last_active_date" varchar,
  	"version_day_closed" boolean DEFAULT false,
  	"version_evening_reflection" varchar,
  	"version_baseline_scores_physical" numeric DEFAULT 30,
  	"version_baseline_scores_social" numeric DEFAULT 30,
  	"version_baseline_scores_discipline" numeric DEFAULT 30,
  	"version_baseline_scores_mental" numeric DEFAULT 30,
  	"version_baseline_scores_intellect" numeric DEFAULT 30,
  	"version_baseline_scores_ambition" numeric DEFAULT 30,
  	"version_scores_physical" numeric DEFAULT 30,
  	"version_scores_social" numeric DEFAULT 30,
  	"version_scores_discipline" numeric DEFAULT 30,
  	"version_scores_mental" numeric DEFAULT 30,
  	"version_scores_intellect" numeric DEFAULT 30,
  	"version_scores_ambition" numeric DEFAULT 30,
  	"version_today_delta_physical" numeric DEFAULT 0,
  	"version_today_delta_social" numeric DEFAULT 0,
  	"version_today_delta_discipline" numeric DEFAULT 0,
  	"version_today_delta_mental" numeric DEFAULT 0,
  	"version_today_delta_intellect" numeric DEFAULT 0,
  	"version_today_delta_ambition" numeric DEFAULT 0,
  	"version_week_dots" jsonb DEFAULT '["upcoming","upcoming","upcoming","upcoming","upcoming","upcoming","today"]'::jsonb,
  	"version_weekly_quest_quest_id" varchar,
  	"version_weekly_quest_title" varchar,
  	"version_weekly_quest_description" varchar,
  	"version_weekly_quest_pillar" "enum__users_v_version_weekly_quest_pillar",
  	"version_weekly_quest_xp" numeric DEFAULT 15,
  	"version_weekly_quest_completed" boolean DEFAULT false,
  	"version_updated_at" timestamp(3) with time zone,
  	"version_created_at" timestamp(3) with time zone,
  	"version_email" varchar NOT NULL,
  	"version_reset_password_token" varchar,
  	"version_reset_password_expiration" timestamp(3) with time zone,
  	"version_salt" varchar,
  	"version_hash" varchar,
  	"version_reset_password_requested_at" timestamp(3) with time zone,
  	"version_login_attempts" numeric DEFAULT 0,
  	"version_lock_until" timestamp(3) with time zone,
  	"created_at" timestamp(3) with time zone DEFAULT now() NOT NULL,
  	"updated_at" timestamp(3) with time zone DEFAULT now() NOT NULL
  );
  
  CREATE TABLE "_users_v_rels" (
  	"id" serial PRIMARY KEY NOT NULL,
  	"order" integer,
  	"parent_id" integer NOT NULL,
  	"path" varchar NOT NULL,
  	"admins_id" integer,
  	"users_id" integer
  );
  
  CREATE TABLE "daily_reflections" (
  	"id" serial PRIMARY KEY NOT NULL,
  	"user_id" integer NOT NULL,
  	"date_key" varchar NOT NULL,
  	"reflection" varchar NOT NULL,
  	"mood" "enum_daily_reflections_mood" DEFAULT 'grounded',
  	"rituals_completed" numeric DEFAULT 0,
  	"xp_earned" numeric DEFAULT 0,
  	"archetype_title" varchar,
  	"updated_at" timestamp(3) with time zone DEFAULT now() NOT NULL,
  	"created_at" timestamp(3) with time zone DEFAULT now() NOT NULL
  );
  
  CREATE TABLE "daily_reflections_rels" (
  	"id" serial PRIMARY KEY NOT NULL,
  	"order" integer,
  	"parent_id" integer NOT NULL,
  	"path" varchar NOT NULL,
  	"admins_id" integer,
  	"users_id" integer
  );
  
  CREATE TABLE "_daily_reflections_v" (
  	"id" serial PRIMARY KEY NOT NULL,
  	"parent_id" integer,
  	"version_user_id" integer NOT NULL,
  	"version_date_key" varchar NOT NULL,
  	"version_reflection" varchar NOT NULL,
  	"version_mood" "enum__daily_reflections_v_version_mood" DEFAULT 'grounded',
  	"version_rituals_completed" numeric DEFAULT 0,
  	"version_xp_earned" numeric DEFAULT 0,
  	"version_archetype_title" varchar,
  	"version_updated_at" timestamp(3) with time zone,
  	"version_created_at" timestamp(3) with time zone,
  	"created_at" timestamp(3) with time zone DEFAULT now() NOT NULL,
  	"updated_at" timestamp(3) with time zone DEFAULT now() NOT NULL
  );
  
  CREATE TABLE "_daily_reflections_v_rels" (
  	"id" serial PRIMARY KEY NOT NULL,
  	"order" integer,
  	"parent_id" integer NOT NULL,
  	"path" varchar NOT NULL,
  	"admins_id" integer,
  	"users_id" integer
  );
  
  CREATE TABLE "activity_events" (
  	"id" serial PRIMARY KEY NOT NULL,
  	"event_type" "enum_activity_events_event_type" NOT NULL,
  	"label" varchar NOT NULL,
  	"user_id" integer,
  	"pillar" "enum_activity_events_pillar",
  	"metadata" jsonb,
  	"updated_at" timestamp(3) with time zone DEFAULT now() NOT NULL,
  	"created_at" timestamp(3) with time zone DEFAULT now() NOT NULL
  );
  
  CREATE TABLE "activity_events_rels" (
  	"id" serial PRIMARY KEY NOT NULL,
  	"order" integer,
  	"parent_id" integer NOT NULL,
  	"path" varchar NOT NULL,
  	"admins_id" integer,
  	"users_id" integer
  );
  
  CREATE TABLE "_activity_events_v" (
  	"id" serial PRIMARY KEY NOT NULL,
  	"parent_id" integer,
  	"version_event_type" "enum__activity_events_v_version_event_type" NOT NULL,
  	"version_label" varchar NOT NULL,
  	"version_user_id" integer,
  	"version_pillar" "enum__activity_events_v_version_pillar",
  	"version_metadata" jsonb,
  	"version_updated_at" timestamp(3) with time zone,
  	"version_created_at" timestamp(3) with time zone,
  	"created_at" timestamp(3) with time zone DEFAULT now() NOT NULL,
  	"updated_at" timestamp(3) with time zone DEFAULT now() NOT NULL
  );
  
  CREATE TABLE "_activity_events_v_rels" (
  	"id" serial PRIMARY KEY NOT NULL,
  	"order" integer,
  	"parent_id" integer NOT NULL,
  	"path" varchar NOT NULL,
  	"admins_id" integer,
  	"users_id" integer
  );
  
  CREATE TABLE "media" (
  	"id" serial PRIMARY KEY NOT NULL,
  	"alt" varchar NOT NULL,
  	"_h_folders_id" integer,
  	"prefix" varchar DEFAULT '',
  	"_objectkey" varchar,
  	"updated_at" timestamp(3) with time zone DEFAULT now() NOT NULL,
  	"created_at" timestamp(3) with time zone DEFAULT now() NOT NULL,
  	"url" varchar,
  	"thumbnail_u_r_l" varchar,
  	"filename" varchar,
  	"mime_type" varchar,
  	"filesize" numeric,
  	"width" numeric,
  	"height" numeric,
  	"_stored" boolean,
  	"_transforms" jsonb,
  	"original_filename" varchar,
  	"original_url" varchar,
  	"original_mime_type" varchar,
  	"original_filesize" numeric,
  	"original_width" numeric,
  	"original_height" numeric,
  	"original_prefix" varchar,
  	"original__objectkey" varchar,
  	"original__stored" boolean,
  	"focal_x" numeric,
  	"focal_y" numeric
  );
  
  CREATE TABLE "media_rels" (
  	"id" serial PRIMARY KEY NOT NULL,
  	"order" integer,
  	"parent_id" integer NOT NULL,
  	"path" varchar NOT NULL,
  	"tags_id" integer,
  	"admins_id" integer,
  	"users_id" integer
  );
  
  CREATE TABLE "_media_v" (
  	"id" serial PRIMARY KEY NOT NULL,
  	"parent_id" integer,
  	"version_alt" varchar NOT NULL,
  	"version__h_folders_id" integer,
  	"version_prefix" varchar DEFAULT '',
  	"version__objectkey" varchar,
  	"version_updated_at" timestamp(3) with time zone,
  	"version_created_at" timestamp(3) with time zone,
  	"version_url" varchar,
  	"version_thumbnail_u_r_l" varchar,
  	"version_filename" varchar,
  	"version_mime_type" varchar,
  	"version_filesize" numeric,
  	"version_width" numeric,
  	"version_height" numeric,
  	"version__stored" boolean,
  	"version__transforms" jsonb,
  	"version_original_filename" varchar,
  	"version_original_url" varchar,
  	"version_original_mime_type" varchar,
  	"version_original_filesize" numeric,
  	"version_original_width" numeric,
  	"version_original_height" numeric,
  	"version_original_prefix" varchar,
  	"version_original__objectkey" varchar,
  	"version_original__stored" boolean,
  	"version_focal_x" numeric,
  	"version_focal_y" numeric,
  	"created_at" timestamp(3) with time zone DEFAULT now() NOT NULL,
  	"updated_at" timestamp(3) with time zone DEFAULT now() NOT NULL
  );
  
  CREATE TABLE "_media_v_rels" (
  	"id" serial PRIMARY KEY NOT NULL,
  	"order" integer,
  	"parent_id" integer NOT NULL,
  	"path" varchar NOT NULL,
  	"tags_id" integer,
  	"admins_id" integer,
  	"users_id" integer
  );
  
  CREATE TABLE "folders" (
  	"id" serial PRIMARY KEY NOT NULL,
  	"_h_folders_id" integer,
  	"name" varchar NOT NULL,
  	"updated_at" timestamp(3) with time zone DEFAULT now() NOT NULL,
  	"created_at" timestamp(3) with time zone DEFAULT now() NOT NULL
  );
  
  CREATE TABLE "folders_rels" (
  	"id" serial PRIMARY KEY NOT NULL,
  	"order" integer,
  	"parent_id" integer NOT NULL,
  	"path" varchar NOT NULL,
  	"admins_id" integer,
  	"users_id" integer
  );
  
  CREATE TABLE "_folders_v" (
  	"id" serial PRIMARY KEY NOT NULL,
  	"parent_id" integer,
  	"version__h_folders_id" integer,
  	"version_name" varchar NOT NULL,
  	"version_updated_at" timestamp(3) with time zone,
  	"version_created_at" timestamp(3) with time zone,
  	"created_at" timestamp(3) with time zone DEFAULT now() NOT NULL,
  	"updated_at" timestamp(3) with time zone DEFAULT now() NOT NULL
  );
  
  CREATE TABLE "_folders_v_rels" (
  	"id" serial PRIMARY KEY NOT NULL,
  	"order" integer,
  	"parent_id" integer NOT NULL,
  	"path" varchar NOT NULL,
  	"admins_id" integer,
  	"users_id" integer
  );
  
  CREATE TABLE "tags" (
  	"id" serial PRIMARY KEY NOT NULL,
  	"_h_tags_id" integer,
  	"name" varchar NOT NULL,
  	"updated_at" timestamp(3) with time zone DEFAULT now() NOT NULL,
  	"created_at" timestamp(3) with time zone DEFAULT now() NOT NULL
  );
  
  CREATE TABLE "tags_rels" (
  	"id" serial PRIMARY KEY NOT NULL,
  	"order" integer,
  	"parent_id" integer NOT NULL,
  	"path" varchar NOT NULL,
  	"admins_id" integer,
  	"users_id" integer
  );
  
  CREATE TABLE "_tags_v" (
  	"id" serial PRIMARY KEY NOT NULL,
  	"parent_id" integer,
  	"version__h_tags_id" integer,
  	"version_name" varchar NOT NULL,
  	"version_updated_at" timestamp(3) with time zone,
  	"version_created_at" timestamp(3) with time zone,
  	"created_at" timestamp(3) with time zone DEFAULT now() NOT NULL,
  	"updated_at" timestamp(3) with time zone DEFAULT now() NOT NULL
  );
  
  CREATE TABLE "_tags_v_rels" (
  	"id" serial PRIMARY KEY NOT NULL,
  	"order" integer,
  	"parent_id" integer NOT NULL,
  	"path" varchar NOT NULL,
  	"admins_id" integer,
  	"users_id" integer
  );
  
  CREATE TABLE "payload_kv" (
  	"id" serial PRIMARY KEY NOT NULL,
  	"key" varchar NOT NULL,
  	"data" jsonb NOT NULL
  );
  
  CREATE TABLE "payload_locked_documents" (
  	"id" serial PRIMARY KEY NOT NULL,
  	"global_slug" varchar,
  	"updated_at" timestamp(3) with time zone DEFAULT now() NOT NULL,
  	"created_at" timestamp(3) with time zone DEFAULT now() NOT NULL
  );
  
  CREATE TABLE "payload_locked_documents_rels" (
  	"id" serial PRIMARY KEY NOT NULL,
  	"order" integer,
  	"parent_id" integer NOT NULL,
  	"path" varchar NOT NULL,
  	"admins_id" integer,
  	"users_id" integer,
  	"daily_reflections_id" integer,
  	"activity_events_id" integer,
  	"media_id" integer,
  	"folders_id" integer,
  	"tags_id" integer
  );
  
  CREATE TABLE "payload_preferences" (
  	"id" serial PRIMARY KEY NOT NULL,
  	"key" varchar,
  	"value" jsonb,
  	"updated_at" timestamp(3) with time zone DEFAULT now() NOT NULL,
  	"created_at" timestamp(3) with time zone DEFAULT now() NOT NULL
  );
  
  CREATE TABLE "payload_preferences_rels" (
  	"id" serial PRIMARY KEY NOT NULL,
  	"order" integer,
  	"parent_id" integer NOT NULL,
  	"path" varchar NOT NULL,
  	"admins_id" integer,
  	"users_id" integer
  );
  
  CREATE TABLE "payload_migrations" (
  	"id" serial PRIMARY KEY NOT NULL,
  	"name" varchar,
  	"batch" numeric,
  	"updated_at" timestamp(3) with time zone DEFAULT now() NOT NULL,
  	"created_at" timestamp(3) with time zone DEFAULT now() NOT NULL
  );
  
  CREATE TABLE "payload_llm_instructions" (
  	"id" varchar PRIMARY KEY NOT NULL,
  	"entity_slug" varchar NOT NULL,
  	"entity_type" "enum_payload_llm_instructions_entity_type" NOT NULL,
  	"additional_instructions" varchar,
  	"updated_at" timestamp(3) with time zone DEFAULT now() NOT NULL,
  	"created_at" timestamp(3) with time zone DEFAULT now() NOT NULL
  );
  
  CREATE TABLE "payload_llm_instructions_rels" (
  	"id" serial PRIMARY KEY NOT NULL,
  	"order" integer,
  	"parent_id" varchar NOT NULL,
  	"path" varchar NOT NULL,
  	"admins_id" integer,
  	"users_id" integer
  );
  
  ALTER TABLE "admins_sessions" ADD CONSTRAINT "admins_sessions_parent_id_fk" FOREIGN KEY ("_parent_id") REFERENCES "public"."admins"("id") ON DELETE cascade ON UPDATE no action;
  ALTER TABLE "admins_rels" ADD CONSTRAINT "admins_rels_parent_fk" FOREIGN KEY ("parent_id") REFERENCES "public"."admins"("id") ON DELETE cascade ON UPDATE no action;
  ALTER TABLE "admins_rels" ADD CONSTRAINT "admins_rels_admins_fk" FOREIGN KEY ("admins_id") REFERENCES "public"."admins"("id") ON DELETE cascade ON UPDATE no action;
  ALTER TABLE "admins_rels" ADD CONSTRAINT "admins_rels_users_fk" FOREIGN KEY ("users_id") REFERENCES "public"."users"("id") ON DELETE cascade ON UPDATE no action;
  ALTER TABLE "users_frictions" ADD CONSTRAINT "users_frictions_parent_fk" FOREIGN KEY ("parent_id") REFERENCES "public"."users"("id") ON DELETE cascade ON UPDATE no action;
  ALTER TABLE "users_rituals" ADD CONSTRAINT "users_rituals_parent_id_fk" FOREIGN KEY ("_parent_id") REFERENCES "public"."users"("id") ON DELETE cascade ON UPDATE no action;
  ALTER TABLE "users_logged_moments" ADD CONSTRAINT "users_logged_moments_parent_id_fk" FOREIGN KEY ("_parent_id") REFERENCES "public"."users"("id") ON DELETE cascade ON UPDATE no action;
  ALTER TABLE "users_sessions" ADD CONSTRAINT "users_sessions_parent_id_fk" FOREIGN KEY ("_parent_id") REFERENCES "public"."users"("id") ON DELETE cascade ON UPDATE no action;
  ALTER TABLE "users_rels" ADD CONSTRAINT "users_rels_parent_fk" FOREIGN KEY ("parent_id") REFERENCES "public"."users"("id") ON DELETE cascade ON UPDATE no action;
  ALTER TABLE "users_rels" ADD CONSTRAINT "users_rels_admins_fk" FOREIGN KEY ("admins_id") REFERENCES "public"."admins"("id") ON DELETE cascade ON UPDATE no action;
  ALTER TABLE "users_rels" ADD CONSTRAINT "users_rels_users_fk" FOREIGN KEY ("users_id") REFERENCES "public"."users"("id") ON DELETE cascade ON UPDATE no action;
  ALTER TABLE "_users_v_version_frictions" ADD CONSTRAINT "_users_v_version_frictions_parent_fk" FOREIGN KEY ("parent_id") REFERENCES "public"."_users_v"("id") ON DELETE cascade ON UPDATE no action;
  ALTER TABLE "_users_v_version_rituals" ADD CONSTRAINT "_users_v_version_rituals_parent_id_fk" FOREIGN KEY ("_parent_id") REFERENCES "public"."_users_v"("id") ON DELETE cascade ON UPDATE no action;
  ALTER TABLE "_users_v_version_logged_moments" ADD CONSTRAINT "_users_v_version_logged_moments_parent_id_fk" FOREIGN KEY ("_parent_id") REFERENCES "public"."_users_v"("id") ON DELETE cascade ON UPDATE no action;
  ALTER TABLE "_users_v_version_sessions" ADD CONSTRAINT "_users_v_version_sessions_parent_id_fk" FOREIGN KEY ("_parent_id") REFERENCES "public"."_users_v"("id") ON DELETE cascade ON UPDATE no action;
  ALTER TABLE "_users_v" ADD CONSTRAINT "_users_v_parent_id_users_id_fk" FOREIGN KEY ("parent_id") REFERENCES "public"."users"("id") ON DELETE set null ON UPDATE no action;
  ALTER TABLE "_users_v_rels" ADD CONSTRAINT "_users_v_rels_parent_fk" FOREIGN KEY ("parent_id") REFERENCES "public"."_users_v"("id") ON DELETE cascade ON UPDATE no action;
  ALTER TABLE "_users_v_rels" ADD CONSTRAINT "_users_v_rels_admins_fk" FOREIGN KEY ("admins_id") REFERENCES "public"."admins"("id") ON DELETE cascade ON UPDATE no action;
  ALTER TABLE "_users_v_rels" ADD CONSTRAINT "_users_v_rels_users_fk" FOREIGN KEY ("users_id") REFERENCES "public"."users"("id") ON DELETE cascade ON UPDATE no action;
  ALTER TABLE "daily_reflections" ADD CONSTRAINT "daily_reflections_user_id_users_id_fk" FOREIGN KEY ("user_id") REFERENCES "public"."users"("id") ON DELETE set null ON UPDATE no action;
  ALTER TABLE "daily_reflections_rels" ADD CONSTRAINT "daily_reflections_rels_parent_fk" FOREIGN KEY ("parent_id") REFERENCES "public"."daily_reflections"("id") ON DELETE cascade ON UPDATE no action;
  ALTER TABLE "daily_reflections_rels" ADD CONSTRAINT "daily_reflections_rels_admins_fk" FOREIGN KEY ("admins_id") REFERENCES "public"."admins"("id") ON DELETE cascade ON UPDATE no action;
  ALTER TABLE "daily_reflections_rels" ADD CONSTRAINT "daily_reflections_rels_users_fk" FOREIGN KEY ("users_id") REFERENCES "public"."users"("id") ON DELETE cascade ON UPDATE no action;
  ALTER TABLE "_daily_reflections_v" ADD CONSTRAINT "_daily_reflections_v_parent_id_daily_reflections_id_fk" FOREIGN KEY ("parent_id") REFERENCES "public"."daily_reflections"("id") ON DELETE set null ON UPDATE no action;
  ALTER TABLE "_daily_reflections_v" ADD CONSTRAINT "_daily_reflections_v_version_user_id_users_id_fk" FOREIGN KEY ("version_user_id") REFERENCES "public"."users"("id") ON DELETE set null ON UPDATE no action;
  ALTER TABLE "_daily_reflections_v_rels" ADD CONSTRAINT "_daily_reflections_v_rels_parent_fk" FOREIGN KEY ("parent_id") REFERENCES "public"."_daily_reflections_v"("id") ON DELETE cascade ON UPDATE no action;
  ALTER TABLE "_daily_reflections_v_rels" ADD CONSTRAINT "_daily_reflections_v_rels_admins_fk" FOREIGN KEY ("admins_id") REFERENCES "public"."admins"("id") ON DELETE cascade ON UPDATE no action;
  ALTER TABLE "_daily_reflections_v_rels" ADD CONSTRAINT "_daily_reflections_v_rels_users_fk" FOREIGN KEY ("users_id") REFERENCES "public"."users"("id") ON DELETE cascade ON UPDATE no action;
  ALTER TABLE "activity_events" ADD CONSTRAINT "activity_events_user_id_users_id_fk" FOREIGN KEY ("user_id") REFERENCES "public"."users"("id") ON DELETE set null ON UPDATE no action;
  ALTER TABLE "activity_events_rels" ADD CONSTRAINT "activity_events_rels_parent_fk" FOREIGN KEY ("parent_id") REFERENCES "public"."activity_events"("id") ON DELETE cascade ON UPDATE no action;
  ALTER TABLE "activity_events_rels" ADD CONSTRAINT "activity_events_rels_admins_fk" FOREIGN KEY ("admins_id") REFERENCES "public"."admins"("id") ON DELETE cascade ON UPDATE no action;
  ALTER TABLE "activity_events_rels" ADD CONSTRAINT "activity_events_rels_users_fk" FOREIGN KEY ("users_id") REFERENCES "public"."users"("id") ON DELETE cascade ON UPDATE no action;
  ALTER TABLE "_activity_events_v" ADD CONSTRAINT "_activity_events_v_parent_id_activity_events_id_fk" FOREIGN KEY ("parent_id") REFERENCES "public"."activity_events"("id") ON DELETE set null ON UPDATE no action;
  ALTER TABLE "_activity_events_v" ADD CONSTRAINT "_activity_events_v_version_user_id_users_id_fk" FOREIGN KEY ("version_user_id") REFERENCES "public"."users"("id") ON DELETE set null ON UPDATE no action;
  ALTER TABLE "_activity_events_v_rels" ADD CONSTRAINT "_activity_events_v_rels_parent_fk" FOREIGN KEY ("parent_id") REFERENCES "public"."_activity_events_v"("id") ON DELETE cascade ON UPDATE no action;
  ALTER TABLE "_activity_events_v_rels" ADD CONSTRAINT "_activity_events_v_rels_admins_fk" FOREIGN KEY ("admins_id") REFERENCES "public"."admins"("id") ON DELETE cascade ON UPDATE no action;
  ALTER TABLE "_activity_events_v_rels" ADD CONSTRAINT "_activity_events_v_rels_users_fk" FOREIGN KEY ("users_id") REFERENCES "public"."users"("id") ON DELETE cascade ON UPDATE no action;
  ALTER TABLE "media" ADD CONSTRAINT "media__h_folders_id_folders_id_fk" FOREIGN KEY ("_h_folders_id") REFERENCES "public"."folders"("id") ON DELETE set null ON UPDATE no action;
  ALTER TABLE "media_rels" ADD CONSTRAINT "media_rels_parent_fk" FOREIGN KEY ("parent_id") REFERENCES "public"."media"("id") ON DELETE cascade ON UPDATE no action;
  ALTER TABLE "media_rels" ADD CONSTRAINT "media_rels_tags_fk" FOREIGN KEY ("tags_id") REFERENCES "public"."tags"("id") ON DELETE cascade ON UPDATE no action;
  ALTER TABLE "media_rels" ADD CONSTRAINT "media_rels_admins_fk" FOREIGN KEY ("admins_id") REFERENCES "public"."admins"("id") ON DELETE cascade ON UPDATE no action;
  ALTER TABLE "media_rels" ADD CONSTRAINT "media_rels_users_fk" FOREIGN KEY ("users_id") REFERENCES "public"."users"("id") ON DELETE cascade ON UPDATE no action;
  ALTER TABLE "_media_v" ADD CONSTRAINT "_media_v_parent_id_media_id_fk" FOREIGN KEY ("parent_id") REFERENCES "public"."media"("id") ON DELETE set null ON UPDATE no action;
  ALTER TABLE "_media_v" ADD CONSTRAINT "_media_v_version__h_folders_id_folders_id_fk" FOREIGN KEY ("version__h_folders_id") REFERENCES "public"."folders"("id") ON DELETE set null ON UPDATE no action;
  ALTER TABLE "_media_v_rels" ADD CONSTRAINT "_media_v_rels_parent_fk" FOREIGN KEY ("parent_id") REFERENCES "public"."_media_v"("id") ON DELETE cascade ON UPDATE no action;
  ALTER TABLE "_media_v_rels" ADD CONSTRAINT "_media_v_rels_tags_fk" FOREIGN KEY ("tags_id") REFERENCES "public"."tags"("id") ON DELETE cascade ON UPDATE no action;
  ALTER TABLE "_media_v_rels" ADD CONSTRAINT "_media_v_rels_admins_fk" FOREIGN KEY ("admins_id") REFERENCES "public"."admins"("id") ON DELETE cascade ON UPDATE no action;
  ALTER TABLE "_media_v_rels" ADD CONSTRAINT "_media_v_rels_users_fk" FOREIGN KEY ("users_id") REFERENCES "public"."users"("id") ON DELETE cascade ON UPDATE no action;
  ALTER TABLE "folders" ADD CONSTRAINT "folders__h_folders_id_folders_id_fk" FOREIGN KEY ("_h_folders_id") REFERENCES "public"."folders"("id") ON DELETE set null ON UPDATE no action;
  ALTER TABLE "folders_rels" ADD CONSTRAINT "folders_rels_parent_fk" FOREIGN KEY ("parent_id") REFERENCES "public"."folders"("id") ON DELETE cascade ON UPDATE no action;
  ALTER TABLE "folders_rels" ADD CONSTRAINT "folders_rels_admins_fk" FOREIGN KEY ("admins_id") REFERENCES "public"."admins"("id") ON DELETE cascade ON UPDATE no action;
  ALTER TABLE "folders_rels" ADD CONSTRAINT "folders_rels_users_fk" FOREIGN KEY ("users_id") REFERENCES "public"."users"("id") ON DELETE cascade ON UPDATE no action;
  ALTER TABLE "_folders_v" ADD CONSTRAINT "_folders_v_parent_id_folders_id_fk" FOREIGN KEY ("parent_id") REFERENCES "public"."folders"("id") ON DELETE set null ON UPDATE no action;
  ALTER TABLE "_folders_v" ADD CONSTRAINT "_folders_v_version__h_folders_id_folders_id_fk" FOREIGN KEY ("version__h_folders_id") REFERENCES "public"."folders"("id") ON DELETE set null ON UPDATE no action;
  ALTER TABLE "_folders_v_rels" ADD CONSTRAINT "_folders_v_rels_parent_fk" FOREIGN KEY ("parent_id") REFERENCES "public"."_folders_v"("id") ON DELETE cascade ON UPDATE no action;
  ALTER TABLE "_folders_v_rels" ADD CONSTRAINT "_folders_v_rels_admins_fk" FOREIGN KEY ("admins_id") REFERENCES "public"."admins"("id") ON DELETE cascade ON UPDATE no action;
  ALTER TABLE "_folders_v_rels" ADD CONSTRAINT "_folders_v_rels_users_fk" FOREIGN KEY ("users_id") REFERENCES "public"."users"("id") ON DELETE cascade ON UPDATE no action;
  ALTER TABLE "tags" ADD CONSTRAINT "tags__h_tags_id_tags_id_fk" FOREIGN KEY ("_h_tags_id") REFERENCES "public"."tags"("id") ON DELETE set null ON UPDATE no action;
  ALTER TABLE "tags_rels" ADD CONSTRAINT "tags_rels_parent_fk" FOREIGN KEY ("parent_id") REFERENCES "public"."tags"("id") ON DELETE cascade ON UPDATE no action;
  ALTER TABLE "tags_rels" ADD CONSTRAINT "tags_rels_admins_fk" FOREIGN KEY ("admins_id") REFERENCES "public"."admins"("id") ON DELETE cascade ON UPDATE no action;
  ALTER TABLE "tags_rels" ADD CONSTRAINT "tags_rels_users_fk" FOREIGN KEY ("users_id") REFERENCES "public"."users"("id") ON DELETE cascade ON UPDATE no action;
  ALTER TABLE "_tags_v" ADD CONSTRAINT "_tags_v_parent_id_tags_id_fk" FOREIGN KEY ("parent_id") REFERENCES "public"."tags"("id") ON DELETE set null ON UPDATE no action;
  ALTER TABLE "_tags_v" ADD CONSTRAINT "_tags_v_version__h_tags_id_tags_id_fk" FOREIGN KEY ("version__h_tags_id") REFERENCES "public"."tags"("id") ON DELETE set null ON UPDATE no action;
  ALTER TABLE "_tags_v_rels" ADD CONSTRAINT "_tags_v_rels_parent_fk" FOREIGN KEY ("parent_id") REFERENCES "public"."_tags_v"("id") ON DELETE cascade ON UPDATE no action;
  ALTER TABLE "_tags_v_rels" ADD CONSTRAINT "_tags_v_rels_admins_fk" FOREIGN KEY ("admins_id") REFERENCES "public"."admins"("id") ON DELETE cascade ON UPDATE no action;
  ALTER TABLE "_tags_v_rels" ADD CONSTRAINT "_tags_v_rels_users_fk" FOREIGN KEY ("users_id") REFERENCES "public"."users"("id") ON DELETE cascade ON UPDATE no action;
  ALTER TABLE "payload_locked_documents_rels" ADD CONSTRAINT "payload_locked_documents_rels_parent_fk" FOREIGN KEY ("parent_id") REFERENCES "public"."payload_locked_documents"("id") ON DELETE cascade ON UPDATE no action;
  ALTER TABLE "payload_locked_documents_rels" ADD CONSTRAINT "payload_locked_documents_rels_admins_fk" FOREIGN KEY ("admins_id") REFERENCES "public"."admins"("id") ON DELETE cascade ON UPDATE no action;
  ALTER TABLE "payload_locked_documents_rels" ADD CONSTRAINT "payload_locked_documents_rels_users_fk" FOREIGN KEY ("users_id") REFERENCES "public"."users"("id") ON DELETE cascade ON UPDATE no action;
  ALTER TABLE "payload_locked_documents_rels" ADD CONSTRAINT "payload_locked_documents_rels_daily_reflections_fk" FOREIGN KEY ("daily_reflections_id") REFERENCES "public"."daily_reflections"("id") ON DELETE cascade ON UPDATE no action;
  ALTER TABLE "payload_locked_documents_rels" ADD CONSTRAINT "payload_locked_documents_rels_activity_events_fk" FOREIGN KEY ("activity_events_id") REFERENCES "public"."activity_events"("id") ON DELETE cascade ON UPDATE no action;
  ALTER TABLE "payload_locked_documents_rels" ADD CONSTRAINT "payload_locked_documents_rels_media_fk" FOREIGN KEY ("media_id") REFERENCES "public"."media"("id") ON DELETE cascade ON UPDATE no action;
  ALTER TABLE "payload_locked_documents_rels" ADD CONSTRAINT "payload_locked_documents_rels_folders_fk" FOREIGN KEY ("folders_id") REFERENCES "public"."folders"("id") ON DELETE cascade ON UPDATE no action;
  ALTER TABLE "payload_locked_documents_rels" ADD CONSTRAINT "payload_locked_documents_rels_tags_fk" FOREIGN KEY ("tags_id") REFERENCES "public"."tags"("id") ON DELETE cascade ON UPDATE no action;
  ALTER TABLE "payload_preferences_rels" ADD CONSTRAINT "payload_preferences_rels_parent_fk" FOREIGN KEY ("parent_id") REFERENCES "public"."payload_preferences"("id") ON DELETE cascade ON UPDATE no action;
  ALTER TABLE "payload_preferences_rels" ADD CONSTRAINT "payload_preferences_rels_admins_fk" FOREIGN KEY ("admins_id") REFERENCES "public"."admins"("id") ON DELETE cascade ON UPDATE no action;
  ALTER TABLE "payload_preferences_rels" ADD CONSTRAINT "payload_preferences_rels_users_fk" FOREIGN KEY ("users_id") REFERENCES "public"."users"("id") ON DELETE cascade ON UPDATE no action;
  ALTER TABLE "payload_llm_instructions_rels" ADD CONSTRAINT "payload_llm_instructions_rels_parent_fk" FOREIGN KEY ("parent_id") REFERENCES "public"."payload_llm_instructions"("id") ON DELETE cascade ON UPDATE no action;
  ALTER TABLE "payload_llm_instructions_rels" ADD CONSTRAINT "payload_llm_instructions_rels_admins_fk" FOREIGN KEY ("admins_id") REFERENCES "public"."admins"("id") ON DELETE cascade ON UPDATE no action;
  ALTER TABLE "payload_llm_instructions_rels" ADD CONSTRAINT "payload_llm_instructions_rels_users_fk" FOREIGN KEY ("users_id") REFERENCES "public"."users"("id") ON DELETE cascade ON UPDATE no action;
  CREATE INDEX "admins_sessions_order_idx" ON "admins_sessions" USING btree ("_order");
  CREATE INDEX "admins_sessions_parent_id_idx" ON "admins_sessions" USING btree ("_parent_id");
  CREATE INDEX "admins_updated_at_idx" ON "admins" USING btree ("updated_at");
  CREATE INDEX "admins_created_at_idx" ON "admins" USING btree ("created_at");
  CREATE UNIQUE INDEX "admins_email_idx" ON "admins" USING btree ("email");
  CREATE INDEX "admins_rels_order_idx" ON "admins_rels" USING btree ("order");
  CREATE INDEX "admins_rels_parent_idx" ON "admins_rels" USING btree ("parent_id");
  CREATE INDEX "admins_rels_path_idx" ON "admins_rels" USING btree ("path");
  CREATE INDEX "admins_rels_admins_id_idx" ON "admins_rels" USING btree ("admins_id");
  CREATE INDEX "admins_rels_users_id_idx" ON "admins_rels" USING btree ("users_id");
  CREATE INDEX "users_frictions_order_idx" ON "users_frictions" USING btree ("order");
  CREATE INDEX "users_frictions_parent_idx" ON "users_frictions" USING btree ("parent_id");
  CREATE INDEX "users_rituals_order_idx" ON "users_rituals" USING btree ("_order");
  CREATE INDEX "users_rituals_parent_id_idx" ON "users_rituals" USING btree ("_parent_id");
  CREATE INDEX "users_logged_moments_order_idx" ON "users_logged_moments" USING btree ("_order");
  CREATE INDEX "users_logged_moments_parent_id_idx" ON "users_logged_moments" USING btree ("_parent_id");
  CREATE INDEX "users_sessions_order_idx" ON "users_sessions" USING btree ("_order");
  CREATE INDEX "users_sessions_parent_id_idx" ON "users_sessions" USING btree ("_parent_id");
  CREATE INDEX "users_updated_at_idx" ON "users" USING btree ("updated_at");
  CREATE INDEX "users_created_at_idx" ON "users" USING btree ("created_at");
  CREATE UNIQUE INDEX "users_email_idx" ON "users" USING btree ("email");
  CREATE INDEX "users_rels_order_idx" ON "users_rels" USING btree ("order");
  CREATE INDEX "users_rels_parent_idx" ON "users_rels" USING btree ("parent_id");
  CREATE INDEX "users_rels_path_idx" ON "users_rels" USING btree ("path");
  CREATE INDEX "users_rels_admins_id_idx" ON "users_rels" USING btree ("admins_id");
  CREATE INDEX "users_rels_users_id_idx" ON "users_rels" USING btree ("users_id");
  CREATE INDEX "_users_v_version_frictions_order_idx" ON "_users_v_version_frictions" USING btree ("order");
  CREATE INDEX "_users_v_version_frictions_parent_idx" ON "_users_v_version_frictions" USING btree ("parent_id");
  CREATE INDEX "_users_v_version_rituals_order_idx" ON "_users_v_version_rituals" USING btree ("_order");
  CREATE INDEX "_users_v_version_rituals_parent_id_idx" ON "_users_v_version_rituals" USING btree ("_parent_id");
  CREATE INDEX "_users_v_version_logged_moments_order_idx" ON "_users_v_version_logged_moments" USING btree ("_order");
  CREATE INDEX "_users_v_version_logged_moments_parent_id_idx" ON "_users_v_version_logged_moments" USING btree ("_parent_id");
  CREATE INDEX "_users_v_version_sessions_order_idx" ON "_users_v_version_sessions" USING btree ("_order");
  CREATE INDEX "_users_v_version_sessions_parent_id_idx" ON "_users_v_version_sessions" USING btree ("_parent_id");
  CREATE INDEX "_users_v_parent_idx" ON "_users_v" USING btree ("parent_id");
  CREATE INDEX "_users_v_version_version_updated_at_idx" ON "_users_v" USING btree ("version_updated_at");
  CREATE INDEX "_users_v_version_version_created_at_idx" ON "_users_v" USING btree ("version_created_at");
  CREATE INDEX "_users_v_version_version_email_idx" ON "_users_v" USING btree ("version_email");
  CREATE INDEX "_users_v_created_at_idx" ON "_users_v" USING btree ("created_at");
  CREATE INDEX "_users_v_updated_at_idx" ON "_users_v" USING btree ("updated_at");
  CREATE INDEX "_users_v_rels_order_idx" ON "_users_v_rels" USING btree ("order");
  CREATE INDEX "_users_v_rels_parent_idx" ON "_users_v_rels" USING btree ("parent_id");
  CREATE INDEX "_users_v_rels_path_idx" ON "_users_v_rels" USING btree ("path");
  CREATE INDEX "_users_v_rels_admins_id_idx" ON "_users_v_rels" USING btree ("admins_id");
  CREATE INDEX "_users_v_rels_users_id_idx" ON "_users_v_rels" USING btree ("users_id");
  CREATE INDEX "daily_reflections_user_idx" ON "daily_reflections" USING btree ("user_id");
  CREATE INDEX "daily_reflections_date_key_idx" ON "daily_reflections" USING btree ("date_key");
  CREATE INDEX "daily_reflections_updated_at_idx" ON "daily_reflections" USING btree ("updated_at");
  CREATE INDEX "daily_reflections_created_at_idx" ON "daily_reflections" USING btree ("created_at");
  CREATE INDEX "daily_reflections_rels_order_idx" ON "daily_reflections_rels" USING btree ("order");
  CREATE INDEX "daily_reflections_rels_parent_idx" ON "daily_reflections_rels" USING btree ("parent_id");
  CREATE INDEX "daily_reflections_rels_path_idx" ON "daily_reflections_rels" USING btree ("path");
  CREATE INDEX "daily_reflections_rels_admins_id_idx" ON "daily_reflections_rels" USING btree ("admins_id");
  CREATE INDEX "daily_reflections_rels_users_id_idx" ON "daily_reflections_rels" USING btree ("users_id");
  CREATE INDEX "_daily_reflections_v_parent_idx" ON "_daily_reflections_v" USING btree ("parent_id");
  CREATE INDEX "_daily_reflections_v_version_version_user_idx" ON "_daily_reflections_v" USING btree ("version_user_id");
  CREATE INDEX "_daily_reflections_v_version_version_date_key_idx" ON "_daily_reflections_v" USING btree ("version_date_key");
  CREATE INDEX "_daily_reflections_v_version_version_updated_at_idx" ON "_daily_reflections_v" USING btree ("version_updated_at");
  CREATE INDEX "_daily_reflections_v_version_version_created_at_idx" ON "_daily_reflections_v" USING btree ("version_created_at");
  CREATE INDEX "_daily_reflections_v_created_at_idx" ON "_daily_reflections_v" USING btree ("created_at");
  CREATE INDEX "_daily_reflections_v_updated_at_idx" ON "_daily_reflections_v" USING btree ("updated_at");
  CREATE INDEX "_daily_reflections_v_rels_order_idx" ON "_daily_reflections_v_rels" USING btree ("order");
  CREATE INDEX "_daily_reflections_v_rels_parent_idx" ON "_daily_reflections_v_rels" USING btree ("parent_id");
  CREATE INDEX "_daily_reflections_v_rels_path_idx" ON "_daily_reflections_v_rels" USING btree ("path");
  CREATE INDEX "_daily_reflections_v_rels_admins_id_idx" ON "_daily_reflections_v_rels" USING btree ("admins_id");
  CREATE INDEX "_daily_reflections_v_rels_users_id_idx" ON "_daily_reflections_v_rels" USING btree ("users_id");
  CREATE INDEX "activity_events_event_type_idx" ON "activity_events" USING btree ("event_type");
  CREATE INDEX "activity_events_user_idx" ON "activity_events" USING btree ("user_id");
  CREATE INDEX "activity_events_updated_at_idx" ON "activity_events" USING btree ("updated_at");
  CREATE INDEX "activity_events_created_at_idx" ON "activity_events" USING btree ("created_at");
  CREATE INDEX "activity_events_rels_order_idx" ON "activity_events_rels" USING btree ("order");
  CREATE INDEX "activity_events_rels_parent_idx" ON "activity_events_rels" USING btree ("parent_id");
  CREATE INDEX "activity_events_rels_path_idx" ON "activity_events_rels" USING btree ("path");
  CREATE INDEX "activity_events_rels_admins_id_idx" ON "activity_events_rels" USING btree ("admins_id");
  CREATE INDEX "activity_events_rels_users_id_idx" ON "activity_events_rels" USING btree ("users_id");
  CREATE INDEX "_activity_events_v_parent_idx" ON "_activity_events_v" USING btree ("parent_id");
  CREATE INDEX "_activity_events_v_version_version_event_type_idx" ON "_activity_events_v" USING btree ("version_event_type");
  CREATE INDEX "_activity_events_v_version_version_user_idx" ON "_activity_events_v" USING btree ("version_user_id");
  CREATE INDEX "_activity_events_v_version_version_updated_at_idx" ON "_activity_events_v" USING btree ("version_updated_at");
  CREATE INDEX "_activity_events_v_version_version_created_at_idx" ON "_activity_events_v" USING btree ("version_created_at");
  CREATE INDEX "_activity_events_v_created_at_idx" ON "_activity_events_v" USING btree ("created_at");
  CREATE INDEX "_activity_events_v_updated_at_idx" ON "_activity_events_v" USING btree ("updated_at");
  CREATE INDEX "_activity_events_v_rels_order_idx" ON "_activity_events_v_rels" USING btree ("order");
  CREATE INDEX "_activity_events_v_rels_parent_idx" ON "_activity_events_v_rels" USING btree ("parent_id");
  CREATE INDEX "_activity_events_v_rels_path_idx" ON "_activity_events_v_rels" USING btree ("path");
  CREATE INDEX "_activity_events_v_rels_admins_id_idx" ON "_activity_events_v_rels" USING btree ("admins_id");
  CREATE INDEX "_activity_events_v_rels_users_id_idx" ON "_activity_events_v_rels" USING btree ("users_id");
  CREATE INDEX "media__h_folders_idx" ON "media" USING btree ("_h_folders_id");
  CREATE INDEX "media_updated_at_idx" ON "media" USING btree ("updated_at");
  CREATE INDEX "media_created_at_idx" ON "media" USING btree ("created_at");
  CREATE UNIQUE INDEX "media_filename_idx" ON "media" USING btree ("filename");
  CREATE INDEX "media_original_original_filename_idx" ON "media" USING btree ("original_filename");
  CREATE INDEX "media_rels_order_idx" ON "media_rels" USING btree ("order");
  CREATE INDEX "media_rels_parent_idx" ON "media_rels" USING btree ("parent_id");
  CREATE INDEX "media_rels_path_idx" ON "media_rels" USING btree ("path");
  CREATE INDEX "media_rels_tags_id_idx" ON "media_rels" USING btree ("tags_id");
  CREATE INDEX "media_rels_admins_id_idx" ON "media_rels" USING btree ("admins_id");
  CREATE INDEX "media_rels_users_id_idx" ON "media_rels" USING btree ("users_id");
  CREATE INDEX "_media_v_parent_idx" ON "_media_v" USING btree ("parent_id");
  CREATE INDEX "_media_v_version_version__h_folders_idx" ON "_media_v" USING btree ("version__h_folders_id");
  CREATE INDEX "_media_v_version_version_updated_at_idx" ON "_media_v" USING btree ("version_updated_at");
  CREATE INDEX "_media_v_version_version_created_at_idx" ON "_media_v" USING btree ("version_created_at");
  CREATE INDEX "_media_v_version_version_filename_idx" ON "_media_v" USING btree ("version_filename");
  CREATE INDEX "_media_v_version_original_version_original_filename_idx" ON "_media_v" USING btree ("version_original_filename");
  CREATE INDEX "_media_v_created_at_idx" ON "_media_v" USING btree ("created_at");
  CREATE INDEX "_media_v_updated_at_idx" ON "_media_v" USING btree ("updated_at");
  CREATE INDEX "_media_v_rels_order_idx" ON "_media_v_rels" USING btree ("order");
  CREATE INDEX "_media_v_rels_parent_idx" ON "_media_v_rels" USING btree ("parent_id");
  CREATE INDEX "_media_v_rels_path_idx" ON "_media_v_rels" USING btree ("path");
  CREATE INDEX "_media_v_rels_tags_id_idx" ON "_media_v_rels" USING btree ("tags_id");
  CREATE INDEX "_media_v_rels_admins_id_idx" ON "_media_v_rels" USING btree ("admins_id");
  CREATE INDEX "_media_v_rels_users_id_idx" ON "_media_v_rels" USING btree ("users_id");
  CREATE INDEX "folders__h_folders_idx" ON "folders" USING btree ("_h_folders_id");
  CREATE INDEX "folders_updated_at_idx" ON "folders" USING btree ("updated_at");
  CREATE INDEX "folders_created_at_idx" ON "folders" USING btree ("created_at");
  CREATE INDEX "folders_rels_order_idx" ON "folders_rels" USING btree ("order");
  CREATE INDEX "folders_rels_parent_idx" ON "folders_rels" USING btree ("parent_id");
  CREATE INDEX "folders_rels_path_idx" ON "folders_rels" USING btree ("path");
  CREATE INDEX "folders_rels_admins_id_idx" ON "folders_rels" USING btree ("admins_id");
  CREATE INDEX "folders_rels_users_id_idx" ON "folders_rels" USING btree ("users_id");
  CREATE INDEX "_folders_v_parent_idx" ON "_folders_v" USING btree ("parent_id");
  CREATE INDEX "_folders_v_version_version__h_folders_idx" ON "_folders_v" USING btree ("version__h_folders_id");
  CREATE INDEX "_folders_v_version_version_updated_at_idx" ON "_folders_v" USING btree ("version_updated_at");
  CREATE INDEX "_folders_v_version_version_created_at_idx" ON "_folders_v" USING btree ("version_created_at");
  CREATE INDEX "_folders_v_created_at_idx" ON "_folders_v" USING btree ("created_at");
  CREATE INDEX "_folders_v_updated_at_idx" ON "_folders_v" USING btree ("updated_at");
  CREATE INDEX "_folders_v_rels_order_idx" ON "_folders_v_rels" USING btree ("order");
  CREATE INDEX "_folders_v_rels_parent_idx" ON "_folders_v_rels" USING btree ("parent_id");
  CREATE INDEX "_folders_v_rels_path_idx" ON "_folders_v_rels" USING btree ("path");
  CREATE INDEX "_folders_v_rels_admins_id_idx" ON "_folders_v_rels" USING btree ("admins_id");
  CREATE INDEX "_folders_v_rels_users_id_idx" ON "_folders_v_rels" USING btree ("users_id");
  CREATE INDEX "tags__h_tags_idx" ON "tags" USING btree ("_h_tags_id");
  CREATE INDEX "tags_updated_at_idx" ON "tags" USING btree ("updated_at");
  CREATE INDEX "tags_created_at_idx" ON "tags" USING btree ("created_at");
  CREATE INDEX "tags_rels_order_idx" ON "tags_rels" USING btree ("order");
  CREATE INDEX "tags_rels_parent_idx" ON "tags_rels" USING btree ("parent_id");
  CREATE INDEX "tags_rels_path_idx" ON "tags_rels" USING btree ("path");
  CREATE INDEX "tags_rels_admins_id_idx" ON "tags_rels" USING btree ("admins_id");
  CREATE INDEX "tags_rels_users_id_idx" ON "tags_rels" USING btree ("users_id");
  CREATE INDEX "_tags_v_parent_idx" ON "_tags_v" USING btree ("parent_id");
  CREATE INDEX "_tags_v_version_version__h_tags_idx" ON "_tags_v" USING btree ("version__h_tags_id");
  CREATE INDEX "_tags_v_version_version_updated_at_idx" ON "_tags_v" USING btree ("version_updated_at");
  CREATE INDEX "_tags_v_version_version_created_at_idx" ON "_tags_v" USING btree ("version_created_at");
  CREATE INDEX "_tags_v_created_at_idx" ON "_tags_v" USING btree ("created_at");
  CREATE INDEX "_tags_v_updated_at_idx" ON "_tags_v" USING btree ("updated_at");
  CREATE INDEX "_tags_v_rels_order_idx" ON "_tags_v_rels" USING btree ("order");
  CREATE INDEX "_tags_v_rels_parent_idx" ON "_tags_v_rels" USING btree ("parent_id");
  CREATE INDEX "_tags_v_rels_path_idx" ON "_tags_v_rels" USING btree ("path");
  CREATE INDEX "_tags_v_rels_admins_id_idx" ON "_tags_v_rels" USING btree ("admins_id");
  CREATE INDEX "_tags_v_rels_users_id_idx" ON "_tags_v_rels" USING btree ("users_id");
  CREATE UNIQUE INDEX "payload_kv_key_idx" ON "payload_kv" USING btree ("key");
  CREATE INDEX "payload_locked_documents_global_slug_idx" ON "payload_locked_documents" USING btree ("global_slug");
  CREATE INDEX "payload_locked_documents_updated_at_idx" ON "payload_locked_documents" USING btree ("updated_at");
  CREATE INDEX "payload_locked_documents_created_at_idx" ON "payload_locked_documents" USING btree ("created_at");
  CREATE INDEX "payload_locked_documents_rels_order_idx" ON "payload_locked_documents_rels" USING btree ("order");
  CREATE INDEX "payload_locked_documents_rels_parent_idx" ON "payload_locked_documents_rels" USING btree ("parent_id");
  CREATE INDEX "payload_locked_documents_rels_path_idx" ON "payload_locked_documents_rels" USING btree ("path");
  CREATE INDEX "payload_locked_documents_rels_admins_id_idx" ON "payload_locked_documents_rels" USING btree ("admins_id");
  CREATE INDEX "payload_locked_documents_rels_users_id_idx" ON "payload_locked_documents_rels" USING btree ("users_id");
  CREATE INDEX "payload_locked_documents_rels_daily_reflections_id_idx" ON "payload_locked_documents_rels" USING btree ("daily_reflections_id");
  CREATE INDEX "payload_locked_documents_rels_activity_events_id_idx" ON "payload_locked_documents_rels" USING btree ("activity_events_id");
  CREATE INDEX "payload_locked_documents_rels_media_id_idx" ON "payload_locked_documents_rels" USING btree ("media_id");
  CREATE INDEX "payload_locked_documents_rels_folders_id_idx" ON "payload_locked_documents_rels" USING btree ("folders_id");
  CREATE INDEX "payload_locked_documents_rels_tags_id_idx" ON "payload_locked_documents_rels" USING btree ("tags_id");
  CREATE INDEX "payload_preferences_key_idx" ON "payload_preferences" USING btree ("key");
  CREATE INDEX "payload_preferences_updated_at_idx" ON "payload_preferences" USING btree ("updated_at");
  CREATE INDEX "payload_preferences_created_at_idx" ON "payload_preferences" USING btree ("created_at");
  CREATE INDEX "payload_preferences_rels_order_idx" ON "payload_preferences_rels" USING btree ("order");
  CREATE INDEX "payload_preferences_rels_parent_idx" ON "payload_preferences_rels" USING btree ("parent_id");
  CREATE INDEX "payload_preferences_rels_path_idx" ON "payload_preferences_rels" USING btree ("path");
  CREATE INDEX "payload_preferences_rels_admins_id_idx" ON "payload_preferences_rels" USING btree ("admins_id");
  CREATE INDEX "payload_preferences_rels_users_id_idx" ON "payload_preferences_rels" USING btree ("users_id");
  CREATE INDEX "payload_migrations_updated_at_idx" ON "payload_migrations" USING btree ("updated_at");
  CREATE INDEX "payload_migrations_created_at_idx" ON "payload_migrations" USING btree ("created_at");
  CREATE INDEX "payload_llm_instructions_entity_slug_idx" ON "payload_llm_instructions" USING btree ("entity_slug");
  CREATE INDEX "payload_llm_instructions_updated_at_idx" ON "payload_llm_instructions" USING btree ("updated_at");
  CREATE INDEX "payload_llm_instructions_created_at_idx" ON "payload_llm_instructions" USING btree ("created_at");
  CREATE INDEX "payload_llm_instructions_rels_order_idx" ON "payload_llm_instructions_rels" USING btree ("order");
  CREATE INDEX "payload_llm_instructions_rels_parent_idx" ON "payload_llm_instructions_rels" USING btree ("parent_id");
  CREATE INDEX "payload_llm_instructions_rels_path_idx" ON "payload_llm_instructions_rels" USING btree ("path");
  CREATE INDEX "payload_llm_instructions_rels_admins_id_idx" ON "payload_llm_instructions_rels" USING btree ("admins_id");
  CREATE INDEX "payload_llm_instructions_rels_users_id_idx" ON "payload_llm_instructions_rels" USING btree ("users_id");`)
}

export async function down({ db, payload, req }: MigrateDownArgs): Promise<void> {
  await db.execute(sql`
   DROP TABLE "admins_sessions" CASCADE;
  DROP TABLE "admins" CASCADE;
  DROP TABLE "admins_rels" CASCADE;
  DROP TABLE "users_frictions" CASCADE;
  DROP TABLE "users_rituals" CASCADE;
  DROP TABLE "users_logged_moments" CASCADE;
  DROP TABLE "users_sessions" CASCADE;
  DROP TABLE "users" CASCADE;
  DROP TABLE "users_rels" CASCADE;
  DROP TABLE "_users_v_version_frictions" CASCADE;
  DROP TABLE "_users_v_version_rituals" CASCADE;
  DROP TABLE "_users_v_version_logged_moments" CASCADE;
  DROP TABLE "_users_v_version_sessions" CASCADE;
  DROP TABLE "_users_v" CASCADE;
  DROP TABLE "_users_v_rels" CASCADE;
  DROP TABLE "daily_reflections" CASCADE;
  DROP TABLE "daily_reflections_rels" CASCADE;
  DROP TABLE "_daily_reflections_v" CASCADE;
  DROP TABLE "_daily_reflections_v_rels" CASCADE;
  DROP TABLE "activity_events" CASCADE;
  DROP TABLE "activity_events_rels" CASCADE;
  DROP TABLE "_activity_events_v" CASCADE;
  DROP TABLE "_activity_events_v_rels" CASCADE;
  DROP TABLE "media" CASCADE;
  DROP TABLE "media_rels" CASCADE;
  DROP TABLE "_media_v" CASCADE;
  DROP TABLE "_media_v_rels" CASCADE;
  DROP TABLE "folders" CASCADE;
  DROP TABLE "folders_rels" CASCADE;
  DROP TABLE "_folders_v" CASCADE;
  DROP TABLE "_folders_v_rels" CASCADE;
  DROP TABLE "tags" CASCADE;
  DROP TABLE "tags_rels" CASCADE;
  DROP TABLE "_tags_v" CASCADE;
  DROP TABLE "_tags_v_rels" CASCADE;
  DROP TABLE "payload_kv" CASCADE;
  DROP TABLE "payload_locked_documents" CASCADE;
  DROP TABLE "payload_locked_documents_rels" CASCADE;
  DROP TABLE "payload_preferences" CASCADE;
  DROP TABLE "payload_preferences_rels" CASCADE;
  DROP TABLE "payload_migrations" CASCADE;
  DROP TABLE "payload_llm_instructions" CASCADE;
  DROP TABLE "payload_llm_instructions_rels" CASCADE;
  DROP TYPE "public"."_locales";
  DROP TYPE "public"."enum_users_frictions";
  DROP TYPE "public"."enum_users_rituals_pillar";
  DROP TYPE "public"."enum_users_logged_moments_pillar";
  DROP TYPE "public"."enum_users_membership_status";
  DROP TYPE "public"."enum_users_anchor_pillar";
  DROP TYPE "public"."enum_users_pace";
  DROP TYPE "public"."enum_users_season";
  DROP TYPE "public"."enum_users_best_time";
  DROP TYPE "public"."enum_users_motivation";
  DROP TYPE "public"."enum_users_mood";
  DROP TYPE "public"."enum_users_weekly_quest_pillar";
  DROP TYPE "public"."enum__users_v_version_frictions";
  DROP TYPE "public"."enum__users_v_version_rituals_pillar";
  DROP TYPE "public"."enum__users_v_version_logged_moments_pillar";
  DROP TYPE "public"."enum__users_v_version_membership_status";
  DROP TYPE "public"."enum__users_v_version_anchor_pillar";
  DROP TYPE "public"."enum__users_v_version_pace";
  DROP TYPE "public"."enum__users_v_version_season";
  DROP TYPE "public"."enum__users_v_version_best_time";
  DROP TYPE "public"."enum__users_v_version_motivation";
  DROP TYPE "public"."enum__users_v_version_mood";
  DROP TYPE "public"."enum__users_v_version_weekly_quest_pillar";
  DROP TYPE "public"."enum_daily_reflections_mood";
  DROP TYPE "public"."enum__daily_reflections_v_version_mood";
  DROP TYPE "public"."enum_activity_events_event_type";
  DROP TYPE "public"."enum_activity_events_pillar";
  DROP TYPE "public"."enum__activity_events_v_version_event_type";
  DROP TYPE "public"."enum__activity_events_v_version_pillar";
  DROP TYPE "public"."enum_payload_llm_instructions_entity_type";`)
}
