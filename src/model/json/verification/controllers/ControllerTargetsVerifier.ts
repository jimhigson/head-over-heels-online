import { produce } from "immer";

import { entries } from "../../../../utils/entries";
import type { OptionallyNamedCampaign } from "../../../modelTypes";
import type { RoomJson } from "../../../RoomJson";
import { roomJsonItemsEntriesIterable } from "../../../RoomJsonItemIterators";
import {
  type ControllerJsonItem,
  isControllerJsonItem,
} from "../../ControllerJsonItem";
import { getControlledItemIdsForControllerItem } from "../../getControlledItemIdsForControllerItem";
import { rewriteControllerTargetIdsInPlace } from "../../rewriteControllerTargetIdsInPlace";
import type {
  CampaignVerificationIssue,
  CampaignVerifier,
} from "../CampaignVerification";
import { itemIdMd, valueMd } from "../helpers/messageMarkdown";

type ControllerTargetIssue<RoomId extends string> =
  | {
      /** a modification's `expectType` doesn't match its target's type */
      type: "expectTypeMismatch";
      roomId: RoomId;
      itemId: string;
      targetId: string;
      expectType: string;
      actualType: string;
    }
  | {
      /** an explicitly listed target that isn't in the room */
      type: "missingTarget";
      roomId: RoomId;
      itemId: string;
      targetId: string;
    }
  | {
      /** no item in the room is acted on, explicitly or implicitly */
      type: "controlsNothing";
      roomId: RoomId;
      itemId: string;
    };

/**
 * switches, buttons, timers and joysticks whose targets are missing from the
 * room, are of a type their modification doesn't expect, or who end up
 * controlling nothing at all. Only missing targets are auto-fixable (by
 * dropping them); the right fix for the others depends on intent
 */
export class ControllerTargetsVerifier<
  RoomId extends string,
> implements CampaignVerifier<ControllerTargetIssue<RoomId>, RoomId> {
  readonly verifierName = "Controller targets";
  *check(
    campaign: OptionallyNamedCampaign<RoomId>,
  ): Generator<
    CampaignVerificationIssue<ControllerTargetIssue<RoomId>, RoomId>
  > {
    for (const [roomId, room] of entries(campaign.rooms)) {
      for (const [itemId, item] of roomJsonItemsEntriesIterable(room.items)) {
        if (isControllerJsonItem(item)) {
          yield* this.#controllerIssues(roomId, room, itemId, item);
        }
      }
    }
  }
  fix(
    campaign: OptionallyNamedCampaign<RoomId>,
    issueData: ControllerTargetIssue<RoomId>,
  ): OptionallyNamedCampaign<RoomId> {
    if (issueData.type !== "missingTarget") {
      throw new Error(
        `controller target issue ‘${issueData.type}’ cannot be auto-fixed`,
      );
    }
    const { roomId, itemId, targetId } = issueData;
    if (targetId in campaign.rooms[roomId].items) {
      throw new Error(
        `cannot auto-fix ‘${itemId}’ in ‘${roomId}’: ‘${targetId}’ now exists`,
      );
    }
    return produce(campaign, (draft: OptionallyNamedCampaign<RoomId>) => {
      rewriteControllerTargetIdsInPlace(
        draft.rooms[roomId].items[itemId],
        (controlTargetId) =>
          controlTargetId === targetId ? undefined : controlTargetId,
      );
    });
  }
  *#controllerIssues(
    roomId: RoomId,
    room: RoomJson<RoomId, string>,
    itemId: string,
    item: ControllerJsonItem<RoomId, string>,
  ): Generator<
    CampaignVerificationIssue<ControllerTargetIssue<RoomId>, RoomId>
  > {
    for (const targetId of getControlledItemIdsForControllerItem(item)) {
      if (targetId in room.items) {
        continue;
      }
      yield {
        severity: "error",
        roomId,
        itemIds: [itemId],
        msg: `‘${itemIdMd(itemId)}’ in ‘${valueMd(roomId)}’ targets item ‘${itemIdMd(targetId)}’, which isn't in the room`,
        fixable: true,
        fixText: `Remove the missing target ‘${targetId}’ from ‘${itemId}’ in ‘${roomId}’`,
        issueData: { type: "missingTarget", roomId, itemId, targetId },
        verifier: this,
      };
    }

    if (item.type !== "joystick") {
      for (const { itemIds, expectType } of item.config.controls) {
        for (const targetId of itemIds ?? []) {
          const actualType = room.items[targetId]?.type;
          if (actualType === undefined || actualType === expectType) {
            continue;
          }
          yield {
            severity: "warning",
            roomId,
            itemIds: [itemId],
            msg: `‘${itemIdMd(itemId)}’ in ‘${valueMd(roomId)}’ expects ‘${itemIdMd(targetId)}’ to be a ‘${valueMd(expectType)}’, but it's a ‘${valueMd(actualType)}’`,
            fixable: false,
            fixText: `Change ‘${itemId}’'s expectType to ‘${actualType}’, or point it at a ‘${expectType}’`,
            issueData: {
              type: "expectTypeMismatch",
              roomId,
              itemId,
              targetId,
              expectType,
              actualType,
            },
            verifier: this,
          };
        }
      }
    }

    if (
      !getControlledItemIdsForControllerItem(item, room).some(
        (targetId) => targetId in room.items,
      )
    ) {
      yield {
        severity: "warning",
        roomId,
        itemIds: [itemId],
        msg: `‘${itemIdMd(itemId)}’ in ‘${valueMd(roomId)}’ doesn't control any item in the room`,
        fixable: false,
        fixText: `Give ‘${itemId}’ a target that's in the room, or remove it`,
        issueData: { type: "controlsNothing", roomId, itemId },
        verifier: this,
      };
    }
  }
}
