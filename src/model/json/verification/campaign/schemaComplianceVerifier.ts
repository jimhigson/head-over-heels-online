import Ajv, { type ErrorObject } from "ajv";
import { produce } from "immer";
import type { UnknownRecord } from "type-fest";

import roomSchema from "../../../../_generated/room.schema.json";
import { entries, keys } from "../../../../utils/entries";
import { getAtPath, setAtPath } from "../../../../utils/getAtPath";
import { escapeMarkdown } from "../../../../utils/markdown/escapeMarkdown";
import { type CampaignVerifier, notAutoFixable } from "../CampaignVerification";
import { itemIdMd, valueMd, withArticle } from "../helpers/messageMarkdown";
import type {
  VerificationRoomId,
  VerificationRoomItemId,
  VerificationRoomJson,
} from "../verificationTypes";

type SchemaNonCompliant = {
  roomId: VerificationRoomId;
  /** RFC 6901 JSON Pointer to the value Ajv rejected (empty string for the room root) */
  instancePath: string;
  /**
   * for a fixable error, the value `fix` writes at `instancePath` - the first of
   * the schema's allowed values. `undefined` when the issue can't be auto-fixed
   */
  enumValue?: unknown;
};

type SchemaNode = { [key: string]: unknown };

const schemaDefinitions = (
  roomSchema as { definitions: Record<string, SchemaNode> }
).definitions;

/**
 * compiling the generated room schema is the costly part, so do it once at module
 * scope - the orchestrator's `createSelector` then only re-runs validation when
 * the campaign actually changes. Mirrors `useUpdateStoreWhenJsonEdited`.
 * `allErrors` so we report every way a room is wrong, not just the first.
 */
const ajvValidate = new Ajv({ allErrors: true }).compile<VerificationRoomJson>(
  roomSchema,
);

/** follow `$ref`s until a concrete schema node is reached */
const deref = (node: SchemaNode): SchemaNode => {
  let current = node;
  while (typeof current.$ref === "string") {
    current =
      schemaDefinitions[current.$ref.slice(current.$ref.lastIndexOf("/") + 1)];
  }
  return current;
};

const isObjectData = (data: unknown): data is Record<string, unknown> =>
  typeof data === "object" && data !== null && !Array.isArray(data);

/**
 * how well the data fits an `anyOf` branch by the branch's `const`-pinned
 * properties (eg an item's `type` or a monster's `which`):
 *  * matched - the data gives at least one, and every one it gives is equal
 *  * excluded - one differs, or a required one is missing
 *  * possible - the data gives none, and none is required
 *  * unkeyed - the branch pins nothing
 */
const branchFit = (
  branch: SchemaNode,
  data: unknown,
): "excluded" | "matched" | "possible" | "unkeyed" => {
  const resolvedBranch = deref(branch);
  const properties =
    (resolvedBranch.properties as Record<string, SchemaNode> | undefined) ?? {};
  const required = (resolvedBranch.required as string[] | undefined) ?? [];
  let sawConst = false;
  let dataGaveConst = false;
  for (const [key, property] of entries(properties)) {
    const constValue = deref(property).const;
    if (constValue === undefined) {
      continue;
    }
    sawConst = true;
    if (!isObjectData(data) || !(key in data)) {
      if (required.includes(key)) {
        return "excluded";
      }
      continue;
    }
    if (data[key] !== constValue) {
      return "excluded";
    }
    dataGaveConst = true;
  }
  return (
    dataGaveConst ? "matched"
    : sawConst ? "possible"
    : "unkeyed"
  );
};

/**
 * the `anyOf` branch the data is meant to be: the first its discriminators
 * match, or else - when every branch has discriminators - the only one they
 * don't rule out (eg one whose discriminator is optional, and left out).
 * Undefined when the data doesn't say, so an unkeyed `anyOf` is left alone
 */
const branchForData = (
  anyOf: SchemaNode[],
  data: unknown,
): SchemaNode | undefined => {
  const fits = anyOf.map((branch) => ({
    branch,
    fit: branchFit(branch, data),
  }));
  const matched = fits.find(({ fit }) => fit === "matched");
  if (matched !== undefined) {
    return matched.branch;
  }
  if (fits.some(({ fit }) => fit === "unkeyed")) {
    return undefined;
  }
  const possible = fits.filter(({ fit }) => fit === "possible");
  return possible.length === 1 ? possible[0].branch : undefined;
};

/**
 * resolve the schema's `anyOf` unions down to the single branch the data's
 * discriminator `const`s select, recursing into properties, maps and arrays. The
 * result validates against exactly the branch the author meant, so Ajv reports its
 * real failures (including a missing `required` property) rather than the union of
 * every sibling branch's complaints.
 */
const narrowToData = (node: SchemaNode, data: unknown): SchemaNode => {
  const resolved = deref(node);

  const anyOf = resolved.anyOf as SchemaNode[] | undefined;
  if (anyOf !== undefined) {
    const branch = branchForData(anyOf, data);
    return branch === undefined ? resolved : narrowToData(branch, data);
  }

  if (Array.isArray(data)) {
    return isObjectData(resolved.items) && data.length > 0 ?
        {
          ...resolved,
          // one schema per element, so each is narrowed to its own branch
          items: data.map((element) =>
            narrowToData(resolved.items as SchemaNode, element),
          ),
          additionalItems: false,
        }
      : resolved;
  }

  if (!isObjectData(data)) {
    return resolved;
  }

  const properties =
    (resolved.properties as Record<string, SchemaNode> | undefined) ?? {};
  const additional = resolved.additionalProperties;
  const additionalSchema = isObjectData(additional) ? additional : undefined;
  if (resolved.properties === undefined && additionalSchema === undefined) {
    return resolved;
  }

  const narrowedProperties: Record<string, SchemaNode> = {};
  // narrow every schema'd property the data actually carries (the items map's
  // entries arrive via `additionalProperties`)...
  for (const [key, value] of entries(data)) {
    if (key in properties) {
      narrowedProperties[key] = narrowToData(properties[key], value);
    } else if (additionalSchema !== undefined) {
      narrowedProperties[key] = narrowToData(additionalSchema, value);
    }
  }
  // ...and keep the rest, so a missing `required` property's constraint still fires
  for (const [key, property] of entries(properties)) {
    if (!(key in narrowedProperties)) {
      narrowedProperties[key] = property;
    }
  }

  return {
    ...resolved,
    properties: narrowedProperties,
    // each data entry now has its own branch, so the items map becomes a closed set
    ...(additionalSchema === undefined ? {} : { additionalProperties: false }),
  };
};

const pathSegments = (pointer: string): string[] =>
  pointer === "" ?
    []
  : pointer
      .slice(1)
      .split("/")
      .map((token) => token.replace(/~1/g, "/").replace(/~0/g, "~"));

/** the enum a property at this instance path is constrained to, if any */
const enumAt = (
  schemaRoot: SchemaNode,
  segments: string[],
): undefined | unknown[] => {
  let node = deref(schemaRoot);
  for (const segment of segments) {
    if (Array.isArray(node.items)) {
      const elementSchema = (node.items as SchemaNode[])[Number(segment)];
      if (elementSchema === undefined) {
        return undefined;
      }
      node = deref(elementSchema);
      continue;
    }
    const properties = node.properties as
      Record<string, SchemaNode> | undefined;
    if (properties === undefined || !(segment in properties)) {
      return undefined;
    }
    node = deref(properties[segment]);
  }
  return Array.isArray(node.enum) ? node.enum : undefined;
};

/**
 * preferred fill values for well-known properties, used instead of the first
 * allowed value when the preference is itself one of the allowed values. Keyed by
 * property name, so eg a monster's `startDirection` faces the player rather than
 * landing on whichever direction the enum happens to list first
 */
const preferredEnumDefaults: UnknownRecord = {
  startDirection: "towards",
  activated: "on",
};

/** the value to fill an enum property with: its well-known default if allowed, else the first */
const pickEnumValue = (
  propertyName: string,
  allowedValues: undefined | unknown[],
): unknown => {
  if (allowedValues === undefined) {
    return undefined;
  }
  const preferred = preferredEnumDefaults[propertyName];
  return allowedValues.includes(preferred) ? preferred : allowedValues[0];
};

type ErrorFix = {
  /** JSON Pointer to the value to change (for a missing property, the property itself) */
  path: string;
  /** the value `fix` should write, or `undefined` when there's no safe substitution */
  enumValue: unknown;
};

/**
 * work out the fix (if any) for one error against the narrowed schema: a wrong
 * `enum` value, or a missing `required` property whose schema is itself an enum,
 * both become the first allowed value
 */
const errorFix = (error: ErrorObject, narrowed: SchemaNode): ErrorFix => {
  if (error.keyword === "enum") {
    const { allowedValues } = error.params as { allowedValues?: unknown[] };
    const segments = pathSegments(error.instancePath);
    return {
      path: error.instancePath,
      enumValue: pickEnumValue(segments.at(-1) ?? "", allowedValues),
    };
  }
  if (error.keyword === "required") {
    const { missingProperty } = error.params as { missingProperty: string };
    const allowed = enumAt(narrowed, [
      ...pathSegments(error.instancePath),
      missingProperty,
    ]);
    return {
      path:
        allowed === undefined ?
          error.instancePath
        : `${error.instancePath}/${missingProperty}`,
      enumValue: pickEnumValue(missingProperty, allowed),
    };
  }
  return { path: error.instancePath, enumValue: undefined };
};

/**
 * the ids of the items a JSON Pointer into a room points inside - none for a
 * pointer outside the items map
 */
const itemIdsAt = (pointer: string): VerificationRoomItemId[] => {
  const [firstSegment, itemId] = pathSegments(pointer);
  return firstSegment === "items" && itemId !== undefined ? [itemId] : [];
};

/** a segment that can be written with dot notation - a plain JS identifier */
const isPlainIdentifier = (segment: string): boolean =>
  /^[A-Za-z_$][\w$]*$/.test(segment);

/**
 * a value from a room's json as it reads in the json - a string as itself,
 * anything else (numbers, objects, arrays...) as json
 */
const displayValue = (value: unknown): string =>
  typeof value === "string" ? value : JSON.stringify(value);

/**
 * path segments as a JS-style accessor path, eg `config.tiles[0]`, escaped for
 * markdown so eg `[0]` isn't read as (broken) link syntax. A segment that isn't
 * a plain identifier (eg an item id containing a slash) is written as `[‘…’]`
 */
const accessorPathMd = (segments: readonly string[]): string =>
  escapeMarkdown(
    segments.reduce(
      (acc, segment, index) =>
        /^\d+$/.test(segment) ? `${acc}[${segment}]`
        : !isPlainIdentifier(segment) ? `${acc}[‘${segment}’]`
        : index === 0 ? segment
        : `${acc}.${segment}`,
      "",
    ),
  );

/**
 * what a JSON Pointer into a room points at, as a message starts with it: an
 * item and the path inside it, or else the path inside the room
 */
const subjectMd = (pointer: string): string => {
  const segments = pathSegments(pointer);
  const [firstSegment, itemId, ...insideItem] = segments;
  if (firstSegment === "items" && itemId !== undefined) {
    const itemMd = `Item ‘${itemIdMd(itemId)}’`;
    return insideItem.length === 0 ?
        itemMd
      : `${itemMd} *${accessorPathMd(insideItem)}*`;
  }
  return segments.length === 0 ? "Room" : `Room *${accessorPathMd(segments)}*`;
};

/**
 * the JSON type of a value, as the schema's `type` keyword names it
 */
const jsonTypeOf = (value: unknown): string =>
  value === null ? "null"
  : Array.isArray(value) ? "array"
  : typeof value;

/**
 * a value from a room's json, quoted as a message shows it
 */
const quotedValueMd = (value: unknown): string =>
  `‘${valueMd(displayValue(value))}’`;

/**
 * how many values a message lists before saying how many more there are
 */
const maxListedValues = 8;

/**
 * values as a message lists them, as alternatives: eg ‘off’ or ‘on’
 */
const valuesMd = (values: readonly unknown[]): string => {
  const listed = values.slice(0, maxListedValues).map(quotedValueMd);
  const unlistedCount = values.length - listed.length;
  if (unlistedCount > 0) {
    return `${listed.join(", ")} or ${unlistedCount} more`;
  }
  return listed.length === 1 ?
      listed[0]
    : `${listed.slice(0, -1).join(", ")} or ${listed.at(-1)}`;
};

/**
 * the properties that every branch of an `anyOf` pins with a `const`, with the
 * values the branches pin each to
 */
const discriminatorsOf = (
  anyOf: readonly SchemaNode[],
): Array<{ key: string; values: unknown[] }> => {
  const branchesProperties = anyOf.map(
    (branch) =>
      (deref(branch).properties as Record<string, SchemaNode> | undefined) ??
      {},
  );
  const [firstBranchProperties = {}] = branchesProperties;
  return keys(firstBranchProperties)
    .map((key) => ({
      key,
      values: branchesProperties.map((properties) =>
        key in properties ? deref(properties[key]).const : undefined,
      ),
    }))
    .filter(({ values }) => values.every((value) => value !== undefined))
    .map(({ key, values }) => ({
      key,
      values: new Set(values).values().toArray(),
    }));
};

/**
 * an `anyOf` none of whose branches the data is, described by the
 * discriminator that rules them all out, if there is one
 */
const anyOfMessage = (
  instancePath: string,
  anyOf: readonly SchemaNode[],
  data: unknown,
): string => {
  for (const { key, values } of discriminatorsOf(anyOf)) {
    if (!isObjectData(data) || !(key in data)) {
      return `${subjectMd(instancePath)} missing ${quotedValueMd(key)} - expected ${valuesMd(values)}`;
    }
    if (!values.includes(data[key])) {
      return `${subjectMd(`${instancePath}/${key}`)} expected ${valuesMd(values)} but got ${quotedValueMd(data[key])}`;
    }
  }
  return `${subjectMd(instancePath)} doesn’t match any form it can take`;
};

/**
 * one schema error as a message: what it is about, what was expected and what
 * the room has instead
 */
const errorMessage = (error: ErrorObject, room: UnknownRecord): string => {
  const subject = subjectMd(error.instancePath);
  const value = getAtPath(room, error.instancePath, pathSegments);
  const butGot = value === undefined ? "" : ` but got ${quotedValueMd(value)}`;
  switch (error.keyword) {
    case "enum": {
      const { allowedValues } = error.params as { allowedValues: unknown[] };
      return `${subject} expected ${valuesMd(allowedValues)}${butGot}`;
    }
    case "const": {
      const { allowedValue } = error.params as { allowedValue: unknown };
      return `${subject} expected ${quotedValueMd(allowedValue)}${butGot}`;
    }
    case "required": {
      const { missingProperty } = error.params as { missingProperty: string };
      return `${subject} missing ${quotedValueMd(missingProperty)}`;
    }
    case "not": {
      // a property no value is allowed for:
      if (isObjectData(error.schema) && keys(error.schema).length === 0) {
        const separatorIndex = error.instancePath.lastIndexOf("/");
        const objectPointer = error.instancePath.slice(0, separatorIndex);
        const property = pathSegments(error.instancePath).at(-1);
        return `${subjectMd(objectPointer)} has unexpected ${quotedValueMd(property)}`;
      }
      return `${subject} ${error.message ?? `fails ${valueMd(error.keyword)}`}`;
    }
    case "additionalProperties": {
      const { additionalProperty } = error.params as {
        additionalProperty: string;
      };
      const allowedProperties = keys(
        ((error.parentSchema as SchemaNode).properties as
          Record<string, SchemaNode> | undefined) ?? {},
      ).toSorted();
      const expected =
        allowedProperties.length === 0 ?
          ""
        : ` - expected ${valuesMd(allowedProperties)}`;
      return `${subject} has unexpected ${quotedValueMd(additionalProperty)}${expected}`;
    }
    case "type": {
      const { type } = error.params as { type: string };
      return `${subject} expected ${type.split(",").map(withArticle).join(" or ")} but got ${withArticle(jsonTypeOf(value))} ${quotedValueMd(value)}`;
    }
    case "anyOf":
      return anyOfMessage(
        error.instancePath,
        error.schema as SchemaNode[],
        value,
      );
    default:
      return `${subject} ${error.message ?? `fails ${valueMd(error.keyword)}`}`;
  }
};

/**
 * whether a JSON Pointer is the same as, or points inside, another
 */
const isAtOrInside = (pointer: string, outerPointer: string): boolean =>
  pointer === outerPointer || pointer.startsWith(`${outerPointer}/`);

/**
 * the errors worth reporting: the outermost failed `anyOf`'s own error, but
 * not the complaints of its branches (at or beneath its data) that led to it.
 * Ajv lists a branch's errors before the `anyOf` they belong to
 */
const reportedErrors = (errors: readonly ErrorObject[]): ErrorObject[] =>
  errors.filter((error, index) =>
    errors.every(
      (laterError, laterIndex) =>
        laterIndex <= index ||
        laterError.keyword !== "anyOf" ||
        !isAtOrInside(error.instancePath, laterError.instancePath),
    ),
  );

/**
 * a room that doesn't match the generated room JSON schema - the same validation
 * the JSON editor applies. Resolves the schema's `anyOf` unions down to the branch
 * the data's `type`/`which` discriminators select, then yields one issue per real
 * failure, saying which item (if any) it is in, what was expected and what was
 * found: a wrong or missing enum value is auto-fixable (substitute the first
 * allowed value), the rest need hand-editing. In practice this only fires for JSON
 * saved by an older build.
 */
export const schemaComplianceVerifier: CampaignVerifier<SchemaNonCompliant> = {
  name: "Room JSON schema",
  *check(campaign) {
    for (const [roomId, room] of entries(campaign.rooms)) {
      if (ajvValidate(room)) {
        continue;
      }
      const narrowed = narrowToData(
        { $ref: "#/definitions/RoomJsonSchema" },
        room,
      );
      const validateNarrowed = new Ajv({
        allErrors: true,
        strict: false,
        // errors carry their schema, to say what was allowed:
        verbose: true,
      }).compile({ ...narrowed, definitions: schemaDefinitions });
      validateNarrowed(room);

      const seen = new Set<string>();
      for (const error of reportedErrors(validateNarrowed.errors ?? [])) {
        const { path, enumValue } = errorFix(error, narrowed);
        const dedupeKey = `${error.keyword}:${path}:${JSON.stringify(error.params)}`;
        if (seen.has(dedupeKey)) {
          continue;
        }
        seen.add(dedupeKey);

        const fixable = enumValue !== undefined;
        yield {
          severity: "error",
          itemIds: itemIdsAt(path),
          roomId,
          msg: errorMessage(error, room as UnknownRecord),
          fixable,
          fixText: fixable ? `Set to ‘${enumValue}’` : `Needs hand-editing`,
          issueData: { roomId, instancePath: path, enumValue },
          verifier: schemaComplianceVerifier,
        };
      }
    }
  },
  fix(campaign, { roomId, instancePath, enumValue }) {
    if (enumValue === undefined) {
      return notAutoFixable();
    }
    return produce(campaign, (draft) => {
      // Ajv hands us a runtime JSON Pointer, so the room is widened here to keep
      // inference off the giant RoomJson type - the schema is what actually
      // constrains the value being written
      setAtPath(
        draft.rooms[roomId] as UnknownRecord,
        instancePath,
        enumValue,
        pathSegments,
      );
    });
  },
};
