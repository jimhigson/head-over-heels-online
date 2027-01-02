/**
 * forgets everything an api has answered, and the status of every request, but
 * keeps any extra state. For the slice's `extraReducers`, on whichever action
 * should do this
 */
export const clearAllReducer = (state: { cache: object; requests: object }) => {
  state.cache = {};
  state.requests = {};
};
