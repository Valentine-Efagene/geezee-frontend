import type { Meta, StoryObj } from "@storybook/react-vite";
import { Select } from "./select";

const meta = {
  title: "UI/Select",
  component: Select,
  render: (args) => (
    <Select {...args}>
      <option value="">All textures</option>
      <option value="straight">Straight</option>
      <option value="wavy">Wavy</option>
      <option value="curly">Curly</option>
    </Select>
  ),
} satisfies Meta<typeof Select>;

export default meta;
type Story = StoryObj<typeof meta>;

export const Default: Story = {};

export const WithSelection: Story = { args: { defaultValue: "wavy" } };

export const Disabled: Story = {
  args: { disabled: true, defaultValue: "straight" },
};