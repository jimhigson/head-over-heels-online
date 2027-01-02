import { store } from "../../store";
import { fontsApi } from "./fontsApiSlice";

export const { loadFontsUi } = fontsApi.bindToStore(store);
