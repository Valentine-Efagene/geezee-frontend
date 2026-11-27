import { useState } from "react";
import type { Meta, StoryObj } from "@storybook/react-vite";
import { NumberField } from "./number-field";

function NumberFieldDemo({
  size,
  max,
  variant,
}: {
  size?: "sm" | "default";
  max?: number;
  variant?: "boxed" | "plain";
}) {
  const [value, setValue] = useState(1);
  return (
    <NumberField
      value={value}
      onValueChange={setValue}
      min={1}
      max={max}
      size={size}
      variant={variant}
    />
  );
}

const meta = {
  title: "UI/NumberField",
  component: NumberFieldDemo,
} satisfies Meta<typeof NumberFieldDemo>;

export default meta;
type Story = StoryObj<typeof meta>;

export const Default: Story = {};

export const Small: Story = { args: { size: "sm" } };

export const WithMax: Story = { args: { max: 5 } };

export const Plain: Story = { args: { variant: "plain", size: "sm" } };