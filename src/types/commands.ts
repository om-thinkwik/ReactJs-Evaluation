export type Command = {
  id: string;
  label: string;
  group: "Navigation" | "Create" | "Settings" | "Recent";
  keywords?: string[]; // extra terms to match against
  action: () => void | Promise<void>;
};
