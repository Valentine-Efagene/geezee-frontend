import type { Meta, StoryObj } from "@storybook/react-vite";
import { Input } from "@/components/ui/input";
import { AuthField } from "./auth-field";

const meta = {
  title: "Auth/AuthField",
  component: AuthField,
  args: {
    id: "email",
    label: "Email",
    children: <Input id="email" type="email" placeholder="you@example.com" />,
  },
  decorators: [
    (Story) => (
      <div className="w-[min(100%,22rem)]">
        <Story />
      </div>
    ),
  ],
} satisfies Meta<typeof AuthField>;

export default meta;
type Story = StoryObj<typeof meta>;

export const Default: Story = {};

export const WithError: Story = {
  args: { error: "Enter a valid email address." },
};

export const WithLabelAside: Story = {
  args: {
    labelAside: (
      <a href="#" className="text-xs text-stone-500 underline underline-offset-2">
        Forgot?
      </a>
    ),
  },
};