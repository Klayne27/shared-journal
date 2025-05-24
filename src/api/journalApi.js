import { createApi, fakeBaseQuery } from "@reduxjs/toolkit/query/react";
import { supabase } from "./supabase";

export const journalApi = createApi({
  reducerPath: "journalPath",
  baseQuery: fakeBaseQuery(),
  tagTypes: ["Entries"],
  endpoints: (builder) => ({
    getJournalEntries: builder.query({
      queryFn: async () => {
        const { data, error } = await supabase
          .from("journal_entries")
          .select("*")
          .order("created_at", { ascending: false });
        if (error) return { error };
        return { data };
      },
      providesTags: (result) =>
        result
          ? [
              ...result.map(({ id }) => ({ type: "Entries", id })),
              { type: "Entries", id: "LIST" },
            ]
          : [{ type: "Entries", id: "LIST" }],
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
  }),
});

export const {
  useAddJournalEntryMutation,
  useGetJournalEntriesQuery,
  useToggleFavoriteEntryMutation,
} = journalApi;
