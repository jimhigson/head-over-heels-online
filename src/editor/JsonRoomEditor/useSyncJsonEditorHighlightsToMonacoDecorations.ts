import { findNodeAtLocation, type Node, parseTree } from "jsonc-parser";
import type * as Monaco from "monaco-editor";
import type { editor } from "monaco-editor";
import { useEffect, useRef, useState } from "preact/hooks";

import { useEditorAppSelector } from "../../store/store";
import { twClass } from "../../utils/twClass.tsx" with { type: "macro" };
import { selectToolHandler } from "../RoomEditingArea/interactivity/selectOpenRoomToolHandler";
import type {
  JsonEditorHighlight,
  JsonEditorHighlightType,
} from "./JsonEditorHighlight";
import { useLoadMonaco } from "./useLoadMonaco";

const highlightBlockClassNames = {
  selected: twClass("editor-selected"),
  targeter: twClass("editor-targeter"),
  targeted: twClass("editor-targeted"),
} as const satisfies Record<JsonEditorHighlightType, string>;

const useMonacoEditorText = (
  editor: editor.IStandaloneCodeEditor | null,
): string | undefined => {
  const [text, setText] = useState<string | undefined>(undefined);

  useEffect(() => {
    if (!editor) {
      setText(undefined);
      return;
    }

    // Get initial value
    setText(editor.getValue());

    const updateText = () => {
      setText(editor.getValue());
    };
    const contentListener = editor.onDidChangeModelContent(updateText);
    // the editor swaps to another room's model with no content change:
    const modelListener = editor.onDidChangeModel(updateText);

    return () => {
      contentListener.dispose();
      modelListener.dispose();
    };
  }, [editor]);

  return text;
};

/**
 * marks the json of the items the tool highlights (eg the selection) in the
 * gutter, revealing the last of them
 */
export const useSyncJsonEditorHighlightsToMonacoDecorations = (
  editor: editor.IStandaloneCodeEditor | null,
) => {
  const monaco = useLoadMonaco();

  const collectionRef = useRef<editor.IEditorDecorationsCollection | null>(
    null,
  );

  function* generateDecorationsForHighlights({
    rootNode,
    editorModel,
    jsonEditorHighlights,
    monaco,
  }: {
    rootNode: Node;
    editorModel: editor.ITextModel;
    jsonEditorHighlights: readonly JsonEditorHighlight[];
    monaco: typeof Monaco;
  }) {
    for (const { jsonItemId, type } of jsonEditorHighlights) {
      const node = findNodeAtLocation(rootNode, ["items", jsonItemId]);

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
          blockClassName: highlightBlockClassNames[type],
        },
      };
    }
  }

  const jsonEditorHighlights = useEditorAppSelector((state) =>
    selectToolHandler(state).selectJsonEditorHighlights(state),
  );

  // we also want to update decorations whe the text changes
  // to keep the decorations in sync with the changing text
  // since the changes could have moved the text around in
  // a way the the decorations can't track (like complete
  // replacement of the json)
  const editorText = useMonacoEditorText(editor);

  // sync the tool's highlights -> monaco decorations
  // (bars in the gutter, not the little icons)
  useEffect(() => {
    if (editor === null || monaco === null) {
      return;
    }

    const editorModel = editor.getModel();
    if (editorModel === null) {
      return;
    }

    if (editorText === undefined) {
      return;
    }
    // we have some editor text

    const rootNode = parseTree(editorText);

    if (rootNode === undefined) {
      return;
    }

    const decorations = [
      ...generateDecorationsForHighlights({
        rootNode,
        editorModel,
        jsonEditorHighlights,
        monaco,
      }),
    ];

    if (!collectionRef.current) {
      collectionRef.current = editor.createDecorationsCollection(decorations);
    } else {
      collectionRef.current.set(decorations); // replaces previous
    }

    if (
      decorations.length > 0 &&
      // only change position while not editing - this can be quite annoying!
      !editor.hasTextFocus()
    ) {
      // go to the end of the array for the most recently highlighted (probably)
      const rangeToReveal = decorations.at(-1)!.range;
      editor.revealRangeInCenterIfOutsideViewport(
        rangeToReveal,
        monaco.editor.ScrollType.Smooth,
      );
    }
  }, [editor, editorText, monaco, jsonEditorHighlights]);
};
