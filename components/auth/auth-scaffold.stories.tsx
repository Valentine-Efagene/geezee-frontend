import type { Meta, StoryObj } from "@storybook/react-vite";
import { AuthField } from "./auth-field";
import { AuthScaffold } from "./auth-scaffold";
import { authLinkClass } from "./auth-styles";
import { PasswordInput } from "./password-input";
import { Input } from "@/components/ui/input";

const meta = {
  title: "Auth/AuthScaffold",
  component: AuthScaffold,
  parameters: {
    layout: "fullscreen",
    backgrounds: { default: "cream", values: [{ name: "cream", value: "#faf8f5" }] },
    docs: {
      description: {
        component:
          "Used on /login, /signup, /forgot-password with minimal chrome. Fields use `edges=\"line\"`; submit uses full-width primary Button.",
      },
    },
  },
  decorators: [
    (Story) => (
      <div className="flex min-h-[36rem] flex-col border border-stone-200 bg-white">
        <div className="relative h-36 shrink-0 bg-stone-800">
          <div className="absolute inset-0 bg-gradient-to-t from-stone-950/90 to-stone-700/40" />
          <p className="absolute bottom-4 left-4 max-w-xs font-serif text-lg font-bold text-white">
            Editorial panel (see AuthPageShell in app)
          </p>
        </div>
        <div className="flex flex-1 items-center justify-center px-4">
          <Story />
        </div>
      </div>
    ),
  ],
} satisfies Meta<typeof AuthScaffold>;

export default meta;
type Story = StoryObj<typeof meta>;

export const SignInLayout: Story = {
  args: {
    title: "Sign in",
    subtitle: "Welcome back.",
    children: (
      <form className="space-y-5" onSubmit={(e) => e.preventDefault()}>
        <AuthField id="email" label="Email">
          <Input id="email" edges="line" type="email" autoComplete="email" />
        </AuthField>
        <AuthField
          id="password"
          label="Password"
          labelAside={
            <a href="#forgot" className={`text-xs ${authLinkClass}`}>
              Forgot password?
            </a>
          }
        >
          <PasswordInput id="password" autoComplete="current-password" />
        </AuthField>
        <button
          type="submit"
          className="inline-flex w-full items-center justify-center rounded-none bg-stone-900 px-4 py-3 text-sm font-medium text-white"
        >
          Sign in
        </button>
      </form>
    ),
    footer: (
      <p>
        No account?{" "}
        <a href="#signup" className={authLinkClass}>
          Create one
        </a>
      </p>
    ),
  },
};

export const CreateAccount: Story = {
  args: {
    title: "Create account",
    subtitle: "Track orders and checkout faster.",
    children: (
      <form className="space-y-5" onSubmit={(e) => e.preventDefault()}>
        <div className="grid grid-cols-1 gap-6 sm:grid-cols-2 sm:gap-4">
          <AuthField id="givenName" label="First name">
            <Input id="givenName" edges="line" autoComplete="given-name" />
          </AuthField>
          <AuthField id="familyName" label="Last name">
            <Input id="familyName" edges="line" autoComplete="family-name" />
          </AuthField>
        </div>
        <AuthField id="email" label="Email">
          <Input id="email" edges="line" type="email" autoComplete="email" />
        </AuthField>
        <AuthField id="password" label="Password">
          <PasswordInput id="password" autoComplete="new-password" />
        </AuthField>
        <button
          type="submit"
          className="inline-flex w-full items-center justify-center rounded-none bg-stone-900 px-4 py-3 text-sm font-medium text-white"
        >
          Create account
        </button>
      </form>
    ),
  },
};