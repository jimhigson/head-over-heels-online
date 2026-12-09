import { store, useEditorAppSelector } from "../../store/store";
import { MenuItem } from "../../ui/menuBar/MenuItem";
import { Switch } from "../../ui/Switch";
import { actionCommandDefinitions } from "../commands/actionCommandDefinitions";
import { playtestAt } from "../playtest";
import { playtestAtCustomUrl } from "../playtestAtCustomUrl";
import { playtestGameUrls } from "../playtestGameUrls";
import type { PlaytestOptions } from "../PlaytestOptions";
import { resolveGameUrl } from "../resolveGameUrl";
import {
  selectPlaytestOptions,
  setPlaytestOptions,
} from "../slice/levelEditorSlice";

// the host and path, without a trailing slash, eg "localhost:5200":
const gameUrlLabel = (resolvedGameUrl: string): string => {
  const { host, pathname } = new URL(resolvedGameUrl);
  return `Playtest at ${host}${pathname.replace(/\/$/, "")}`;
};

/**
 * the games the menu offers to playtest in: the known ones, the last typed in,
 * and the one playtests open in now
 */
const offeredGameUrls = ({
  baseUrl,
  customBaseUrl,
}: PlaytestOptions): Set<string> => {
  const gameUrls = new Set(playtestGameUrls);
  if (customBaseUrl !== undefined) {
    gameUrls.add(resolveGameUrl(customBaseUrl));
  }
  return gameUrls.add(resolveGameUrl(baseUrl));
};

/** the playtest menu: playing the campaign, and the options for it */
export const PlaytestMenuItems = () => {
  const playtestOptions = useEditorAppSelector(selectPlaytestOptions);
  const { menuIcon, shortcutKeys } = actionCommandDefinitions.playtest;

  return (
    <>
      {offeredGameUrls(playtestOptions)
        .values()
        .map((gameUrl) => (
          <MenuItem
            key={gameUrl}
            label={gameUrlLabel(gameUrl)}
            icon={menuIcon}
            // the playtest shortcut plays in the game last chosen:
            shortcutKeys={
              gameUrl === resolveGameUrl(playtestOptions.baseUrl) ? shortcutKeys
              : undefined
            }
            onSelect={() => playtestAt(gameUrl)}
          />
        ))
        .toArray()}
      <MenuItem
        label="Playtest at…"
        icon={menuIcon}
        onSelect={playtestAtCustomUrl}
      />
      <MenuItem
        label="Start from"
        keepsMenuOpen
        onSelect={() =>
          store.dispatch(
            setPlaytestOptions({ fromStart: !playtestOptions.fromStart }),
          )
        }
        control={
          <Switch
            ariaLabel="Playtest start point"
            value={playtestOptions.fromStart}
            falseLabel="this room"
            trueLabel="start"
            onChange={(fromStart) =>
              store.dispatch(setPlaytestOptions({ fromStart }))
            }
          />
        }
      />
      <MenuItem
        label="Play as"
        keepsMenuOpen
        onSelect={() =>
          store.dispatch(
            setPlaytestOptions({ playAsHeels: !playtestOptions.playAsHeels }),
          )
        }
        control={
          <Switch
            ariaLabel="Playtest character"
            value={playtestOptions.playAsHeels}
            falseLabel="head"
            trueLabel="heels"
            onChange={(playAsHeels) =>
              store.dispatch(setPlaytestOptions({ playAsHeels }))
            }
          />
        }
      />
    </>
  );
};
