import { Button as ButtonPrimitive } from "@base-ui/react/button";
import { cva, type VariantProps } from "class-variance-authority";
import { cn } from "cn";

const buttonVariants = cva(
  "group/button inline-flex shrink-0 cursor-pointer items-center justify-center gap-2 border border-transparent bg-clip-padding font-semibold whitespace-nowrap transition-[color,background-color,border-color,transform] duration-150 ease-[var(--ease-out)] select-none focus-visible:outline-3 focus-visible:outline-offset-2 focus-visible:outline-[var(--color-azul-mariano)] active:not-aria-[haspopup]:scale-[0.97] disabled:pointer-events-none disabled:opacity-50 aria-invalid:border-destructive [&_svg]:pointer-events-none [&_svg]:shrink-0 [&_svg:not([class*='size-'])]:size-5",
  {
    variants: {
      variant: {
        default:
          "rounded-[var(--radius-pill)] bg-primary text-primary-foreground hover:bg-[var(--color-azul-profundo)]",
        outline:
          "rounded-[var(--radius-field)] border-primary bg-transparent text-primary hover:bg-[var(--color-pedra)]",
        secondary:
          "rounded-[var(--radius-field)] border-[var(--color-borda)] bg-secondary text-secondary-foreground hover:bg-[var(--color-borda)]",
        ghost:
          "rounded-[var(--radius-field)] text-[var(--color-azul-profundo)] hover:bg-[var(--color-pedra)]",
        destructive:
          "rounded-[var(--radius-field)] bg-destructive text-[var(--color-branco)] hover:opacity-90",
        link: "rounded-[var(--radius-field)] text-primary underline underline-offset-4 hover:text-[var(--color-azul-profundo)]",
      },
      size: {
        default: "min-h-11 px-5 py-2.5 text-base",
        sm: "min-h-11 px-4 py-2 text-sm",
        lg: "min-h-12 px-7 py-3 text-lg",
        icon: "size-11",
      },
    },
    defaultVariants: {
      variant: "default",
      size: "default",
    },
  },
);

function Button({
  className,
  variant = "default",
  size = "default",
  ...props
}: ButtonPrimitive.Props & VariantProps<typeof buttonVariants>) {
  return (
    <ButtonPrimitive
      data-slot="button"
      className={cn(buttonVariants({ variant, size, className }))}
      {...props}
    />
  );
}

export { Button, buttonVariants };
