import { randomUUID } from "crypto";

export function createId(prefix = "id") {
  return `${prefix}_${randomUUID().replaceAll("-", "").slice(0, 12)}`;
}
