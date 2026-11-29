import type { Meta, StoryObj } from "@storybook/react-vite";
import { Card, CardLink, cardMutedClassName } from "./card";

const meta = {
  title: "UI/Card",
  component: Card,
  parameters: {
    docs: {
      description: {
        component:
          "Sharp bordered panels (`rounded-none`). Use **Card** / **CardLink** instead of one-off `rounded-sm` wrappers.",
      },
    },
  },
} satisfies Meta<typeof Card>;

export default meta;
type Story = StoryObj<typeof meta>;

export const Default: Story = {
  render: () => (
    <Card className="max-w-sm p-5">
      <p className="text-sm text-stone-700">Account summary or admin panel.</p>
    </Card>
  ),
};

export const Muted: Story = {
  render: () => (
    <div className={`max-w-sm p-4 ${cardMutedClassName}`}>
      <p className="text-sm text-stone-600">Nested summary block.</p>
    </div>
  ),
};

export const InteractiveLink: Story = {
  render: () => (
    <CardLink href="#" className="max-w-sm p-4">
      Finance overview →
    </CardLink>
  ),
};