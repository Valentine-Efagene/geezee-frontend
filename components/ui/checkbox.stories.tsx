import type { Meta, StoryObj } from "@storybook/react-vite";
import { useState } from "react";
import { Checkbox, CheckboxField } from "./checkbox";

const meta = {
  title: "UI/Checkbox",
  component: Checkbox,
} satisfies Meta<typeof Checkbox>;

export default meta;
type Story = StoryObj<typeof meta>;

export const Default: Story = {
  render: function Render() {
    const [checked, setChecked] = useState(false);
    return (
      <CheckboxField
        id="demo"
        label="Refund remaining shipping"
        checked={checked}
        onCheckedChange={setChecked}
      />
    );
  },
};

export const Disabled: Story = {
  render: () => (
    <CheckboxField
      id="demo-disabled"
      label="Unavailable"
      checked
      disabled
      onCheckedChange={() => undefined}
    />
  ),
};