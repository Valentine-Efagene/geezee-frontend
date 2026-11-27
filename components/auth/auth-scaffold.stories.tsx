import type { Meta, StoryObj } from "@storybook/react-vite";
import { AuthField } from "./auth-field";
import { AuthScaffold } from "./auth-scaffold";
import { Button } from "@/components/ui/button";
import { Input } from "@/components/ui/input";

const meta = {
  title: "Auth/AuthScaffold",
  component: AuthScaffold,
  decorators: [
    (Story) => (
      <div className="w-full max-w-md">
        <Story />
      </div>
    ),
  ],
} satisfies Meta<typeof AuthScaffold>;

export default meta;
type Story = StoryObj<typeof meta>;

export const SignInLayout: Story = {
  args: {
    title: "Sign in",
    subtitle: "Welcome back to Geezee.",
    children: (
      <form className="space-y-5" onSubmit={(e) => e.preventDefault()}>
        <AuthField id="email" label="Email">
          <Input id="email" type="email" autoComplete="email" />
        </AuthField>
        <AuthField id="password" label="Password">
          <Input id="password" type="password" autoComplete="current-password" />
        </AuthField>
        <Button type="submit" fullWidth>
          Sign in
        </Button>
      </form>
    ),
    footer: <p>Don&apos;t have an account? Create one.</p>,
  },
};