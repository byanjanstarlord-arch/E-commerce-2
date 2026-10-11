"use client";
import dynamic from "next/dynamic";
import { Component, useState, useEffect, type ErrorInfo } from "react";
import { useMutation, useQueryClient } from "@tanstack/react-query";
import { Save, RotateCcw, ArrowUpRight, Check } from "lucide-react";
import { api } from "@/lib/api";
import { money } from "@/lib/format";
import { ProductImage } from "@/components/ui/product-image";
import { useAddToCart } from "@/hooks/use-commerce";
import { useUI } from "@/stores/ui";
import type { Cart, Configuration, Product } from "@/types/commerce";
const Scene = dynamic(() => import("./organizer-scene"), {
  ssr: false,
  loading: () => (
    <div className="empty-state">
      <p>Preparing your 3D concept…</p>
    </div>
  ),
});

class PreviewBoundary extends Component<
  { children: React.ReactNode; fallback: React.ReactNode },
  { failed: boolean }
> {
  state = { failed: false };
  static getDerivedStateFromError() {
    return { failed: true };
  }
  componentDidCatch(error: Error, info: ErrorInfo) {
    console.warn("3D preview unavailable", error.message, info.componentStack);
  }
  render() {
    return this.state.failed ? this.props.fallback : this.props.children;
  }
}

export function Studio({
  product,
  defaults,
  initial,
  initialVariant,
  lineId,
}: {
  product: Product;
  defaults: Configuration;
  initial: Configuration;
  initialVariant?: string;
  lineId?: string;
}) {
  const [config, setConfig] = useState<Configuration>({ ...defaults, ...initial });
  const [variantId, setVariantId] = useState(
    initialVariant && product.variants.some((v) => v.id === initialVariant)
      ? initialVariant
      : product.variants[0]?.id,
  );
  const [mode, setMode] = useState<"3d" | "photo">("photo");
  const [sceneKey, setSceneKey] = useState(0);
  const [price, setPrice] = useState<string | null>(null);
  const [validationError, setValidationError] = useState("");
  const [validating, setValidating] = useState(true);
  const add = useAddToCart();
  const notify = useUI((state) => state.notify);
  const open = useUI((state) => state.setOverlay);
  const queryClient = useQueryClient();
  const variant = product.variants.find((v) => v.id === variantId);
  useEffect(() => {
    if (window.matchMedia("(prefers-reduced-motion: reduce)").matches) return;
    const canvas = document.createElement("canvas");
    if (canvas.getContext("webgl2") || canvas.getContext("webgl")) {
      const timer = window.setTimeout(() => setMode("3d"), 0);
      return () => window.clearTimeout(timer);
    }
  }, []);
  useEffect(() => {
    let alive = true;
    const timer = window.setTimeout(async () => {
      try {
        const data = await api<{ unit_price: string }>("configurations/validate/", "POST", {
          variant_id: variantId,
          quantity: 1,
          configuration: config,
        });
        if (alive) {
          setPrice(data.unit_price);
          setValidationError("");
        }
      } catch (error) {
        if (alive) {
          setPrice(null);
          setValidationError(error instanceof Error ? error.message : "Configuration unavailable.");
        }
      } finally {
        if (alive) setValidating(false);
      }
    }, 150);
    return () => {
      alive = false;
      window.clearTimeout(timer);
    };
  }, [config, variantId]);
  function change(key: string, value: string) {
    setValidating(true);
    setConfig((previous) => ({
      ...previous,
      [key]: value,
      ...(key === "material" && value === "walnut" ? { finish: "matte" } : {}),
    }));
  }
  const save = useMutation({
    mutationFn: () =>
      api("configurations/", "POST", { variant_id: variantId, configuration: config }),
    onSuccess: () => {
      notify("Configuration saved. Find it in your account.");
      queryClient.invalidateQueries({ queryKey: ["configurations"] });
    },
    onError: (error) => notify(error.message),
  });
  const edit = useMutation({
    mutationFn: () =>
      api<Cart>(`cart/items/${lineId}/`, "PATCH", { variant_id: variantId, configuration: config }),
    onSuccess: (cart) => {
      queryClient.setQueryData(["cart"], cart);
      notify("Your configuration has been updated.");
      open("cart");
    },
    onError: (error) => notify(error.message),
  });
  const fallback = (
    <div className="preview-fallback">
      <ProductImage
        src={product.images[0]?.url ?? ""}
        alt="Original olive organizer concept photograph; this photograph does not change with your selections"
        sizes="(max-width: 767px) 100vw, 60vw"
      />
    </div>
  );
  const estimated =
    Number(product.price) +
    Number(variant?.price_delta ?? 0) +
    product.options.reduce(
      (sum, option) =>
        sum + Number(option.values.find((v) => v.key === config[option.key])?.price_delta ?? 0),
      0,
    );
  return (
    <div className="studio-grid">
      <div className="studio-preview">
        <div className="preview-kind">
          {mode === "3d"
            ? "Interactive 3D concept / drag to rotate"
            : "Original concept photograph / reference only"}
        </div>
        <div className="studio-canvas">
          {mode === "3d" ? (
            <PreviewBoundary fallback={fallback}>
              <Scene key={sceneKey} color={variant?.color ?? "#73785c"} configuration={config} />
            </PreviewBoundary>
          ) : (
            fallback
          )}
        </div>
        <div className="preview-toolbar">
          <button
            onClick={() => {
              setConfig(defaults);
              setVariantId(product.variants[0]?.id);
              setSceneKey((key) => key + 1);
              setValidating(true);
            }}
          >
            <RotateCcw size={14} />
            Reset design
          </button>
          <button onClick={() => setMode(mode === "3d" ? "photo" : "3d")}>
            {mode === "3d" ? "View concept photo" : "Try 3D preview"}
            <ArrowUpRight size={14} />
          </button>
        </div>
        <div className="studio-preview-purchase">
          <div>
            <span>{validating ? "Confirming your design…" : "Your object / demo price"}</span>
            <strong aria-live="polite">{money(price ?? estimated)}</strong>
          </div>
          <button
            className="button"
            disabled={validating || !price || add.isPending || edit.isPending}
            onClick={() =>
              lineId
                ? edit.mutate()
                : add.mutate({ variant_id: variantId, quantity: 1, configuration: config })
            }
          >
            {lineId ? "Update your bag" : "Add your design to bag"}
            <ArrowUpRight size={17} />
          </button>
        </div>
      </div>
      <div className="studio-controls">
        <h2>A place for your ideas.</h2>
        <p>The Modular Desk Organizer. Your palette, your materials, your arrangement.</p>
        <fieldset className="studio-control-group">
          <legend>Module color / {variant?.name}</legend>
          <div className="swatches">
            {product.variants
              .filter((v) => v.active)
              .map((v) => (
                <button
                  key={v.id}
                  aria-label={`Choose ${v.name}`}
                  aria-pressed={v.id === variantId}
                  className="swatch"
                  style={{ "--color": v.color } as React.CSSProperties}
                  disabled={!v.stock}
                  onClick={() => {
                    setVariantId(v.id);
                    setValidating(true);
                  }}
                />
              ))}
          </div>
          <p className="studio-disclaimer">
            {config.material === "walnut"
              ? "Wood modules retain the selected colorway as your trim preference."
              : "Color is represented in the interactive 3D concept."}
          </p>
        </fieldset>
        {product.options.map((option) => (
          <fieldset className="studio-control-group" key={option.key}>
            <legend>{option.label}</legend>
            <div className="option-buttons">
              {option.values.map((value) => (
                <button
                  key={value.key}
                  aria-pressed={config[option.key] === value.key}
                  disabled={
                    !value.available ||
                    (option.key === "finish" &&
                      value.key === "brushed" &&
                      config.material === "walnut")
                  }
                  onClick={() => change(option.key, value.key)}
                >
                  {value.label}
                  {config[option.key] === value.key && (
                    <Check size={11} style={{ float: "right" }} />
                  )}
                  <span>
                    {Number(value.price_delta) > 0 ? `+ ${money(value.price_delta)}` : "Included"}
                  </span>
                </button>
              ))}
            </div>
          </fieldset>
        ))}
        <div className="studio-purchase">
          <div className="studio-price">
            <span>
              {validating ? "Confirming with the studio…" : "Your object / demonstration price"}
            </span>
            <strong aria-live="polite">{money(price ?? estimated)}</strong>
          </div>
          {validationError && (
            <p role="alert" className="field-error">
              {validationError}
            </p>
          )}
          <button
            className="button full"
            disabled={validating || !price || add.isPending || edit.isPending}
            onClick={() =>
              lineId
                ? edit.mutate()
                : add.mutate({ variant_id: variantId, quantity: 1, configuration: config })
            }
          >
            {lineId ? "Update your bag" : "Add your design to bag"}
            <ArrowUpRight size={17} />
          </button>
          <button
            className="studio-save"
            disabled={validating || !price || save.isPending}
            onClick={() => save.mutate()}
          >
            <Save size={15} />
            {save.isPending ? "Saving…" : "Save this configuration"}
          </button>
        </div>
        <p className="studio-disclaimer">
          Original procedural 3D concept. Shapes, colors and materials are illustrative, not
          manufacturing specifications.
        </p>
      </div>
    </div>
  );
}
