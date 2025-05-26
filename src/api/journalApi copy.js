import { createApi, fakeBaseQuery } from "@reduxjs/toolkit/query";
import { supabase } from "./supabase";

export const journalApi = createApi({
  reducerPath: "journalPath",
  baseQuery: fakeBaseQuery(),
  tagTypes: ["Entries", "Reactions", "Comments", "Bookmarks", "Profiles"],
  endpoints: (builder) => ({
    getJournalEntries: builder.query({
      queryFn: async (searchQuery = "") => {
        let query = supabase.from("journal_entries").select("*, profiles(username)");

        if (searchQuery) {
          query = query.ilike("title", `%${searchQuery}%`);
        }

        const { data, error } = await query.order("created_at", { ascending: false });

        if (error) return { error };

        const entriesWithAuthor = data.map((entry) => ({
          ...entry,
          author_name: entry.profiles?.username || "Anonymous",
        }));

        return { data: entriesWithAuthor };
      },
      providesTags: (result, error, searchQuery) =>
        result
          ? [
              ...result.map(({ id }) => ({ type: "Entries", id })),
              { type: "Entries", id: "LIST" },
              { type: "Entries", id: `LIST-${searchQuery}` },
            ]
          : [
              { type: "Entries", id: "LIST" },
              { type: "Entries", id: `LIST-${searchQuery}` },
            ],
    }),
    addJournalEntry: builder.mutation({
      queryFn: async ({ content, title, userId, userEmail }) => {
        const { data, error } = await supabase
          .from("journal_entries")
          .insert([{ content, title, user_id: userId, user_email: userEmail }])
          .select()
          .single();

        if (error) return { error };
        return { data };
      },
      invalidatesTags: [{ type: "Entries", id: "LIST" }],
    }),
    getReactionsForEntry: builder.query({
      queryFn: async (entryId) => {
        const { data, error } = await supabase
          .from("reactions")
          .select("*")
          .eq("entry_id", entryId);
        if (error) return { error };
        return { data };
      },
      providesTags: (result, entryId) => {
        const tags = [{ type: "Reactions", id: entryId }];

        if (result && result.length > 0) {
          return [
            ...tags,
            { type: "Reactions", id: "LIST" },
            ...result.map(({ id }) => ({ type: "Reactions", id })),
          ];
        } else {
          return [...tags, { type: "Reactions", id: "LIST" }];
        }
      },
    }),
    addReaction: builder.mutation({
      queryFn: async ({ entryId, userId, userEmail, type }) => {
        const { data, error } = await supabase
          .from("reactions")
          .insert([{ entry_id: entryId, user_id: userId, user_email: userEmail, type }])
          .select()
          .single();
        if (error) return { error };
        return { data };
      },
      invalidatesTags: (result, error, { entryId }) => [
        { type: "Reactions", id: entryId },
      ],
    }),
    deleteReaction: builder.mutation({
      queryFn: async ({ reactionId }) => {
        const { error } = await supabase.from("reactions").delete().eq("id", reactionId);
        if (error) return { error };
        return { data: null };
      },
      invalidatesTags: (result, error, { entryId }) => {
        return [{ type: "Reactions", id: entryId }];
      },
    }),
    getCommentsForEntry: builder.query({
      queryFn: async (entryId) => {
        const { data, error } = await supabase
          .from("comments")
          .select("*, profiles(username)")
          .eq("entry_id", entryId)
          .order("created_at", { ascending: true });
        if (error) return { error };
        return { data };
      },
      providesTags: (result, error, entryId) => [{ type: "Comments", id: entryId }],
    }),
    addComment: builder.mutation({
      queryFn: async ({ entryId, userId, userEmail, content }) => {
        const { data, error } = await supabase
          .from("comments")
          .insert([
            { entry_id: entryId, user_id: userId, user_email: userEmail, content },
          ])
          .select()
          .single();

        if (error) return { error };
        return { data };
      },
      invalidatesTags: (result, error, { entryId }) => [
        { type: "Comments", id: entryId },
      ],
    }),
    deleteComment: builder.mutation({
      queryFn: async ({ commentId }) => {
        const { error } = await supabase.from("comments").delete().eq("id", commentId);
        if (error) return { error };
        return { data: null };
      },
      invalidatesTags: (result, error, {entryId}) => {
        return [{type: "Comments", id: entryId}]
      }
    }),
    toggleBookmark: builder.mutation({
      queryFn: async ({entryId, userId, isBookmarked}) => {

        if(isBookmarked)
      }
    })
  }),
});
