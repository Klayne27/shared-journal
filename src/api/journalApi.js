import { createApi, fakeBaseQuery } from "@reduxjs/toolkit/query/react";
import { supabase } from "./supabase";
import { v4 as uuidv4 } from "uuid";

export const journalApi = createApi({
  reducerPath: "journalPath",
  baseQuery: fakeBaseQuery(),
  tagTypes: ["Entries", "Reactions", "Comments", "Bookmarks", "Profiles"],
  endpoints: (builder) => ({
    // MODIFIED: getJournalEntries - Removed pagination logic
    getJournalEntries: builder.query({
      queryFn: async (searchQuery = "") => {
        // Only takes searchQuery now
        try {
          let query = supabase
            .from("journal_entries")
            .select(`id,created_at,title,content,user_id,user_email,image_url,profiles(username)`) // Still selecting image_url
            .order("created_at", { ascending: false });

          if (searchQuery) {
            query = query.ilike("title", `%${searchQuery}%`);
          }

          const { data, error } = await query; // No .range() or .limit()

          if (error) {
            console.error("Error fetching journal entries:", error);
            return { error };
          }

          const entriesWithAuthor = data.map((entry) => ({
            ...entry,
            author_name: entry.profiles?.username || "Anonymous",
          }));

          // No hasMore logic needed without pagination
          return { data: entriesWithAuthor };
        } catch (error) {
          console.error("Error in getJournalEntries queryFn:", error.message);
          return { error: error.message };
        }
      },
      // MODIFIED: providesTags - Use "Entry" and simplify for no pagination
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
      // REMOVED: serializeQueryArgs, merge, forceRefetch are not needed without pagination
    }),

    // MODIFIED: addJournalEntry mutation to handle image upload and entry creation
    addJournalEntry: builder.mutation({
      async queryFn(payload) {
        try {
          if (payload.type === "uploadImage") {
            // Logic for uploading an image to Supabase Storage
            const { file, userId } = payload;
            const fileExtension = file.name.split(".").pop();
            const fileName = `${userId}/${uuidv4()}.${fileExtension}`; // Unique filename with user ID folder

            const { error: uploadError } = await supabase.storage
              .from("journal-images") // Make sure this is your bucket name!
              .upload(fileName, file, {
                cacheControl: "3600", // Cache for 1 hour
                upsert: false, // Don't overwrite if file exists (set to true if you want to allow overwrite)
              });

            if (uploadError) {
              console.error("Supabase Storage upload error:", uploadError);
              throw uploadError;
            }

            // Get the public URL for the uploaded file
            const { data: publicUrlData } = supabase.storage
              .from("journal-images")
              .getPublicUrl(fileName);

            if (!publicUrlData || !publicUrlData.publicUrl) {
              throw new Error("Could not get public URL for uploaded image.");
            }

            return { data: { publicUrl: publicUrlData.publicUrl } };
          } else if (payload.type === "addEntry") {
            // Logic for adding the journal entry with or without an image URL
            const { entryData } = payload; // entryData should contain { title, content, user_id, image_url }

            const { data, error } = await supabase
              .from("journal_entries")
              .insert([
                {
                  content: entryData.content,
                  title: entryData.title,
                  user_id: entryData.user_id,
                  user_email: entryData.user_email, // This column likely doesn't exist or is not needed in journal_entries
                  image_url: entryData.image_url || null, // Ensure image_url is included, or null if not provided
                },
              ])
              .select(`id,created_at,title,content,user_id,user_email,image_url,profiles(username)`) // Select the new image_url and profile
              .single(); // Use single() to get a single object back

            if (error) {
              console.error("Supabase database insert error for journal entry:", error);
              throw error;
            }

            // Transform the data to include author_name for consistency with getJournalEntries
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
          // Return an error object that RTK Query understands
          return { error: { message: error.message || "An unknown error occurred." } };
        }
      },
      // Invalidates the 'LIST' tag to refetch the journal entries after adding/uploading
      invalidatesTags: (result, error, payload) => {
        // Invalidate the specific LIST based on the search query
        const searchQuery =
          payload.type === "addEntry" ? payload.entryData?.searchQuery || "" : ""; // You might need to adjust how searchQuery is inferred or passed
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
