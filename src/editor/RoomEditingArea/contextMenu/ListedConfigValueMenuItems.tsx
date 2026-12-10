import {
  numberPlaceholder,
  type WithoutPlaceholders,
} from "../../../model/json/ConfigFromEnumerableValues";
import { getTypeOrValue } from "../../../model/json/getTypeOrValue";
import { entries } from "../../../utils/entries";
import { isObject } from "../../../utils/isObject";
import type { EditorCommandDispatchable } from "../../commands/EditorCommand";
import {
  configValueLabel,
  placeholderFieldLabel,
} from "../../configValueLabel";
import { NumberInputMenuItem } from "./NumberInputMenuItem";
import { SwitchMenuItem } from "./SwitchMenuItem";

/**
 * a config value, or one a config field lists: a name, or an object form
 * named by its type, whose other fields are numbers or placeholders for them
 */
type NamedValue =
  | { readonly type: string; readonly [field: string]: number | string }
  | boolean
  | string;

/**
 * the listed value chosen with a name: the plain name where it is listed, or
 * else its object form
 */
const listedValueNamed = <Listed extends NamedValue>(
  listedValues: readonly Listed[],
  name: boolean | string,
): Listed => {
  const maybeListed =
    listedValues.find((listedValue) => listedValue === name) ??
    listedValues.find((listedValue) => getTypeOrValue(listedValue) === name);
  if (import.meta.env.DEV && maybeListed === undefined) {
    throw new Error(`no listed value is named ${name}`);
  }
  return maybeListed!;
};

/**
 * the fields of a listed object form that take any number
 */
const placeholderFieldsOf = (listedValue: NamedValue): string[] =>
  isObject(listedValue) ?
    entries<string, number | string>(listedValue)
      .filter(([, listedField]) => listedField === numberPlaceholder)
      .map(([field]) => field)
  : [];

/**
 * the number a config value gives a placeholder field, if it gives one
 */
const placeholderNumberOf = (
  value: NamedValue,
  field: string,
): number | undefined =>
  isObject(value) && typeof value[field] === "number" ?
    value[field]
  : undefined;

/**
 * the config value a listed value gives when chosen, before its placeholders'
 * numbers are given: they are left out
 */
const configValueOfListed = <Listed,>(
  listedValue: Listed,
): WithoutPlaceholders<Listed> =>
  // only an object form's placeholder fields are left out, which its type allows:
  (isObject(listedValue) ?
    Object.fromEntries(
      entries(listedValue).filter(
        ([, listedField]) => listedField !== numberPlaceholder,
      ),
    )
  : listedValue) as WithoutPlaceholders<Listed>;

/**
 * the config value a listed object form gives, with a number for one of its
 * placeholder fields
 */
const configValueOfListedWithNumber = <Listed,>(
  listedObjectForm: Listed,
  field: string,
  placeholderNumber: number,
): WithoutPlaceholders<Listed> => ({
  ...configValueOfListed(listedObjectForm),
  [field]: placeholderNumber,
});

export type ListedConfigValueMenuItemsProps<Listed extends NamedValue> = {
  label: string;
  /**
   * the values every selected item allows
   */
  listedValues: readonly Listed[];
  /**
   * each selected item's value
   */
  values: readonly NamedValue[];
  action: (value: WithoutPlaceholders<Listed>) => EditorCommandDispatchable;
};

/**
 * a switch between the names of the listed values, and an input for each
 * number the selected items' name takes in its object form
 */
export const ListedConfigValueMenuItems = <Listed extends NamedValue>({
  label,
  listedValues,
  values,
  action,
}: ListedConfigValueMenuItemsProps<Listed>) => {
  // a name may be listed both plain and in an object form:
  const names = new Set(
    listedValues.values().map((listedValue) => getTypeOrValue(listedValue)),
  )
    .values()
    .toArray();

  // undefined (shown as mixed) unless every selected item has the same name:
  const shownName = names.find((name) =>
    values.every((value) => getTypeOrValue(value) === name),
  );

  const shownObjectForm = listedValues.find(
    (listedValue) =>
      typeof listedValue === "object" && listedValue.type === shownName,
  );

  return (
    <>
      {names.length > 1 && (
        <SwitchMenuItem
          label={label}
          values={names}
          valueLabels={names.map(configValueLabel)}
          value={shownName}
          action={(name) =>
            action(configValueOfListed(listedValueNamed(listedValues, name)))
          }
        />
      )}
      {shownObjectForm !== undefined &&
        placeholderFieldsOf(shownObjectForm).map((field) => {
          const [firstNumber, ...otherNumbers] = values.map((value) =>
            placeholderNumberOf(value, field),
          );
          return (
            <NumberInputMenuItem
              key={field}
              label={placeholderFieldLabel(field)}
              // undefined (shown empty) unless every selected item has the same number:
              value={
                otherNumbers.every((number) => number === firstNumber) ?
                  firstNumber
                : undefined
              }
              action={(number) =>
                action(
                  number === undefined ?
                    // no number - the name's plain value:
                    configValueOfListed(
                      listedValueNamed(
                        listedValues,
                        getTypeOrValue(shownObjectForm),
                      ),
                    )
                  : configValueOfListedWithNumber(
                      shownObjectForm,
                      field,
                      number,
                    ),
                )
              }
            />
          );
        })}
    </>
  );
};
