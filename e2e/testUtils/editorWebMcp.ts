import type { Page } from "@playwright/test";

import type { jsonResult } from "../../src/webMcp/jsonResult";

declare global {
  interface Window {
    /**
     * the webmcp tools the page registered with the stand-in model context,
     * by name
     */
    __e2e_webMcpTools?: Map<string, WebMCP.ModelContextTool>;
  }
}

/**
 * before any of the page's scripts run, give it a stand-in for the browser's
 * webmcp api that keeps every tool registered with it
 */
export const stubModelContext = async (page: Page): Promise<void> => {
  await page.addInitScript(() => {
    const registeredTools = new Map<string, WebMCP.ModelContextTool>();
    window.__e2e_webMcpTools = registeredTools;
    Object.defineProperty(navigator, "modelContext", {
      value: {
        registerTool(tool: WebMCP.ModelContextTool) {
          registeredTools.set(tool.name, tool);
        },
      },
    });
  });
};

/**
 * call a tool the page registered with the stand-in model context, as an
 * agent would, and read back the json its result holds
 */
export const callWebMcpTool = async (
  page: Page,
  toolName: string,
  input: Record<string, unknown>,
): Promise<unknown> => {
  const {
    content: [{ text }],
  } = await page.evaluate(
    async ({ toolName: name, input: toolInput }) => {
      const maybeTool = window.__e2e_webMcpTools?.get(name);
      if (maybeTool === undefined) {
        throw new Error(`no webmcp tool named ${name} was registered`);
      }
      // the editor's tools all answer with json text:
      return (await maybeTool.execute(toolInput, {
        signal: new AbortController().signal,
      })) as ReturnType<typeof jsonResult>;
    },
    { toolName, input },
  );
  return JSON.parse(text);
};
