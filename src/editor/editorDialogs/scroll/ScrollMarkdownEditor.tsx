import { Editor } from "@monaco-editor/react";
import type * as Monaco from "monaco-editor";
import type { editor } from "monaco-editor";
import { useRef } from "preact/hooks";

import { useLoadMonaco } from "../../JsonRoomEditor/useLoadMonaco";

export type ScrollMarkdownEditorProps = {
  /**
   * what the editor starts with or, if it is read-only, what it shows
   */
  markdown: string;
  readOnly?: boolean;
  onChange?: (markdown: string) => void;
  /**
   * called on ctrl+enter, or cmd+enter on macos
   */
  onSubmit: () => void;
};

/**
 * a text editor for the markdown of a scroll
 */
export const ScrollMarkdownEditor = ({
  markdown,
  readOnly = false,
  onChange,
  onSubmit,
}: ScrollMarkdownEditorProps) => {
  const isMonacoLoaded = useLoadMonaco() !== null;
  // monaco keeps the action it is given when it mounts, so the action needs
  // somewhere to read the latest callback from:
  const onSubmitRef = useRef(onSubmit);
  onSubmitRef.current = onSubmit;

  if (!isMonacoLoaded) {
    return null;
  }

  const handleMount = (
    mountedEditor: editor.IStandaloneCodeEditor,
    monaco: typeof Monaco,
  ) => {
    // monaco has its own use for these keys, so they never reach the dialog:
    mountedEditor.addAction({
      id: "submitScroll",
      label: "OK",
      keybindings: [monaco.KeyMod.CtrlCmd | monaco.KeyCode.Enter],
      run: () => onSubmitRef.current(),
    });
    if (!readOnly) {
      mountedEditor.focus();
    }
  };

  return (
    <Editor
      height="100%"
      width="100%"
      language="markdown"
      theme="hoh-dark"
      // editors with the same path share their text:
      path={readOnly ? "readOnlyScroll.md" : "scroll.md"}
      defaultValue={markdown}
      value={readOnly ? markdown : undefined}
      options={
        {
          ariaLabel: "Scroll markdown",
          readOnly,
          domReadOnly: readOnly,
          minimap: { enabled: false },
          fontSize: 14,
          lineNumbers: "off",
          folding: false,
          wordWrap: "on",
          scrollBeyondLastLine: false,
          // smart quotes are wanted in scrolls, so don't mark them as suspicious:
          unicodeHighlight: { ambiguousCharacters: false },
          quickSuggestions: false,
          wordBasedSuggestions: "off",
        } satisfies editor.IStandaloneEditorConstructionOptions
      }
      onChange={(changedMarkdown) => onChange?.(changedMarkdown ?? "")}
      onMount={handleMount}
    />
  );
};
