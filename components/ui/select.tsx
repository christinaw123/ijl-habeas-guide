"use client";

import * as React from "react";
import * as SelectPrimitive from "@radix-ui/react-select";
import {ChevronDown, ChevronUp } from "lucide-react";
import { cn } from "@/lib/utils";
import { useLanguage } from "@/lib/i18n/LanguageContext";

// Radix doesn't read <html dir>; without an explicit dir it renders the menu
// as LTR even when the page is Arabic.
export function Select(props: React.ComponentPropsWithoutRef<typeof SelectPrimitive.Root>) {
  const { dir } = useLanguage();
  return <SelectPrimitive.Root dir={dir} {...props} />;
}
export const SelectValue = SelectPrimitive.Value;

export const SelectTrigger = React.forwardRef<
  React.ElementRef<typeof SelectPrimitive.Trigger>,
  React.ComponentPropsWithoutRef<typeof SelectPrimitive.Trigger> & {
    /** Replaces the default chevron. */
    icon?: React.ReactNode;
  }
>(({ className, children, icon, ...props }, ref) => (
  <SelectPrimitive.Trigger
    ref={ref}
    className={cn(
      "flex h-12 w-full items-center justify-between rounded-[10px] border border-(--ijl-input-border) bg-white px-4 py-3",
      "font-proxima text-[16px] leading-[22.4px] text-foreground",
      "focus:outline-none focus-visible:ring-2 focus-visible:ring-(--ijl-accent) focus-visible:ring-offset-2 focus-visible:ring-offset-white",
      "disabled:cursor-not-allowed disabled:opacity-50",
      className
    )}
    {...props}
  >
    {children}
    <SelectPrimitive.Icon asChild>
      {icon ?? <ChevronDown className="h-4 w-4 text-[#2F2E2E]" />}
    </SelectPrimitive.Icon>
  </SelectPrimitive.Trigger>
));
SelectTrigger.displayName = SelectPrimitive.Trigger.displayName;

export const SelectContent = React.forwardRef<
  React.ElementRef<typeof SelectPrimitive.Content>,
  React.ComponentPropsWithoutRef<typeof SelectPrimitive.Content>
>(({ className, children, position = "popper", ...props }, ref) => (
  <SelectPrimitive.Portal>
    <SelectPrimitive.Content
      ref={ref}
      position={position}
      side="bottom"
      sideOffset={4}
      avoidCollisions={false}
      collisionPadding={8}
      className={cn(
        "z-50 overflow-hidden rounded-[10px] border border-(--ijl-border) bg-white shadow-md",
        "w-(--radix-select-trigger-width)",
        "max-h-[min(320px,var(--radix-select-content-available-height))]",
  className
      )}
      {...props}
    >
      <SelectPrimitive.ScrollUpButton className="flex items-center justify-center py-1">
        <ChevronUp className="h-4 w-4" />
      </SelectPrimitive.ScrollUpButton>

      <SelectPrimitive.Viewport className="p-0">
        {children}
      </SelectPrimitive.Viewport>

      <SelectPrimitive.ScrollDownButton className="flex items-center justify-center py-1">
        <ChevronDown className="h-4 w-4" />
      </SelectPrimitive.ScrollDownButton>
    </SelectPrimitive.Content>
  </SelectPrimitive.Portal>
));
SelectContent.displayName = SelectPrimitive.Content.displayName;

export const SelectItem = React.forwardRef<
  React.ElementRef<typeof SelectPrimitive.Item>,
  React.ComponentPropsWithoutRef<typeof SelectPrimitive.Item>
>(({ className, children, ...props }, ref) => (
  <SelectPrimitive.Item
    ref={ref}
    className={cn(
        "relative flex w-full cursor-pointer select-none items-center px-4 py-3",
        "font-proxima text-[16px] leading-5.5 text-foreground",
        "focus:bg-(--ijl-highlight) focus:text-white focus:outline-none",
        "data-disabled:pointer-events-none data-disabled:opacity-50",
        className
    )}
    {...props}
  >
    <SelectPrimitive.ItemText>{children}</SelectPrimitive.ItemText>
  </SelectPrimitive.Item>
));
SelectItem.displayName = SelectPrimitive.Item.displayName;
