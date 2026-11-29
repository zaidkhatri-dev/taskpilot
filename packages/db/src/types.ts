import { customType } from "drizzle-orm/pg-core";

export const fractionalKey = customType<{ data: string }>({
  dataType() {
    return 'text collate "C"';
  },
});
