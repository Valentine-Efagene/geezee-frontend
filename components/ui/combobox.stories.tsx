import type { Meta, StoryObj } from "@storybook/react-vite";
import { useState } from "react";
import { Combobox } from "./combobox";

const options = [
  { value: "ord-1", label: "GZ-1042 — Ada Okafor (₦48,500)" },
  { value: "ord-2", label: "GZ-1043 — Chidi Nwosu (₦32,000)" },
  { value: "ord-3", label: "GZ-1044 — Folake Ade (₦91,200)" },
];

const meta = {
  title: "UI/Combobox",
  component: Combobox,
  args: {
    options,
    onValueChange: () => undefined,
    placeholder: "Select order…",
    searchPlaceholder: "Search orders…",
  },
} satisfies Meta<typeof Combobox>;

export default meta;
type Story = StoryObj<typeof meta>;

export const Default: Story = {
  render: function Render() {
    const [value, setValue] = useState<string | undefined>();
    return (
      <div className="max-w-md">
        <Combobox
          options={options}
          value={value}
          onValueChange={setValue}
          placeholder="Select order…"
          searchPlaceholder="Search orders…"
        />
      </div>
    );
  },
};