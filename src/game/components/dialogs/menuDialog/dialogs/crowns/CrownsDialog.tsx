import { useAppSelector } from "../../../../../../store/hooks";
import { closeMenuThunk } from "../../../../../../store/slices/gameMenus/closeMenuThunk";
import { selectIsSoundMuted } from "../../../../../../store/slices/gameMenus/gameMenusSelectors";
import { selectIsSmoothingInProgress } from "../../../../../../store/slices/smoothing/smoothingSlice";
import { useDispatchActionCallback } from "../../../../../../store/useDispatchActionCallback";
import { Border } from "../../../../../../ui/Border";
import { Dialog } from "../../../../../../ui/Dialog";
import { DialogPortal } from "../../../../../../ui/DialogPortal";
import { LoadingBanner } from "../../../../../../ui/LoadingBanner";
import { LoadingBorder } from "../../../../../../ui/LoadingBorder";
import { PlayAudio } from "../../../../../../utils/sound/PlayAudio";
import { useMaybeGameApi } from "../../../../GameApiContext";
import { BackMenuItem } from "../../BackMenuItem";
import { MenuItems } from "../../MenuItems";
import { FiveCrownsDisplay } from "./FiveCrownsDisplay";

/**
 * is the game ready to play: there is a game api only once everything the game
 * needs has loaded, other than smoothed sprites, which it doesn't wait for
 */
const useIsGameLoaded = (): boolean => {
  const isGameApiReady = useMaybeGameApi() !== undefined;
  const isSmoothing = useAppSelector(selectIsSmoothingInProgress);
  return isGameApiReady && !isSmoothing;
};

const CrownsDialog = ({
  /**
   * Should we play intro music? (if sound muted ignores this value and never plays)
   */
  playMusic = false,
}: {
  playMusic?: boolean;
}) => {
  const isLoaded = useIsGameLoaded();
  const muted = useAppSelector(selectIsSoundMuted);
  const shouldPlayMusic = playMusic && !muted;

  const closeDialog = useDispatchActionCallback(closeMenuThunk, "crowns");
  return (
    <DialogPortal>
      {isLoaded ?
        <Border class="bg-pureBlack zx:bg-zxBlack toppy:bg-toppyBlack" />
      : <LoadingBorder />}

      <Dialog
        class="bg-pureBlack w-zx h-full block p-0"
        onClick={isLoaded ? closeDialog : undefined}
        dialogId="crowns"
        ariaLabel="There are five crowns to collect to be a true hero in this game. This dialog shows their collection status; clicking it will dismiss it."
      >
        {shouldPlayMusic && <PlayAudio soundId="intro" loop />}
        <FiveCrownsDisplay />
        {!isLoaded && (
          <div>
            <LoadingBanner>LOADING</LoadingBanner>
          </div>
        )}
        {isLoaded && (
          <MenuItems class="hidden">
            <BackMenuItem dialogId="crowns" />
          </MenuItems>
        )}
      </Dialog>
    </DialogPortal>
  );
};

export default CrownsDialog;
