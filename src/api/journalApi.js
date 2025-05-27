import { createApi, fakeBaseQuery } from "@reduxjs/toolkit/query/react";
import { supabase } from "./supabase";
import { v4 as uuidv4 } from "uuid";

export const journalApi = createApi({
  reducerPath: "journalPath",
  baseQuery: fakeBaseQuery(),
  tagTypes: ["Entries", "Reactions", "Comments", "Bookmarks", "Profiles"],
  endpoints: (builder) => ({
    getJournalEntries: builder.query({
      queryFn: async (searchQuery = "") => {
        try {
          let query = supabase
            .from("journal_entries")
            .select(`id,created_at,title,content,user_id,user_email,image_url,profiles(username)`) // Still selecting image_url
            .order("created_at", { ascending: false });

          if (searchQuery) {
            query = query.ilike("title", `%${searchQuery}%`);
          }

          const { data, error } = await query;

          if (error) {
            console.error("Error fetching journal entries:", error);
            return { error };
          }

          const entriesWithAuthor = data.map((entry) => ({
            ...entry,
            author_name: entry.profiles?.username || "Anonymous",
          }));

          return { data: entriesWithAuthor };

        } catch (error) {
          console.error("Error in getJournalEntries queryFn:", error.message);
          return { error: error.message };
        }
      },
      providesTags: (result, error, searchQuery) =>
        result
          ? [
              ...result.map(({ id }) => ({ type: "Entry", id })),
              { type: "Entry", id: "LIST" },
              { type: "Entry", id: `LIST-${searchQuery}` },
            ]
          : [
              { type: "Entry", id: "LIST" },
              { type: "Entry", id: `LIST-${searchQuery}` },
            ],
    }),
    addJournalEntry: builder.mutation({
      async queryFn(payload) {
        try {
          if (payload.type === "uploadImage") {
            const { file, userId } = payload;
            const fileExtension = file.name.split(".").pop();
            const fileName = `${userId}/${uuidv4()}.${fileExtension}`;

            const { error: uploadError } = await supabase.storage
              .from("journal-images")
              .upload(fileName, file, {
                cacheControl: "3600",
                upsert: false,
              });

            if (uploadError) {
              console.error("Supabase Storage upload error:", uploadError);
              throw uploadError;
            }

            const { data: publicUrlData } = supabase.storage
              .from("journal-images")
              .getPublicUrl(fileName);

            if (!publicUrlData || !publicUrlData.publicUrl) {
              throw new Error("Could not get public URL for uploaded image.");
            }

            return { data: { publicUrl: publicUrlData.publicUrl } };
          } else if (payload.type === "addEntry") {
            const { entryData } = payload;

            const { data, error } = await supabase
              .from("journal_entries")
              .insert([
                {
                  content: entryData.content,
                  title: entryData.title,
                  user_id: entryData.user_id,
                  user_email: entryData.user_email,
                  image_url: entryData.image_url || null,
                },
              ])
              .select(`id,created_at,title,content,user_id,user_email,image_url,profiles(username)`) // Select the new image_url and profile
              .single();

            if (error) {
              console.error("Supabase database insert error for journal entry:", error);
              throw error;
            }
            const newEntry = {
              ...data,
              author_name: data.profiles?.username || "Anonymous",
            };

            return { data: newEntry };
          } else {
            throw new Error("Invalid payload type provided to addJournalEntry mutation.");
          }
        } catch (error) {
          console.error("Error in addJournalEntry mutation:", error);
          return { error: { message: error.message || "An unknown error occurred." } };
        }
      },
      invalidatesTags: (result, error, payload) => {
        const searchQuery =
          payload.type === "addEntry" ? payload.entryData?.searchQuery || "" : "";
        return [
          { type: "Entry", id: "LIST" },
          { type: "Entry", id: `LIST-${searchQuery}` },
        ];
      },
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
      providesTags: (result, error, entryId) => {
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
      invalidatesTags: (result, error, { entryId }) => {
        return [{ type: "Comments", id: entryId }];
      },
    }),
    toggleBookmark: builder.mutation({
      queryFn: async ({ entryId, userId, isBookmarked }) => {
        if (isBookmarked) {
          const { error } = await supabase
            .from("bookmarks")
            .delete()
            .eq("user_id", userId)
            .eq("entry_id", entryId);
          if (error) return { error };
        } else {
          const { error } = await supabase
            .from("bookmarks")
            .insert({ user_id: userId, entry_id: entryId });

          if (error) return { error };
        }
        return { data: null };
      },
      invalidatesTags: (result, error, { entryId }) => [
        { type: "Entries", id: entryId },
        "Bookmarks",
      ],
    }),
    getBookmarkedEntries: builder.query({
      queryFn: async (userId) => {
        if (!userId) return { data: [] };

        const { data, error } = await supabase
          .from("bookmarks")
          .select(`entry_id(id,created_at,title,content,user_id,profiles(username))`)
          .eq("user_id", userId);
        if (error) return { error };

        const bookmarkedEntries = data.map((bookmark) => ({
          ...bookmark.entry_id,
          author_name: bookmark.entry_id.profiles?.username || "Anonymous",
          isBookmarked: true,
        }));
        return { data: bookmarkedEntries };
      },
      providesTags: ["Bookmarks"],
    }),
    updateProfileUsername: builder.mutation({
      queryFn: async ({ userId, username }) => {
        const { data, error } = await supabase
          .from("profiles")
          .update({ username: username })
          .eq("id", userId)
          .select()
          .single();

        if (error) return { error };
        return { data };
      },

      invalidatesTags: (result, error, { userId }) => [
        { type: "Profiles", id: userId },
        "Entries",
        "Bookmarks",
      ],
    }),
  }),
});

export const {
  useAddJournalEntryMutation,
  useGetJournalEntriesQuery,
  useGetReactionsForEntryQuery,
  useAddReactionMutation,
  useDeleteReactionMutation,
  useGetCommentsForEntryQuery,
  useAddCommentMutation,
  useDeleteCommentMutation,
  useGetBookmarkedEntriesQuery,
  useToggleBookmarkMutation,
  useUpdateProfileUsernameMutation,
} = journalApi;
