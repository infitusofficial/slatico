/**
 * Shared component logic for the generated icons, which contain only their artwork. Defining each
 * component here, once, keeps the type check and the published bundle from growing with every icon.
 */
import { defineComponent, h, useId, type PropType, type VNode } from "vue";
import type { SlaticoStyle } from "@slatico/core";
import type { SlaticoVueIconComponent, SlaticoVueStyleIconComponent } from "./types.js";

/** `h` with a single signature: resolving its overloads for every path is too costly. */
export const node = h as unknown as (
  tag: string,
  props: Record<string, string>,
  children?: VNode[]
) => VNode;

const styleProps = {
  size: { type: [Number, String] as PropType<number | string>, default: 24 },
  color: { type: String, default: "currentColor" },
  secondaryColor: { type: String as PropType<string | undefined>, default: undefined },
  secondaryOpacity: { type: [Number, String] as PropType<number | string | undefined>, default: undefined },
  title: { type: String as PropType<string | undefined>, default: undefined }
};

export function createSlaticoIcon(
  iconName: string,
  componentName: string,
  renderVariant: (variant: SlaticoStyle, uid: string) => VNode[]
): SlaticoVueIconComponent {
  return defineComponent({
    name: componentName,
    props: {
      variant: { type: String as PropType<SlaticoStyle>, default: "regular" },
      ...styleProps
    },
    setup(props, { attrs }) {
      const rawId = useId();
      const uid = String(rawId ?? "v0").replace(/[^a-zA-Z0-9_-]/g, "");

      return () => {
        const variant = props.variant ?? "regular";
        const isColorVariant = variant === "color";
        const styleObj: Record<string, string | number> = {};
        if (isColorVariant) {
          if (props.color && props.color !== "currentColor" && props.color.trim() !== "") {
            styleObj["--slatico-primary-color"] = props.color;
          }
          if (
            props.secondaryColor !== undefined &&
            props.secondaryColor !== "currentColor" &&
            props.secondaryColor.trim() !== ""
          ) {
            styleObj["--slatico-secondary-color"] = props.secondaryColor;
          }
        } else {
          if (props.color) {
            styleObj.color = props.color;
          }
          if (props.secondaryColor !== undefined) {
            styleObj["--slatico-secondary-color"] = props.secondaryColor;
          }
          if (props.secondaryOpacity !== undefined) {
            styleObj["--slatico-secondary-opacity"] = props.secondaryOpacity;
          }
        }

        const children: VNode[] = [];
        if (props.title) {
          children.push(h("title", null, props.title));
        }
        children.push(...renderVariant(variant, uid));

        return h(
          "svg",
          {
            xmlns: "http://www.w3.org/2000/svg",
            viewBox: "0 0 24 24",
            width: props.size ?? 24,
            height: props.size ?? 24,
            fill: "none",
            style: styleObj,
            role: props.title ? "img" : undefined,
            "aria-label": props.title || undefined,
            "aria-hidden": props.title ? undefined : "true",
            "data-slatico-icon": iconName,
            "data-slatico-variant": variant,
            ...attrs
          },
          children
        );
      };
    }
  });
}

export function createSlaticoStyleIcon(
  base: SlaticoVueIconComponent,
  componentName: string,
  variant: SlaticoStyle
): SlaticoVueStyleIconComponent {
  return defineComponent({
    name: componentName,
    props: styleProps,
    setup(props, { attrs }) {
      return () => h(base, { ...attrs, ...props, variant });
    }
  });
}
