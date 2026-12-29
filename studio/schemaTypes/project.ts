import { defineArrayMember, defineField, defineType } from "sanity";

export const project = defineType({
  name: "project",
  title: "Project",
  type: "document",
  fields: [
    defineField({
      name: "title",
      title: "Title",
      type: "string",
      validation: (rule) => rule.required(),
    }),
    defineField({
      name: "slug",
      title: "Slug",
      type: "slug",
      options: { source: "title" },
      validation: (rule) => rule.required(),
    }),
    defineField({
      name: "order",
      title: "Order",
      type: "number",
      description: "Lower numbers appear first on the work page.",
      validation: (rule) => rule.required().integer().min(1),
    }),
    defineField({
      name: "tags",
      title: "Tags",
      type: "array",
      of: [defineArrayMember({ type: "string" })],
      description: "The work page filter uses Brand, Motion, Web, or Product from these tags.",
    }),
    defineField({
      name: "year",
      title: "Year",
      type: "string",
      validation: (rule) => rule.required(),
    }),
    defineField({
      name: "role",
      title: "Role",
      type: "string",
    }),
    defineField({
      name: "timeline",
      title: "Timeline",
      type: "string",
    }),
    defineField({
      name: "cover",
      title: "Cover",
      type: "array",
      of: [
        defineArrayMember({
          title: "Photo",
          type: "image",
          options: { hotspot: true },
        }),
        defineArrayMember({
          title: "Video",
          type: "file",
          options: { accept: "video/mp4,video/webm,video/quicktime,video/*" },
        }),
      ],
      description: "Add one photo or one video. A video plays as the cover on the work page and the project page.",
      validation: (rule) => rule.required().min(1).max(1),
    }),
    defineField({
      name: "problem",
      title: "Problem",
      type: "text",
      rows: 4,
    }),
    defineField({
      name: "process",
      title: "Process",
      type: "array",
      of: [defineArrayMember({ type: "string" })],
    }),
    defineField({
      name: "screens",
      title: "Screens",
      type: "array",
      of: [defineArrayMember({ type: "image", options: { hotspot: true } })],
    }),
    defineField({
      name: "featured",
      title: "Featured",
      type: "boolean",
      initialValue: false,
    }),
  ],
  orderings: [
    {
      title: "Order",
      name: "orderAsc",
      by: [{ field: "order", direction: "asc" }],
    },
  ],
  preview: {
    select: { title: "title", subtitle: "year", media: "cover.0", legacy: "cover" },
    prepare({
      title,
      subtitle,
      media,
      legacy,
    }: {
      title?: string;
      subtitle?: string;
      media?: unknown;
      legacy?: unknown;
    }) {
      return { title, subtitle, media: media ?? legacy };
    },
  },
});
