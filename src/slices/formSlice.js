import { createSlice } from "@reduxjs/toolkit"

const initialState = {
    title: '',
    content: '',
    date: null,
}

const formSlice = createSlice({
    name: 'form',
    initialState,
})

export const {submitForm} = formSlice.actions

export default formSlice.reducer