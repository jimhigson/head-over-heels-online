/* eslint-disable @typescript-eslint/no-unused-vars */
const booleanValues = [false, true] as const;

type Test = {
  required: boolean;
  optional?: boolean;
  listed?: (typeof booleanValues)[number];
  nullable: boolean | null;
  withString?: "maybe" | boolean;
  onlyTrue?: true;
};
