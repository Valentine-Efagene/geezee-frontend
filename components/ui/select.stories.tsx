import type { Meta, StoryObj } from "@storybook/react-vite";
import {
  Select,
  SelectContent,
  SelectItem,
  SelectTrigger,
  SelectValue,
} from "./select";

const meta = {
  title: "UI/Select",
  component: Select,
  render: () => (
    <Select defaultValue="wavy">
      <SelectTrigger className="w-56" aria-label="Texture">
        <SelectValue placeholder="Choose texture" />
      </SelectTrigger>
      <SelectContent>
        <SelectItem value="straight">Straight</SelectItem>
        <SelectItem value="wavy">Wavy</SelectItem>
        <SelectItem value="curly">Curly</SelectItem>
      </SelectContent>
    </Select>
  ),
} satisfies Meta<typeof Select>;

export default meta;
type Story = StoryObj<typeof meta>;

export const Default: Story = {};

export const Disabled: Story = {
  render: () => (
    <Select defaultValue="straight" disabled>
      <SelectTrigger className="w-56">
        <SelectValue />
      </SelectTrigger>
      <SelectContent>
        <SelectItem value="straight">Straight</SelectItem>
      </SelectContent>
    </Select>
  ),
};