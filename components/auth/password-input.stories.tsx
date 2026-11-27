import type { Meta, StoryObj } from "@storybook/react-vite";
import { PasswordInput } from "./password-input";

const meta = {
  title: "Auth/PasswordInput",
  component: PasswordInput,
  args: {
    placeholder: "At least 12 characters",
  },
  decorators: [
    (Story) => (
      <div className="w-[min(100%,22rem)]">
        <Story />
      </div>
    ),
  ],
} satisfies Meta<typeof PasswordInput>;

export default meta;
type Story = StoryObj<typeof meta>;

export const Default: Story = {};

export const WithValue: Story = {
  args: { defaultValue: "my-secret-password" },
};