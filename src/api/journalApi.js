import { createApi, fakeBaseQuery } from "@reduxjs/toolkit/query/react";
import { supabase } from "./supabase";
import { v4 as uuidv4 } from "uuid";

const SHARED_MEETUP_GROUP_ID = "a3f04301-d3c0-4ea0-be75-41386dcd9d9b";

export const journalApi = createApi({
  reducerPath: "journalPath",
  baseQuery: fakeBaseQuery(),
  tagTypes: ["Entries", "Reactions", "Comments", "Bookmarks", "Profiles", "MeetupPlan"],
  endpoints: (builder) => ({
    getJournalEntries: builder.query({
      queryFn: async (searchQuery = "") => {
        try {
          let query = supabase
            .from("journal_entries")
            .select(
              `id,created_at,title,content,user_id,user_email,image_url,profiles(username, avatar_url)`
            )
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
              { type: "Entries", id: "LIST" },
              { type: "Entries", id: `LIST-${searchQuery}` },
            ]
          : [
              { type: "Entries", id: "LIST" },
              { type: "Entries", id: `LIST-${searchQuery}` },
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
              .select(
                `id,created_at,title,content,user_id,user_email,image_url,profiles(username, avatar_url)`
              ) // Select the new image_url and profile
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
          { type: "Entries", id: "LIST" },
          { type: "Entries", id: `LIST-${searchQuery}` },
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
          .select("*, profiles(username, avatar_url)")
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
          .select(`entry_id(id,created_at,title,content,user_id,profiles(username, avatar_url))`)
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
          .select('username, avatar_url')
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
    // Query to get ALL meetup plans for the shared group
    getMeetupPlans: builder.query({
      queryFn: async (userId) => {
        // userId is used for auth, not filtering plans
        if (!userId) {
          return { data: [] }; // No plans if not logged in
        }
        try {
          // Fetch all plans belonging to the SHARED_MEETUP_GROUP_ID
          const { data, error } = await supabase
            .from("meetup_planners") // Table name changed to plural
            .select("*, profiles(username)")
            .eq("group_id", SHARED_MEETUP_GROUP_ID) // Filter by group ID
            .order("created_at", { ascending: false }); // Order by creation date

          if (error) {
            console.error("Error fetching meetup plans:", error);
            return { error };
          }

          const entriesWithAuthor = data.map((entry) => ({
            ...entry,
            author_name: entry.profiles?.username || "Anonymous",
          }));

          return { data: entriesWithAuthor };
        } catch (error) {
          console.error("Error in getMeetupPlans queryFn:", error.message);
          return { error: error.message };
        }
      },
      providesTags: (result) =>
        result
          ? [
              ...result.map(({ id }) => ({ type: "MeetupPlan", id })),
              { type: "MeetupPlan", id: "LIST" },
            ]
          : [{ type: "MeetupPlan", id: "LIST" }],
    }),

    // Query to get a single meetup plan by its ID (for editing)
    getMeetupPlanById: builder.query({
      queryFn: async (planId) => {
        try {
          const { data, error } = await supabase
            .from("meetup_planners")
            .select("*")
            .eq("id", planId)
            .maybeSingle(); // Use maybeSingle as it might not exist or be deleted

          if (error) {
            console.error("Error fetching single meetup plan:", error);
            return { error };
          }
          return { data };
        } catch (error) {
          console.error("Error in getMeetupPlanById queryFn:", error.message);
          return { error: error.message };
        }
      },
      providesTags: (result, error, planId) => [{ type: "MeetupPlan", id: planId }],
    }),

    // Mutation to add a NEW meetup plan
    addMeetupPlan: builder.mutation({
      queryFn: async ({ planData, userId, authorName }) => {
        try {
          if (!userId) throw new Error("User ID is required to add a plan.");
          if (!authorName) throw new Error("Author name is required.");

          const { data, error } = await supabase
            .from("meetup_planners")
            .insert({
              ...planData,
              author_id: userId,
              author_name: authorName,
              group_id: SHARED_MEETUP_GROUP_ID, // Assign the shared group ID
            })
            .select("*")
            .single();

          if (error) {
            console.error("Error adding meetup plan:", error);
            return { error };
          }
          return { data };
        } catch (error) {
          console.error("Error in addMeetupPlan mutation:", error.message);
          return { error: error.message };
        }
      },
      invalidatesTags: [{ type: "MeetupPlan", id: "LIST" }], // Invalidate the list after adding
    }),

    // Mutation to update an existing meetup plan
    updateMeetupPlan: builder.mutation({
      queryFn: async ({ planId, planData }) => {
        try {
          if (!planId) throw new Error("Plan ID is required to update.");

          const { data, error } = await supabase
            .from("meetup_planners")
            .update(planData) // Update specific fields
            .eq("id", planId) // Target the plan by its ID
            .select("*")
            .single();

          if (error) {
            console.error("Error updating meetup plan:", error);
            return { error };
          }
          return { data };
        } catch (error) {
          console.error("Error in updateMeetupPlan mutation:", error.message);
          return { error: error.message };
        }
      },
      invalidatesTags: (result, error, { planId }) => [
        { type: "MeetupPlan", id: planId },
        { type: "MeetupPlan", id: "LIST" },
      ],
    }),

    // Mutation to delete a meetup plan
    deleteMeetupPlan: builder.mutation({
      queryFn: async (planId) => {
        try {
          if (!planId) throw new Error("Plan ID is required to delete.");

          const { error } = await supabase.from("meetup_planners").delete().eq("id", planId);

          if (error) {
            console.error("Error deleting meetup plan:", error);
            return { error };
          }
          return { data: planId }; // Return the deleted ID for optimistic updates if needed
        } catch (error) {
          console.error("Error in deleteMeetupPlan mutation:", error.message);
          return { error: error.message };
        }
      },
      invalidatesTags: (result, error, planId) => [
        { type: "MeetupPlan", id: planId },
        { type: "MeetupPlan", id: "LIST" },
      ],
    }),

    // Mutation for image upload for a specific meetup plan
    uploadMeetupImage: builder.mutation({
      async queryFn(payload) {
        try {
          const { file, planId } = payload; // Now takes planId instead of userId
          if (!planId) throw new Error("Plan ID is required for image upload.");

          const fileExtension = file.name.split(".").pop();
          // Store images under a path like: meetup-covers/SHARED_MEETUP_GROUP_ID/plan_id/
          const folderPath = `${SHARED_MEETUP_GROUP_ID}/${planId}`;
          const fileName = `${folderPath}/${uuidv4()}.${fileExtension}`;

          const { data, error: uploadError } = await supabase.storage
            .from("meetup-images")
            .upload(fileName, file, {
              cacheControl: "3600",
              upsert: false, // If overwriting is needed, change to true
            });

          if (uploadError) {
            console.error("Supabase Storage upload error for meetup image:", uploadError);
            throw uploadError;
          }

          const { data: publicUrlData } = supabase.storage
            .from("meetup-images")
            .getPublicUrl(fileName);

          if (!publicUrlData || !publicUrlData.publicUrl) {
            throw new Error("Could not get public URL for uploaded meetup image.");
          }

          return { data: { publicUrl: publicUrlData.publicUrl } };
        } catch (error) {
          console.error("Error in uploadMeetupImage mutation:", error);
          return {
            error: {
              message:
                error.message || "An unknown error occurred during meetup image upload.",
            },
          };
        }
      },
      // Invalidate the specific plan after image upload, and the list (if new image makes card change)
      invalidatesTags: (result, error, { planId }) => [
        { type: "MeetupPlan", id: planId },
        { type: "MeetupPlan", id: "LIST" },
      ],
    }),
    // NEW: Mutation to update avatar_url in profiles table
    updateProfileAvatar: builder.mutation({
      queryFn: async ({ userId, avatar_url }) => { // Note: 'avatar_url' as column name
        const { data, error } = await supabase
          .from('profiles')
          .update({ avatar_url: avatar_url })
          .eq('id', userId)
          .select('avatar_url') // Select only avatar_url as that's what's being updated
          .single();

        if (error) {
          throw { status: error.code, data: error.message };
        }
        return { data };
      },
      invalidatesTags: [{ type: 'Profile', id: 'LIST' }],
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
  useGetMeetupPlansQuery,
  useGetMeetupPlanByIdQuery,
  useAddMeetupPlanMutation,
  useDeleteMeetupPlanMutation,
  useUploadMeetupImageMutation,
  useUpdateMeetupPlanMutation,
  useUpdateProfileAvatarMutation,
} = journalApi;
