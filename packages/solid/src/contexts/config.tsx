import type { Config } from "@reactive-dot/core";
import { createContext } from "solid-js";

export const ConfigContext = createContext<Config | undefined>();
