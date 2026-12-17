import type { PayloadAction, SliceCaseReducers } from "@reduxjs/toolkit";
import type { UnknownRecord } from "type-fest";

import { listedValueAllows } from "../../../model/json/ConfigFromEnumerableValues";
import {
  type ConfigFieldValue,
  type EnumerableConfigField,
  listedConfigValues,
} from "../../../model/json/itemConfigEnumerableValuesTable";
import { configFieldLabel } from "../../configValueLabel";
import type { LevelEditorState } from "../levelEditorSlice";
import { mutateSelectedItemsInPlace } from "./mutateSelectedItemsInPlace";

export const configFieldReducers = {
  /**
   * set a config field of every selected item
   */
  setSelectedItemsConfigField(
    state,
    {
      payload: { field, value, timestamp },
    }: PayloadAction<{
      field: EnumerableConfigField;
      value: ConfigFieldValue<EnumerableConfigField>;
      timestamp: number;
    }>,
  ) {
    mutateSelectedItemsInPlace(
      state,
      { verb: configFieldLabel(field), timestamp },
      (item) => {
        const maybeListedValues = listedConfigValues(item.type, field);
        // the menu only offers fields every selected item's type lists:
        if (import.meta.env.DEV && maybeListedValues === undefined) {
          throw new Error(`a ${item.type}'s config has no ${field}`);
        }
        const listedValues = maybeListedValues!;
        // the menu only offers values every selected item's type lists:
        if (
          import.meta.env.DEV &&
          !listedValues.some((listedValue) =>
            listedValueAllows(listedValue, value),
          )
        ) {
          throw new Error(
            `a ${item.type} doesn't list ${JSON.stringify(value)} for its ${field}`,
          );
        }
        // the field is one the item's type lists, and the value one it allows:
        const config: UnknownRecord = item.config;
        // undefined leaves the field out, as does false where leaving it out
        // means false:
        if (
          value === undefined ||
          (value === false && listedValues.includes(undefined))
        ) {
          delete config[field];
        } else {
          config[field] = value;
        }
      },
    );
  },
} satisfies SliceCaseReducers<LevelEditorState>;
