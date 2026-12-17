import { findNodeAtLocation } from "jsonc-parser";
import type * as Monaco from "monaco-editor";
import type { editor } from "monaco-editor";
import { useEffect, useRef } from "preact/hooks";

import type { SceneryName } from "../../sprites/planets";
import { textureForItem } from "../../sprites/textureForItem";
import { useEditorAppSelector } from "../../store/store";
import { keys } from "../../utils/entries";
import { twClass } from "../../utils/twClass.tsx";
import type { Xy } from "../../utils/vectors/vectors";
import type { EditorRoomJsonItems } from "../editorTypes";
import {
  selectCurrentCommittedRoomJson,
  selectCursorRoom,
} from "../slice/levelEditorSlice";
import { getParsedJsonFromEditor } from "./getParsedJsonFromEditor";
import { useLoadMonaco } from "./useLoadMonaco";

function* generateItemIconDecorations({
  editor,
  jsonItems,
  scenery,
  cameraAngle,
  monaco,
}: {
  editor: editor.IStandaloneCodeEditor;
  jsonItems: EditorRoomJsonItems;
  scenery: SceneryName;
  cameraAngle: Xy;
  monaco: typeof Monaco;
  //decorationsOptions: editor.IModelDecorationOptions;
}): Generator<editor.IModelDeltaDecoration, void, void> {
  const editorModel = editor.getModel();
  if (editorModel === null) {
    return;
  }

  const rootNode = getParsedJsonFromEditor(editor);

  if (rootNode === undefined) {
    return;
  }

  for (const selectedJsonItemId of keys(jsonItems)) {
    const node = findNodeAtLocation(rootNode, ["items", selectedJsonItemId]);

    if (node === undefined) {
      continue;
    }

    const { lineNumber: startLineNumber, column: startColumn } =
      editorModel.getPositionAt(node.offset);
    const { lineNumber: endLineNumber, column: endColumn } =
      editorModel.getPositionAt(node.offset + node.length);

    yield {
      range: new monaco.Range(
        startLineNumber,
        startColumn,
        endLineNumber,
        endColumn,
      ),
      options: {
        stickiness:
          monaco.editor.TrackedRangeStickiness.AlwaysGrowsWhenTypingAtEdges,
        blockClassName: twClass(
          // nb: texture name needs to not have a dot in it for this to work!
          `sprite-in-monaco-editor-gutter ${textureForItem(
            jsonItems[selectedJsonItemId],
            scenery,
            cameraAngle,
          )}`,
        ),
      },
    };
  }
}

export const useItemIconDecorations = (
  editor: editor.IStandaloneCodeEditor | null,
): editor.IEditorDecorationsCollection | null => {
  const monaco = useLoadMonaco();
  const jsonItems = useEditorAppSelector(
    (state) => selectCurrentCommittedRoomJson(state).items,
  );
  const scenery = useEditorAppSelector(
    (state) => selectCurrentCommittedRoomJson(state).planet,
  );
  const cameraAngle = useEditorAppSelector(
    (state) => selectCursorRoom(state).cameraAngle,
  );

  const collectionRef = useRef<editor.IEditorDecorationsCollection | null>(
    null,
  );

  useEffect(() => {
    if (editor === null || monaco === null) {
      return;
    }

    const placeIcons = () => {
      const decorations = [
        ...generateItemIconDecorations({
          editor,
          jsonItems,
          monaco,
          scenery,
          cameraAngle,
        }),
      ];

      if (!collectionRef.current) {
        collectionRef.current = editor.createDecorationsCollection(decorations);
      } else {
        collectionRef.current.set(decorations); // replaces previous
      }
    };

    placeIcons();
    // replacing the text, or swapping in another room's, loses the icons even
    // where the items are the same (eg changing the room's colour or id):
    const contentListener = editor.onDidChangeModelContent(placeIcons);
    const modelListener = editor.onDidChangeModel(placeIcons);
    return () => {
      contentListener.dispose();
      modelListener.dispose();
    };
  }, [editor, jsonItems, monaco, scenery, cameraAngle]);

  return collectionRef.current;
};
