import type { Meta, StoryObj } from "@storybook/react-vite";
import { Button } from "./button";

const meta = {
  title: "UI/Button",
  component: Button,
  parameters: {
    docs: {
      description: {
        component:
          "Default radius is **sharp** (`rounded-none`) sitewide. Do not use `radius=\"sm\"` on buttons. **Switch** toggles stay pill-shaped per boolean-controls rules — not CTAs.",
      },
    },
  },
  args: {
    children: "Continue",
    radius: "none",
  },
  argTypes: {
    variant: {
      control: "select",
      options: ["primary", "secondary", "outline", "ghost", "link", "icon"],
    },
    size: {
      control: "select",
      options: ["default", "sm", "xs", "icon", "iconSm", "iconMd"],
    },
    radius: {
      control: "select",
      options: ["none", "sm", "pill"],
    },
  },
} satisfies Meta<typeof Button>;

export default meta;
type Story = StoryObj<typeof meta>;

export const Primary: Story = { args: { variant: "primary" } };

export const Secondary: Story = { args: { variant: "secondary" } };

export const Outline: Story = {
  args: { variant: "outline", size: "sm" },
};

export const Ghost: Story = { args: { variant: "ghost" } };

export const Link: Story = {
  args: { variant: "link" },
  parameters: {
    docs: {
      description: {
        story:
          "Uses the same growing underline as `UI/PlainLink` (`plainLinkClassName`).",
      },
    },
  },
};

export const FullWidth: Story = {
  args: { fullWidth: true },
  decorators: [
    (Story) => (
      <div className="w-[min(100%,20rem)]">
        <Story />
      </div>
    ),
  ],
};

export const Disabled: Story = { args: { disabled: true } };

/** PDP / shop variant chips — sharp primary + secondary, never pill. */
export const StorefrontVariantChip: Story = {
  render: () => (
    <div className="flex flex-wrap gap-2">
      <Button type="button" size="sm" variant="primary">
        Shoulder · 18&quot;
      </Button>
      <Button type="button" size="sm" variant="secondary">
        Mid chest · 22&quot;
      </Button>
    </div>
  ),
};

/** Optional softer radius for admin dashboards and long forms. */
export const AdminSoftRadius: Story = {
  args: { variant: "primary", radius: "sm" },
};

export const AllVariants: Story = {
  render: () => (
    <div className="flex w-[min(100%,22rem)] flex-col gap-3">
      <Button variant="primary">Add to bag</Button>
      <Button variant="secondary">Secondary</Button>
      <Button variant="outline" size="sm">
        Outline
      </Button>
      <Button variant="ghost">Ghost</Button>
      <Button variant="link">Link style</Button>
    </div>
  ),
};