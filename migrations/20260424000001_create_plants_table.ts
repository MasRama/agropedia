import type { Knex } from "knex";

export async function up(knex: Knex): Promise<void> {
  await knex.schema.createTable("plants", (table) => {
    table.string("id").primary().notNullable();
    table.string("name_local").notNullable();
    table.string("name_latin").notNullable();
    table.string("slug").notNullable().unique();
    table.enum("category", ["obat", "hias", "pangan"]).notNullable();
    table.text("description").notNullable();
    table.text("fun_fact").nullable();
    table.string("location_at_school").nullable();
    table.string("image").nullable();
    table.enum("status", ["draft", "published"]).notNullable().defaultTo("draft");
    table.boolean("validated_source").notNullable().defaultTo(false);
    table.boolean("validated_language").notNullable().defaultTo(false);
    table.boolean("validated_photo").notNullable().defaultTo(false);
    table.integer("view_count").notNullable().defaultTo(0);
    table.string("user_id").notNullable();
    table.foreign("user_id").references("id").inTable("users").onDelete("CASCADE");
    table.bigInteger("created_at").notNullable();
    table.bigInteger("updated_at").notNullable();
  });
}

export async function down(knex: Knex): Promise<void> {
  await knex.schema.dropTableIfExists("plants");
}
