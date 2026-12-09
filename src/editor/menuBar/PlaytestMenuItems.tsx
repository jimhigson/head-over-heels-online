import { store, useEditorAppSelector } from "../../store/store";
import { MenuItem } from "../../ui/menuBar/MenuItem";
import { Switch } from "../../ui/Switch";
import { actionCommandDefinitions } from "../commands/actionCommandDefinitions";
import { playtestAt } from "../playtest";
import { playtestAtCustomUrl } from "../playtestAtCustomUrl";
import { playtestGameUrls } from "../playtestGameUrls";
import type { PlaytestOptions } from "../PlaytestOptions";
import {
  selectPlaytestOptions,
  setPlaytestOptions,
} from "../slice/levelEditorSlice";

// the url without its protocol or trailing slash, eg "localhost:5200":
const gameUrlLabel = (url: string): string =>
  `Playtest at ${url.replace(/^https?:\/\//, "").replace(/\/$/, "")}`;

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
    gameUrls.add(customBaseUrl);
  }
  return gameUrls.add(baseUrl);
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
              gameUrl === playtestOptions.baseUrl ? shortcutKeys : undefined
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
