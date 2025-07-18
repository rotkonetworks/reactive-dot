import { ConfigContext } from "../contexts/config.js";
import { BaseError } from "@reactive-dot/core";
import { useContext } from "solid-js";

/**
 * Primitive for getting the current config.
 *
 * @returns The current config
 */
export function createConfig() {
  const config = useContext(ConfigContext);

  if (config === undefined) {
    throw new BaseError("No config provided");
  }

  return config;
}
