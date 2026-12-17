/* eslint-disable @typescript-eslint/no-unused-vars */
import type { EmptyObject } from "type-fest";

type EmptyObjectAlias = EmptyObject;
type RecordEmptyObject = Record<string, never>;
type MirrorState = { orientation: string; flippedAtRoomTime: number };
// picks none of the state's fields, so has no fields:
type PickedNothing = Partial<Pick<MirrorState, never>>;
