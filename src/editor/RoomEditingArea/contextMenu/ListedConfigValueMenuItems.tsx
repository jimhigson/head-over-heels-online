import {
  numberPlaceholder,
  type WithoutPlaceholders,
} from "../../../model/json/ConfigFromEnumerableValues";
import { getTypeOrValue } from "../../../model/json/getTypeOrValue";
import { entries } from "../../../utils/entries";
import { isObject } from "../../../utils/isObject";
import type { EditorCommandDispatchable } from "../../commands/EditorCommand";
import {
  leftOutValueLabel,
  placeholderFieldLabel,
} from "../../configValueLabel";
import { ConfigFieldSwitchMenuItem } from "./ConfigFieldSwitchMenuItem";
import { NumberInputMenuItem } from "./NumberInputMenuItem";

/**
 * a config value, or one a config field lists: a name, or an object form
 * named by its type, whose other fields are numbers or placeholders for them
 */
export type NamedValue =
  | { readonly type: string; readonly [field: string]: number | string }
  | boolean
  | string;

/**
 * the name a value is chosen by - a value left out by the left-out label
 */
const nameOf = (value: NamedValue | undefined): boolean | string =>
  value === undefined ? leftOutValueLabel : getTypeOrValue(value);

/**
 * the listed value chosen with a name: the plain name where it is listed, or
 * else its object form
 */
const listedValueNamed = <Listed extends NamedValue | undefined>(
  listedValues: readonly Listed[],
  name: boolean | string,
): Listed => {
  const plainIndex = listedValues.findIndex(
    (listedValue) => listedValue === name,
  );
  // left out is listed as undefined, so it is found by its index:
  const listedIndex =
    plainIndex !== -1 ? plainIndex : (
      listedValues.findIndex((listedValue) => nameOf(listedValue) === name)
    );
  if (import.meta.env.DEV && listedIndex === -1) {
    throw new Error(`no listed value is named ${name}`);
  }
  return listedValues[listedIndex];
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
  value: NamedValue | undefined,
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

export type ListedConfigValueMenuItemsProps<
  Listed extends NamedValue | undefined,
> = {
  /**
   * the config field the values are for, which the switch's label is made
   * from
   */
  field: string;
  /**
   * the values every selected item allows - undefined for leaving the value
   * out
   */
  listedValues: readonly Listed[];
  /**
   * each selected item's value - undefined where it is left out
   */
  values: readonly (NamedValue | undefined)[];
  action: (value: WithoutPlaceholders<Listed>) => EditorCommandDispatchable;
};

/**
 * a switch between the names of the listed values, and an input for each
 * number the selected items' name takes in its object form
 */
export const ListedConfigValueMenuItems = <
  Listed extends NamedValue | undefined,
>({
  field,
  listedValues,
  values,
  action,
}: ListedConfigValueMenuItemsProps<Listed>) => {
  // a name may be listed both plain and in an object form:
  const names = new Set(listedValues.values().map(nameOf)).values().toArray();

  // undefined (shown as mixed) unless every selected item has the same name:
  const shownName = names.find((name) =>
    values.every((value) => nameOf(value) === name),
  );

  const shownObjectForm = listedValues.find(
    (listedValue) =>
      typeof listedValue === "object" && listedValue.type === shownName,
  );

  return (
    <>
      {names.length > 1 && (
        <ConfigFieldSwitchMenuItem
          field={field}
          listedValues={names}
          value={shownName}
          action={(name) =>
            action(configValueOfListed(listedValueNamed(listedValues, name)))
          }
        />
      )}
      {shownObjectForm !== undefined &&
        placeholderFieldsOf(shownObjectForm).map((placeholderField) => {
          const [firstNumber, ...otherNumbers] = values.map((value) =>
            placeholderNumberOf(value, placeholderField),
          );
          return (
            <NumberInputMenuItem
              key={placeholderField}
              label={placeholderFieldLabel(placeholderField)}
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
                  : configValueOfListedWithNumber<Listed>(
                      shownObjectForm,
                      placeholderField,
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
