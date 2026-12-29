import { useEditorAppSelector } from "../../../store/store";
import { emptyArray } from "../../../utils/empty";
import { actionCommandDefinitions } from "../../commands/actionCommandDefinitions";
import { CommandMenuItem } from "../../commands/CommandMenuItem";
import { CommandToolbarButton } from "../../commands/CommandToolbarButton";
import { campaignIsSaved } from "../../editorTypes";
import { selectJustSaved } from "../../slice/editorSaveSlice";
import {
  selectCurrentCampaignInProgress,
  selectCurrentCampaignVersion,
} from "../../slice/levelEditorSlice";
import { MenuButton } from "../buttons/MenuButton";
import { MenuButtonMenu } from "../buttons/MenuButtonMenu";
import { ToolbarButton } from "../buttons/ToolbarButton";
import { useLoggedInUser } from "../useLoggedInUser";
import { useCampaignHasUnsavedChanges } from "./useCampaignHasUnsavedChanges";

export const SaveAndLoadButtons = () => {
  const user = useLoggedInUser();
  const campaignHasUnsavedChanges = useCampaignHasUnsavedChanges();
  const justSaved = useEditorAppSelector(selectJustSaved);
  const haveSavedCampaign: boolean = useEditorAppSelector((state) =>
    campaignIsSaved(selectCurrentCampaignInProgress(state)),
  );
  const savedVersion = useEditorAppSelector(selectCurrentCampaignVersion);

  return (
    <>
      {justSaved ?
        <ToolbarButton
          ariaLabel={`Saved as version ${savedVersion}`}
          disabled
          class="!bg-moss !text-white"
        >
          <span class="relative leading-none text-single-line">
            {`v${savedVersion}`}
          </span>
        </ToolbarButton>
      : <MenuButton
          main={
            <CommandToolbarButton
              command={actionCommandDefinitions.saveCampaign}
            />
          }
        >
          {user ?
            [
              <MenuButtonMenu key="saveAs">
                <CommandMenuItem
                  command={actionCommandDefinitions.saveCampaignAs}
                />
              </MenuButtonMenu>,
            ]
          : emptyArray}
        </MenuButton>
      }

      <MenuButton
        main={
          <CommandToolbarButton
            command={actionCommandDefinitions.openCampaign}
          />
        }
      >
        {haveSavedCampaign && campaignHasUnsavedChanges ?
          [
            <MenuButtonMenu key="revert">
              <CommandMenuItem
                command={actionCommandDefinitions.revertCampaign}
              />
            </MenuButtonMenu>,
          ]
        : emptyArray}
      </MenuButton>
    </>
  );
};
