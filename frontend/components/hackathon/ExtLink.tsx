"use client"

import { useRef, type ReactNode } from "react"
import { ArrowUpRightIcon, type ArrowUpRightIconHandle } from "@/components/icons/arrow-up-right"

/**
 * An external link that ends in the animated arrow (Lucide Animated). The arrow plays when the
 * whole link is hovered or focused, not only when the pointer is over the arrow itself.
 */
export function ExtLink({
  href,
  children,
  size = 16,
  arrowClassName,
  ...rest
}: {
  href: string
  children: ReactNode
  size?: number
  arrowClassName?: string
  "aria-label"?: string
}) {
  const arrow = useRef<ArrowUpRightIconHandle>(null)
  const play = () => arrow.current?.startAnimation()
  const rest_ = () => arrow.current?.stopAnimation()
  return (
    <a
      href={href}
      target="_blank"
      rel="noreferrer noopener"
      className="hk-ext"
      onMouseEnter={play}
      onMouseLeave={rest_}
      onFocus={play}
      onBlur={rest_}
      {...rest}
    >
      {children}
      <ArrowUpRightIcon ref={arrow} size={size} className={arrowClassName} aria-hidden />
    </a>
  )
}
