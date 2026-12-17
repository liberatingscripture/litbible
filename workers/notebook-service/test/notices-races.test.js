// Saying a notice was shown, where two requests meet. "Only a session that is
// open and isn't new may say it" is checked and written as one step: the
// mark's batch begins with the guard on the account's key and lists
// (src/account.js, postNoticesShown). Each test pauses the request right
// before that batch, lets a second request finish, and lets the first go on.
// Each fails if the guard is taken out, and the test of a device signing
// itself out fails if the guard is left on the key alone; both were checked.
// Left on the lists alone, every test here passes, and none can fail: every
// change of key moves the lists' version in the same batch. The key's half
// stays, as it does in the package's other guards, in case that ever stops
// being so.
import { describe, expect, it } from "vitest";
import { call, freshAccount } from "./call.js";
import { pausingBeforeBatch } from "./pausing.js";
import { approve, changeKey, must, newDevice, setUp, setupRequest } from "./notebook.js";
import { stored, toAccount } from "./notices-kit.js";

const shownBy = (device, notice, DB) => call("POST", "/notices/shown", { token: device.token, body: { ids: [notice.id] }, env: { DB } });

describe("POST /notices/shown, racing what closes the session", () => {
  it("marks nothing when a change of key closes the session after it was read: not_open", async () => {
    const { device } = await setUp();
    const second = await approve(device);
    const notice = await toAccount(device, "demand");
    let ran = false;
    const DB = pausingBeforeBatch(async () => {
      ran = true;
      // A change of key closes every session but the one that made it.
      await changeKey(device);
    });
    const res = await shownBy(second, notice, DB);
    expect(ran).toBe(true);
    expect([res.status, res.body.error, res.body.kid]).toEqual([403, "not_open", 2]);
    expect((await stored(notice.id)).shown).toBeNull();
  });

  it("marks nothing when the session's device is removed after it was read: its session is gone", async () => {
    const { device } = await setUp();
    const second = await approve(device);
    const notice = await toAccount(device, "breach");
    const DB = pausingBeforeBatch(async () => {
      await changeKey(device, { removeDevices: [second.id] });
    });
    const res = await shownBy(second, notice, DB);
    expect([res.status, res.body.error]).toEqual([401, "sign_in"]);
    expect((await stored(notice.id)).shown).toBeNull();
  });

  it("marks nothing when the device signed itself out after its session was read: the lists moved, and its session is gone", async () => {
    const { device } = await setUp();
    const second = await approve(device);
    const notice = await toAccount(device, "breach");
    const DB = pausingBeforeBatch(async () => {
      // A device removing itself moves the lists' version and leaves the key as it was.
      await must("DELETE", `/devices/${second.id}`, { token: second.token });
    });
    const res = await shownBy(second, notice, DB);
    expect([res.status, res.body.error]).toEqual([401, "sign_in"]);
    expect((await stored(notice.id)).shown).toBeNull();
  });

  it("marks nothing when the account gets a notebook after a session with none was read: now it must be open", async () => {
    // On an account with no notebook any signed-in session may mark. Here one device sets a
    // notebook up between another session's check and its mark, so that session is no longer one that may.
    const account = freshAccount("notice-race");
    const idle = await newDevice(account);
    const notice = await toAccount(idle, "demand");
    const made = await setupRequest({ account });
    const DB = pausingBeforeBatch(async () => {
      await must("POST", "/notebook", { token: made.device.token, body: made.body });
    });
    const res = await shownBy(idle, notice, DB);
    expect([res.status, res.body.error, res.body.kid]).toEqual([403, "not_open", 1]);
    expect((await stored(notice.id)).shown).toBeNull();
  });

  it("marks, and answers as usual, when nothing moved (the pause itself changes no answer)", async () => {
    const { device } = await setUp();
    const notice = await toAccount(device, "breach");
    const DB = pausingBeforeBatch(async () => {});
    const res = await shownBy(device, notice, DB);
    expect(res.status).toBe(200);
    expect((await stored(notice.id)).shown).toBe(res.body.notices.find((n) => n.id === notice.id).shown);
  });
});
