import { useState } from "preact/hooks";

import type { ItemInPlayType } from "../../model/itemInPlay/ItemInPlay";
import { itemInPlayTypes } from "../../model/itemInPlay/itemInPlayTypes";
import { roomItemsIterable } from "../../model/roomItemsInPlayIterators";
import type { RoomStateItems } from "../../model/RoomState";
import { useAppDispatch } from "../../store/hooks";
import {
  useShowBoundingBoxTypes,
  useShowRoomScrollBounds,
  useShowSubrooms,
} from "../../store/slices/gameMenus/gameMenusSelectors";
import {
  setShowBoundingBoxType,
  setShowBoundingBoxTypes,
  toggleUserSetting,
} from "../../store/slices/userSettings/userSettingsSlice";
import { Button } from "../../ui/Button";
import { cn } from "../../ui/cn";
import { Command } from "../../ui/command/Command";
import { CommandGroup } from "../../ui/command/CommandGroup";
import { CommandInput } from "../../ui/command/CommandInput";
import { CommandItem } from "../../ui/command/CommandItem";
import { CommandList } from "../../ui/command/CommandList";
import { CommandMatch } from "../../ui/command/CommandMatch";
import { PopoverPanel } from "../../ui/PopoverPanel";
import { Switch, SwitchN } from "../../ui/Switch";
import { useUniqueId } from "../../utils/preact/useUniqueId";

const sortedItemInPlayTypes = itemInPlayTypes.toSorted();

const allItemsStates = ["none", "some", "all"] as const;
type AllItemsState = (typeof allItemsStates)[number];

const allItemsState = (selectedCount: number): AllItemsState => {
  if (selectedCount === 0) {
    return "none";
  }
  if (selectedCount === itemInPlayTypes.length) {
    return "all";
  }
  return "some";
};

const triggerLabel = (selected: ItemInPlayType[]): string => {
  if (selected.length === 0) {
    return "none";
  }
  if (selected.length === itemInPlayTypes.length) {
    return "all";
  }
  if (selected.length === 1) {
    return selected[0];
  }
  return `${selected.length}`;
};

export type ShowBoundingBoxSelectProps = {
  getCurrentRoomItems?: () => RoomStateItems<string, string> | undefined;
};

export const ShowBoundingBoxSelect = ({
  getCurrentRoomItems,
}: ShowBoundingBoxSelectProps) => {
  const dispatch = useAppDispatch();
  const selected = useShowBoundingBoxTypes();
  const selectedSet = new Set(selected);
  const showRoomScrollBounds = useShowRoomScrollBounds();
  const showSubrooms = useShowSubrooms();
  const [open, setOpen] = useState(false);
  const popoverId = useUniqueId();
  const [visibleTypes, setVisibleTypes] = useState<readonly ItemInPlayType[]>(
    sortedItemInPlayTypes,
  );

  const [typesNotInRoom, setTypesNotInRoom] = useState<
    readonly ItemInPlayType[]
  >([]);

  const handleOpenChange = (nextOpen: boolean) => {
    if (nextOpen && getCurrentRoomItems) {
      const items = getCurrentRoomItems();
      if (items) {
        const typesInRoom = new Set(
          roomItemsIterable(items).map((item) => item.type),
        );
        setVisibleTypes(
          sortedItemInPlayTypes.filter((t) => typesInRoom.has(t)),
        );
        setTypesNotInRoom(
          sortedItemInPlayTypes.filter((t) => !typesInRoom.has(t)),
        );
      } else {
        setVisibleTypes(sortedItemInPlayTypes);
        setTypesNotInRoom([]);
      }
    }
    setOpen(nextOpen);
  };

  return (
    <>
      <Button
        class={cn(
          "h-2 px-1 flex flex-row gap-1 justify-start leading-none w-13",
        )}
        popovertarget={popoverId}
      >
        <span class="text-single-line grow overflow-hidden text-left">
          {triggerLabel(selected)}
        </span>
        <span class="text-single-line grow-0">{open ? "X" : "⬇"}</span>
      </Button>
      <PopoverPanel id={popoverId} open={open} onOpenChange={handleOpenChange}>
        <Command class="w-24">
          <CommandInput autoFocus placeholder="filter types..." />
          <CommandList class="max-h-18">
            <CommandGroup>
              <CommandItem
                value="__room-scroll-bounds__"
                onSelect={() => {
                  dispatch(
                    toggleUserSetting({
                      path: "displaySettings.showRoomScrollBounds",
                    }),
                  );
                }}
                class="px-1"
              >
                <Switch
                  class="w-full"
                  value={showRoomScrollBounds}
                  label="scroll bounds"
                />
              </CommandItem>
              <CommandItem
                value="__sub-rooms__"
                onSelect={() => {
                  dispatch(
                    toggleUserSetting({
                      path: "displaySettings.showSubrooms",
                    }),
                  );
                }}
                class="px-1"
              >
                <Switch class="w-full" value={showSubrooms} label="sub-rooms" />
              </CommandItem>
            </CommandGroup>
            <CommandGroup>
              <div class="px-1 py-half">
                <SwitchN
                  class="w-full"
                  value={allItemsState(selected.length)}
                  values={allItemsStates}
                  onChange={(newValue) => {
                    dispatch(
                      setShowBoundingBoxTypes(
                        newValue === "none" ? [] : [...itemInPlayTypes],
                      ),
                    );
                  }}
                  label="items"
                />
              </div>
            </CommandGroup>
            <CommandGroup
              heading={
                <span class="text-moss zx:text-zxGreen toppy:text-toppyCool2 pl-1 mt-1 block">
                  <span class="text-double-height">In room:</span>
                </span>
              }
            >
              {visibleTypes.map((itemType) => (
                <CommandItem
                  key={itemType}
                  value={itemType}
                  onSelect={() => {
                    dispatch(
                      setShowBoundingBoxType({
                        itemType,
                        value: !selectedSet.has(itemType),
                      }),
                    );
                  }}
                  class="px-1"
                >
                  <Switch
                    class="w-full"
                    value={selectedSet.has(itemType)}
                    label={<CommandMatch text={itemType} />}
                  />
                </CommandItem>
              ))}
            </CommandGroup>

            {typesNotInRoom.length > 0 && (
              <CommandGroup
                heading={
                  <span class="text-moss zx:text-zxGreen toppy:text-toppyCool2 pl-1 mt-1 block">
                    <span class="text-double-height">Others</span>
                  </span>
                }
              >
                {typesNotInRoom.map((itemType) => (
                  <CommandItem
                    key={itemType}
                    value={itemType}
                    onSelect={() => {
                      dispatch(
                        setShowBoundingBoxType({
                          itemType,
                          value: !selectedSet.has(itemType),
                        }),
                      );
                    }}
                    class="px-1"
                  >
                    <Switch
                      class="w-full"
                      value={selectedSet.has(itemType)}
                      label={<CommandMatch text={itemType} />}
                    />
                  </CommandItem>
                ))}
              </CommandGroup>
            )}
          </CommandList>
        </Command>
      </PopoverPanel>
    </>
  );
};
