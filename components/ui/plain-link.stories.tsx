import type { Meta, StoryObj } from "@storybook/react-vite";
import { PlainLink } from "./plain-link";

const meta = {
  title: "UI/PlainLink",
  component: PlainLink,
  parameters: {
    docs: {
      description: {
        component:
          "Storefront and admin text links. Underline grows from the left on hover (`globals.css` `.plain-link`). Prefer this over raw `Link` + Tailwind.",
      },
    },
    layout: "padded",
  },
  args: {
    href: "#",
    children: "Continue shopping",
    tone: "default",
    size: "sm",
  },
  argTypes: {
    tone: {
      control: "select",
      options: [
        "default",
        "muted",
        "subtle",
        "emphasis",
        "onDark",
        "inverse",
        "chrome",
        "danger",
      ],
    },
    size: {
      control: "select",
      options: ["xs", "sm", "md", "label", "chromeLabel"],
    },
  },
} satisfies Meta<typeof PlainLink>;

export default meta;
type Story = StoryObj<typeof meta>;

export const Default: Story = {};

export const Muted: Story = { args: { tone: "muted", children: "Forgot password?" } };

export const Subtle: Story = {
  args: { tone: "subtle", size: "xs", children: "Remove" },
};

export const Emphasis: Story = {
  args: { tone: "emphasis", size: "md", children: "Change password" },
};

export const Label: Story = {
  args: {
    tone: "default",
    size: "label",
    children: "Choose",
  },
};

export const OnDark: Story = {
  args: { tone: "onDark", children: "Shipping policy" },
  decorators: [
    (Story) => (
      <div className="rounded-sm bg-stone-950 p-8">
        <Story />
      </div>
    ),
  ],
};

export const Inverse: Story = {
  args: { tone: "inverse", size: "md", children: "Start shopping" },
  decorators: [
    (Story) => (
      <div className="rounded-sm bg-stone-900 p-8">
        <Story />
      </div>
    ),
  ],
};

export const Chrome: Story = {
  args: {
    tone: "chrome",
    size: "chromeLabel",
    children: "Continue shopping",
  },
  decorators: [
    (Story) => (
      <div className="rounded-sm bg-stone-800 p-8 lg:bg-[#faf8f5] lg:p-8">
        <Story />
      </div>
    ),
  ],
};

export const AllTones: Story = {
  args: { href: "#" },
  render: () => (
    <ul className="space-y-3 text-sm">
      {(
        [
          ["default", "Default"],
          ["muted", "Muted"],
          ["subtle", "Subtle"],
          ["emphasis", "Emphasis"],
        ] as const
      ).map(([tone, label]) => (
        <li key={tone}>
          <PlainLink href="#" tone={tone}>
            {label} link
          </PlainLink>
        </li>
      ))}
    </ul>
  ),
};