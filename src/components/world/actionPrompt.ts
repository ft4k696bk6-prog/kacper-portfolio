import type { FindId } from "./discoveries";

export type ActionPrompt = FindId | "wind" | "battery" | "solar" | "portal" | "observatory" | "investigate"
  | "gridSelector" | "crmRoute" | "linePower" | "gateSwitch" | "garageDoor" | "driveTrack"
  | "prepGrill" | "prepServe" | "cardIssue" | "cardStamp" | "walletApple" | "walletGoogle" | "cardReward";

export type SurfaceNotice = "gridWaiting" | "gridOnline" | "gridOffline" | "crmWaiting" | "crmDelivered" | "lineOnline" | "lineOffline"
  | "gateOpen" | "gateClosed" | "garageOpen" | "garageClosed" | "trackStarted" | "grillReady" | "grillWaiting" | "grillServed"
  | "passNeeded" | "twoStamps" | "appleDemo" | "googleDemo" | "loyaltyComplete";
