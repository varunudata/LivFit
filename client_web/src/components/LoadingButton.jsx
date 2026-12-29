"use client";

import Link from "next/link";
import { usePathname } from "next/navigation";
import { useEffect, useRef, useState } from "react";

const SPINNER_SIZES = {
  xs: "h-3.5 w-3.5",
  sm: "h-4 w-4",
  md: "h-5 w-5",
};

/**
 * Crisp inline SVG circular spinner using currentColor.
 */
export function Spinner({ size = "sm", className = "" }) {
  const sizeClass = SPINNER_SIZES[size] || SPINNER_SIZES.sm;
  return (
    <svg
      className={`animate-spin shrink-0 ${sizeClass} ${className}`}
      viewBox="0 0 24 24"
      fill="none"
      aria-hidden="true"
    >
      <circle
        className="opacity-25"
        cx="12"
        cy="12"
        r="10"
        stroke="currentColor"
        strokeWidth="3.5"
      />
      <path
        className="opacity-90"
        fill="currentColor"
        d="M4 12a8 8 0 018-8v3.5a4.5 4.5 0 00-4.5 4.5H4z"
      />
    </svg>
  );
}

/**
 * Button with controlled `loading` prop AND automatic Promise detection on `onClick`.
 */
export function LoadingButton({
  loading = false,
  loadingText,
  spinnerSize = "sm",
  onClick,
  disabled = false,
  type = "button",
  className = "",
  children,
  ...rest
}) {
  const [internalLoading, setInternalLoading] = useState(false);
  const isMountedRef = useRef(true);

  useEffect(() => {
    isMountedRef.current = true;
    return () => {
      isMountedRef.current = false;
    };
  }, []);

  const isLoading = Boolean(loading || internalLoading);
  const isDisabled = Boolean(disabled || isLoading);

  function handleClick(event) {
    if (isDisabled) return;
    if (typeof onClick !== "function") return;
    const result = onClick(event);
    if (result && typeof result.then === "function") {
      setInternalLoading(true);
      Promise.resolve(result).finally(() => {
        if (isMountedRef.current) {
          setInternalLoading(false);
        }
      });
    }
  }

  return (
    <button
      type={type}
      disabled={isDisabled}
      aria-busy={isLoading}
      onClick={onClick ? handleClick : undefined}
      className={`inline-flex items-center justify-center gap-2 ${
        isLoading ? "disabled:cursor-wait disabled:opacity-80" : "disabled:cursor-not-allowed disabled:opacity-55"
      } ${className}`}
      {...rest}
    >
      {isLoading ? (
        <>
          <Spinner size={spinnerSize} />
          <span>{loadingText || children}</span>
        </>
      ) : (
        children
      )}
    </button>
  );
}

/**
 * Next.js Link that displays a subtle inline spinner while navigating to another route.
 */
export function LoadingLink({
  href,
  onClick,
  className = "",
  spinnerSize = "xs",
  showSpinnerOnRight = false,
  children,
  ...rest
}) {
  const pathname = usePathname();
  const [navigatingPath, setNavigatingPath] = useState(null);
  const timerRef = useRef(null);

  const isNavigating = navigatingPath !== null && navigatingPath === pathname;

  useEffect(() => {
    return () => {
      if (timerRef.current) {
        window.clearTimeout(timerRef.current);
      }
    };
  }, []);

  function handleClick(event) {
    if (typeof onClick === "function") {
      onClick(event);
    }
    if (
      event.defaultPrevented ||
      event.metaKey ||
      event.ctrlKey ||
      event.shiftKey ||
      event.altKey ||
      event.button !== 0
    ) {
      return;
    }

    const hrefStr = typeof href === "string" ? href : href?.pathname || "";
    const targetPath = hrefStr.split("?")[0].split("#")[0];
    if (!targetPath || targetPath === pathname) {
      return;
    }

    setNavigatingPath(pathname);
    if (timerRef.current) {
      window.clearTimeout(timerRef.current);
    }
    timerRef.current = window.setTimeout(() => {
      setNavigatingPath(null);
    }, 1500);
  }

  return (
    <Link
      href={href}
      onClick={handleClick}
      aria-busy={isNavigating || undefined}
      className={`inline-flex items-center gap-1.5 ${className}`}
      {...rest}
    >
      {!showSpinnerOnRight && isNavigating ? (
        <Spinner size={spinnerSize} />
      ) : null}
      {children}
      {showSpinnerOnRight && isNavigating ? (
        <Spinner size={spinnerSize} />
      ) : null}
    </Link>
  );
}
