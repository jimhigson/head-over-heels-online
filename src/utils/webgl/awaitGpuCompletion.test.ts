import { expect, test } from "vitest";

import { awaitGpuCompletion } from "./awaitGpuCompletion";

// webgl2's values for these enums - the test environment has no webgl:
const syncGpuCommandsComplete = 0x91_17;
const timeoutExpired = 0x91_1b;
const conditionSatisfied = 0x91_1c;
const waitFailed = 0x91_1d;

test("resolves once the gpu signals the fence", async () => {
  const statuses = [timeoutExpired, conditionSatisfied];
  const gl = {
    SYNC_GPU_COMMANDS_COMPLETE: syncGpuCommandsComplete,
    TIMEOUT_EXPIRED: timeoutExpired,
    WAIT_FAILED: waitFailed,
    fenceSync: () => ({}),
    flush() {},
    clientWaitSync: () => statuses.shift(),
    deleteSync() {},
  } as unknown as WebGL2RenderingContext;

  await expect(awaitGpuCompletion(gl)).resolves.toBeUndefined();
});

test("rejects when the context is lost while waiting", async () => {
  const gl = {
    SYNC_GPU_COMMANDS_COMPLETE: syncGpuCommandsComplete,
    TIMEOUT_EXPIRED: timeoutExpired,
    WAIT_FAILED: waitFailed,
    fenceSync: () => ({}),
    flush() {},
    // a lost context's fence fails rather than signalling
    clientWaitSync: () => waitFailed,
    deleteSync() {},
  } as unknown as WebGL2RenderingContext;

  await expect(awaitGpuCompletion(gl)).rejects.toThrow("webgl context lost");
});

test("rejects when the context is already lost", async () => {
  const gl = {
    SYNC_GPU_COMMANDS_COMPLETE: syncGpuCommandsComplete,
    TIMEOUT_EXPIRED: timeoutExpired,
    WAIT_FAILED: waitFailed,
    // a lost context gives no fence
    fenceSync: () => null,
    flush() {},
    clientWaitSync: () => waitFailed,
    deleteSync() {},
  } as unknown as WebGL2RenderingContext;

  await expect(awaitGpuCompletion(gl)).rejects.toThrow("webgl context lost");
});
