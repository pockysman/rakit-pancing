import { describe, expect, it } from "vitest";
import {
  playBackHome,
  playBiteAlert,
  playCastSplash,
  playClick,
  playCloseModal,
  playHelpChime,
  playMedalFanfare,
  playMenuHover,
  playOpenMenu,
  playPlaceError,
  playPlaceOk,
  playPreviewSoon,
  playSelectKnot,
  playSnipCut,
  playStartGame,
  playStrikeSuccess,
  playToggleSound,
  playWaterDrop,
  playWindTick,
} from "../sound";

describe("cozy lakeside sound engine", () => {
  it("safely no-ops when muted", () => {
    expect(() => {
      playClick(true);
      playMenuHover(true);
      playStartGame(true);
      playOpenMenu(true);
      playSelectKnot(true);
      playPreviewSoon(true);
      playHelpChime(true);
      playCloseModal(true);
      playBackHome(true);
      playToggleSound(true);
      playPlaceOk(true);
      playPlaceError(true);
      playWindTick(true, 0);
      playWaterDrop(true);
      playSnipCut(true);
      playMedalFanfare(true, "gold");
      playCastSplash(true);
      playBiteAlert(true);
      playStrikeSuccess(true);
    }).not.toThrow();
  });

  it("safely no-ops when window / AudioContext is unavailable", () => {
    expect(() => {
      playClick(false);
      playMenuHover(false);
      playStartGame(false);
      playOpenMenu(false);
      playSelectKnot(false);
      playPreviewSoon(false);
      playHelpChime(false);
      playCloseModal(false);
      playBackHome(false);
      playToggleSound(false);
      playPlaceOk(false);
      playPlaceError(false);
      playWindTick(false, 3);
      playWindTick(false, 99);
      playWaterDrop(false);
      playSnipCut(false);
      playMedalFanfare(false, "bronze");
      playMedalFanfare(false, "silver");
      playMedalFanfare(false, "gold");
      playCastSplash(false);
      playBiteAlert(false);
      playStrikeSuccess(false);
    }).not.toThrow();
  });
});
