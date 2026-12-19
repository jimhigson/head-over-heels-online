import { findNodeAtLocation, type Node, parseTree } from "jsonc-parser";
import type * as Monaco from "monaco-editor";
import type { editor } from "monaco-editor";
import { useEffect, useLayoutEffect, useRef, useState } from "preact/hooks";

import { useEditorAppSelector } from "../../store/store";
import { keys } from "../../utils/entries";
import { type EditorColour, editorColours } from "../editorColours";
import { selectToolHandler } from "../RoomEditingArea/interactivity/selectOpenRoomToolHandler";
import type { JsonEditorHighlight } from "../RoomEditingArea/interactivity/toolHandlers/ToolHandler";
import { useLoadMonaco } from "./useLoadMonaco";

const highlightBlockClassName = (meaning: EditorColour) => `editor-${meaning}`;

// each highlight is a bar in the gutter, in its editor colour. Written for
// every editor colour, so any highlight type has its rule:
const highlightBlocksCssText = keys(editorColours)
  .map(
    (meaning) =>
      `.monaco-editor .${highlightBlockClassName(meaning)} { border-color: var(--colour-${editorColours[meaning]}); border-left-width: calc(2 * var(--vscode-editorCodeLens-fontSize)); }`,
  )
  .join("\n");

/**
 * adds the css the highlights' gutter bars are drawn with into the document
 */
const useAddHighlightBlocksCssToDom = (): void => {
  useLayoutEffect(() => {
    const sheet = new CSSStyleSheet();
    sheet.replaceSync(highlightBlocksCssText);
    document.adoptedStyleSheets = [...document.adoptedStyleSheets, sheet];
    return () => {
      document.adoptedStyleSheets = document.adoptedStyleSheets.filter(
        (adopted) => adopted !== sheet,
      );
    };
  }, []);
};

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
  useAddHighlightBlocksCssToDom();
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
          blockClassName: highlightBlockClassName(type),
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
