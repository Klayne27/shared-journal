import { createApi, fakeBaseQuery } from "@reduxjs/toolkit/query/react";
import { supabase } from "./supabase";

export const journalApi = createApi({
  reducerPath: "journalPath",
  baseQuery: fakeBaseQuery(),
  tagTypes: ["Entries", "Reactions", "Comments", "Bookmarks", "Profiles"],
  endpoints: (builder) => ({
    getJournalEntries: builder.query({
      queryFn: async (searchQuery = "") => {
        let query = supabase
          .from("journal_entries")
          .select(`id,created_at,title,content,user_id,profiles(username)`);

        if (searchQuery) {
          query = query.ilike("title", `%${searchQuery}%`);
        }

        const { data, error } = await query.order("created_at", { ascending: false });

        if (error) return { error };

        const entriesWithAuthor = data.map((entry) => ({
          ...entry,
          author_name: entry.profiles?.username || "Anonymous", // Extract username, default to 'Anonymous' if not found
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
    toggleFavoriteEntry: builder.mutation({
      queryFn: async ({ entryId, isFavorite }) => {
        const { data, error } = await supabase
          .from("journal_entries")
          .update({ is_favorite: isFavorite })
          .eq("id", entryId)
          .select()
          .single();
        if (error) return { error };
        return { data };
      },
      invalidatesTags: (result, error, { entryId }) => [{ type: "Entries", id: entryId }],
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
        // Tag the list of reactions for this entry_id
        const tags = [{ type: "Reactions", id: entryId }]; //

        // If there are results, also tag each individual reaction by its own ID
        if (result && result.length > 0) {
          return [
            ...tags, // Keep the entryId tag
            { type: "Reactions", id: "LIST" }, // A general list tag for reactions
            ...result.map(({ id }) => ({ type: "Reactions", id })), // Tag each reaction by its unique ID
          ];
        } else {
          // If no results, still provide the entryId tag and a general LIST tag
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
        // <--- Expects an object with commentId and entryId
        const { error } = await supabase.from("comments").delete().eq("id", commentId);
        if (error) return { error };
        return { data: null };
      },
      invalidatesTags: (result, error, { entryId }) => {
        return [{ type: "Comments", id: entryId }];
      },
    }),
    // --- NEW: Mutation to toggle a bookmark (add or remove) ---
    toggleBookmark: builder.mutation({
      queryFn: async ({ entryId, userId, isBookmarked }) => {
        // userId is passed from component for clarity, but RLS ensures it's always auth.uid()
        if (isBookmarked) {
          // If it's currently bookmarked, delete the bookmark
          const { error } = await supabase
            .from("bookmarks") // Target the 'bookmarks' table
            .delete()
            .eq("user_id", userId)
            .eq("entry_id", entryId); // Delete the specific bookmark

          if (error) return { error };
        } else {
          // If not bookmarked, insert a new bookmark
          const { error } = await supabase
            .from("bookmarks") // Target the 'bookmarks' table
            .insert({ user_id: userId, entry_id: entryId }); // Insert the new bookmark

          if (error) return { error };
        }
        return { data: null }; // Return a successful response (data can be null)
      },
      // Invalidate tags so that both the main entry list and the bookmarks list refetch
      invalidatesTags: (result, error, { entryId }) => [
        { type: "Entries", id: entryId }, // Invalidate the specific entry to update its bookmark status
        "Bookmarks", // Invalidate the general Bookmarks list to refetch for the dashboard
      ],
    }),

    // --- NEW: Query to get all bookmarked entries for the current user ---
    getBookmarkedEntries: builder.query({
      queryFn: async (userId) => {
        if (!userId) return { data: [] }; // Return empty array if no user is logged in (or handle as error)

        // Select all columns from 'journal_entries' where the 'id' is in the 'entry_id' list from 'bookmarks'
        // This is a direct join query in Supabase via .select()
        const { data, error } = await supabase
          .from("bookmarks") // Start from the 'bookmarks' table
          .select(`entry_id(id,created_at,title,content,user_id,profiles(username))`)
          .eq("user_id", userId); // Filter by the current user's bookmarks
        if (error) return { error };

        const bookmarkedEntries = data.map((bookmark) => ({
          ...bookmark.entry_id,
          author_name: bookmark.entry_id.profiles?.username || "Anonymous", // Extract username
          isBookmarked: true,
        }));
        return { data: bookmarkedEntries };
      },
      providesTags: ["Bookmarks"], // This query provides data tagged as 'Bookmarks'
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
      // Invalidate tags so that queries dependent on user profiles refetch
      invalidatesTags: (result, error, { userId }) => [
        { type: "Profiles", id: userId }, // Invalidate the specific profile
        "Entries", // Invalidate all journal entries (to show new author name)
        "Bookmarks", // Invalidate all bookmarked entries (to show new author name)
      ],
    }),
  }),
});

export const {
  useAddJournalEntryMutation,
  useGetJournalEntriesQuery,
  useToggleFavoriteEntryMutation,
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
