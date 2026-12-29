import type { Meta, StoryObj } from "@storybook/react-vite";
import { Input } from "./input";

const meta = {
  title: "UI/Input",
  component: Input,
  args: {
    placeholder: "you@example.com",
    type: "email",
  },
} satisfies Meta<typeof Input>;

export default meta;
type Story = StoryObj<typeof meta>;

export const Default: Story = {};

export const WithValue: Story = { args: { defaultValue: "Geezeehairs@gmail.com" } };

export const Disabled: Story = {
  args: { disabled: true, defaultValue: "Read only" },
};

/** Sign-in / sign-up fields — underline, not boxed. */
export const LineAuth: Story = {
  args: { edges: "line", placeholder: "you@example.com", type: "email" },
  decorators: [
    (Story) => (
      <div className="w-[min(100%,18rem)] bg-white p-4">
        <Story />
      </div>
    ),
  ],
};