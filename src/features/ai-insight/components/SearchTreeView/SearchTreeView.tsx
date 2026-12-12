import { Maximize2, ZoomIn, ZoomOut } from 'lucide-react';
import * as m from 'motion/react-m';
import { type KeyboardEvent, type PointerEvent, useEffect, useRef, useState } from 'react';
import { useTranslation } from 'react-i18next';

import type { SearchTreeNode } from '@/domain/ai';
import { cn } from '@/shared/lib/cn';
import { DURATION, EASE_OUT_EXPO } from '@/shared/lib/motion';
import { IconButton } from '@/shared/ui/IconButton/IconButton';

import { type LaidOutNode, layoutTree, NODE_RADIUS } from '../../lib/layout';
import { describeOutcome, type Outcome } from '../../lib/outcome';
import { initiallyCollapsed, isExpandable } from '../../lib/treeOps';
import {
  centerOn,
  fitTransform,
  isOnScreen,
  type Transform,
  ZOOM_STEP,
  zoomAt,
} from '../../lib/viewport';
import { NodeDetails } from '../NodeDetails/NodeDetails';
import { nodeLabel, shortText } from '../NodeDetails/nodeText';

/** Size used until the container has been measured (and in environments without layout). */
const DEFAULT_SIZE = { width: 640, height: 420 };
/** Nodes this far outside the viewport are still drawn, so panning never shows gaps. */
const CULL_MARGIN = 80;
/** Pointer movement (px) before a press becomes a drag instead of a click. */
const DRAG_THRESHOLD = 4;
const WHEEL_ZOOM_SENSITIVITY = 0.0015;

const OUTCOME_STROKE: Record<Outcome, string> = {
  win: 'stroke-success',
  draw: 'stroke-border-strong',
  loss: 'stroke-danger',
  pruned: 'stroke-border',
};

function linkPath(source: { x: number; y: number }, target: { x: number; y: number }) {
  const midY = (source.y + target.y) / 2;
  return `M${String(source.x)},${String(source.y)} C${String(source.x)},${String(midY)} ${String(target.x)},${String(midY)} ${String(target.x)},${String(target.y)}`;
}

export interface SearchTreeViewProps {
  root: SearchTreeNode;
  /** Nodes whose deeper levels are being loaded. */
  loading?: ReadonlySet<string>;
  /** Called to load the children of a node cut off by the depth limit. */
  onExpand: (node: SearchTreeNode) => void;
  className?: string;
}

/**
 * The search tree as an SVG ARIA tree. Arrow keys move between visible nodes, Right/Left open and
 * close them, Enter toggles; drag pans and the wheel or buttons zoom. Only nodes near the viewport
 * are drawn, plus the focused one, so large trees stay fast.
 */
export function SearchTreeView({
  root,
  loading = new Set(),
  onExpand,
  className,
}: SearchTreeViewProps) {
  const { t } = useTranslation();
  const containerRef = useRef<HTMLDivElement>(null);
  const svgRef = useRef<SVGSVGElement>(null);
  const nodeRefs = useRef(new Map<string, SVGGElement>());
  const drag = useRef<{ x: number; y: number; moved: boolean } | null>(null);

  const [size, setSize] = useState(DEFAULT_SIZE);
  const [collapsed, setCollapsed] = useState<ReadonlySet<string>>(() => initiallyCollapsed(root));
  const [focusedId, setFocusedId] = useState(root.id);
  const [hoveredId, setHoveredId] = useState<string | null>(null);
  const [treeFocused, setTreeFocused] = useState(false);

  const layout = layoutTree(root, collapsed);
  // Null until the user pans or zooms: until then the tree is kept fitted to the view.
  const [manualTransform, setTransform] = useState<Transform | null>(null);
  const transform = manualTransform ?? fitTransform(layout.bounds, size.width, size.height);

  const byId = new Map(layout.nodes.map((node) => [node.data.id, node]));
  const focused = byId.get(focusedId) ?? layout.nodes[0];

  // Track the container's size.
  useEffect(() => {
    const element = containerRef.current;
    if (!element) return;
    const observer = new ResizeObserver(([entry]) => {
      if (!entry) return;
      const { width, height } = entry.contentRect;
      if (width <= 0 || height <= 0) return;
      setSize({ width, height });
    });
    observer.observe(element);
    return () => {
      observer.disconnect();
    };
  }, []);

  // Wheel zoom needs a non-passive listener to stop the page from scrolling.
  useEffect(() => {
    const svg = svgRef.current;
    if (!svg) return;
    function onWheel(event: WheelEvent) {
      event.preventDefault();
      const rect = svg?.getBoundingClientRect();
      const factor = Math.exp(-event.deltaY * WHEEL_ZOOM_SENSITIVITY);
      setTransform(
        zoomAt(
          transform,
          factor,
          event.clientX - (rect?.left ?? 0),
          event.clientY - (rect?.top ?? 0),
        ),
      );
    }
    svg.addEventListener('wheel', onWheel, { passive: false });
    return () => {
      svg.removeEventListener('wheel', onWheel);
    };
  }, [transform]);

  function toggle(node: LaidOutNode) {
    if (node.data.truncated) {
      onExpand(node.data);
      return;
    }
    if (node.data.children.length === 0) return;
    setCollapsed((ids) => {
      const next = new Set(ids);
      if (next.has(node.data.id)) next.delete(node.data.id);
      else next.add(node.data.id);
      return next;
    });
  }

  /** Moves focus to a node and pans to it if it is off screen. */
  function focusNode(node: LaidOutNode) {
    setFocusedId(node.data.id);
    if (!isOnScreen(node, transform, size.width, size.height, -NODE_RADIUS)) {
      setTransform(centerOn(node, transform, size.width, size.height));
    }
  }

  // Keep DOM focus on the focused node after it is (re)rendered.
  const shouldFocus = useRef(false);
  useEffect(() => {
    if (!shouldFocus.current) return;
    shouldFocus.current = false;
    nodeRefs.current.get(focusedId)?.focus();
  });

  function onKeyDown(event: KeyboardEvent<SVGSVGElement>) {
    if (!focused) return;
    const index = layout.nodes.indexOf(focused);
    const expandable = isExpandable(focused.data);
    let target: LaidOutNode | undefined;

    switch (event.key) {
      case 'ArrowDown':
        target = layout.nodes[index + 1];
        break;
      case 'ArrowUp':
        target = layout.nodes[index - 1];
        break;
      case 'Home':
        target = layout.nodes[0];
        break;
      case 'End':
        target = layout.nodes.at(-1);
        break;
      case 'ArrowRight':
        if (focused.expanded) target = layout.nodes[index + 1];
        else if (expandable) toggle(focused);
        break;
      case 'ArrowLeft':
        if (focused.expanded) toggle(focused);
        else if (focused.parentId !== null) target = byId.get(focused.parentId);
        break;
      case 'Enter':
      case ' ':
        toggle(focused);
        break;
      default:
        return;
    }
    event.preventDefault();
    if (target) {
      shouldFocus.current = true;
      focusNode(target);
    }
  }

  function onPointerDown(event: PointerEvent<SVGSVGElement>) {
    drag.current = { x: event.clientX, y: event.clientY, moved: false };
  }

  function onPointerMove(event: PointerEvent<SVGSVGElement>) {
    const start = drag.current;
    if (!start) return;
    const dx = event.clientX - start.x;
    const dy = event.clientY - start.y;
    if (!start.moved && Math.hypot(dx, dy) < DRAG_THRESHOLD) return;
    if (!start.moved) svgRef.current?.setPointerCapture(event.pointerId);
    drag.current = { x: event.clientX, y: event.clientY, moved: true };
    setTransform({ ...transform, x: transform.x + dx, y: transform.y + dy });
  }

  function onPointerUp() {
    // Keep `moved` until the click that follows a drag has been ignored.
    if (drag.current && !drag.current.moved) drag.current = null;
  }

  function onNodeClick(node: LaidOutNode) {
    if (drag.current?.moved) {
      drag.current = null;
      return;
    }
    drag.current = null;
    setFocusedId(node.data.id);
    toggle(node);
  }

  const centre = { x: size.width / 2, y: size.height / 2 };
  const visible = (point: { x: number; y: number }) =>
    isOnScreen(point, transform, size.width, size.height, CULL_MARGIN);
  const shownNodes = layout.nodes.filter((node) => node === focused || visible(node));
  const shownLinks = layout.links.filter((link) => visible(link.source) || visible(link.target));

  // Details follow the pointer, or the focused node while the tree has keyboard focus.
  const details =
    (hoveredId === null ? undefined : byId.get(hoveredId)) ?? (treeFocused ? focused : undefined);

  return (
    <div className={cn('relative flex flex-col gap-2', className)}>
      <div className="flex items-center justify-end gap-1">
        <IconButton
          size="sm"
          label={t('insight.zoomIn')}
          icon={<ZoomIn />}
          onClick={() => {
            setTransform(zoomAt(transform, ZOOM_STEP, centre.x, centre.y));
          }}
        />
        <IconButton
          size="sm"
          label={t('insight.zoomOut')}
          icon={<ZoomOut />}
          onClick={() => {
            setTransform(zoomAt(transform, 1 / ZOOM_STEP, centre.x, centre.y));
          }}
        />
        <IconButton
          size="sm"
          label={t('insight.fit')}
          icon={<Maximize2 />}
          onClick={() => {
            setTransform(null);
          }}
        />
      </div>
      <div
        ref={containerRef}
        className="relative h-[26rem] overflow-hidden rounded-xl border border-border bg-surface-muted/40"
      >
        <svg
          ref={svgRef}
          role="tree"
          aria-label={t('insight.tree')}
          tabIndex={-1}
          width="100%"
          height="100%"
          className="cursor-grab touch-none select-none active:cursor-grabbing"
          onKeyDown={onKeyDown}
          onFocus={() => {
            setTreeFocused(true);
          }}
          onBlur={() => {
            setTreeFocused(false);
          }}
          onPointerDown={onPointerDown}
          onPointerMove={onPointerMove}
          onPointerUp={onPointerUp}
          onPointerLeave={onPointerUp}
        >
          <g
            role="none"
            transform={`translate(${String(transform.x)},${String(transform.y)}) scale(${String(transform.k)})`}
          >
            {shownLinks.map((link) => (
              <path
                key={link.id}
                d={linkPath(link.source, link.target)}
                fill="none"
                aria-hidden="true"
                className={cn(
                  'stroke-border-strong',
                  link.principal && 'stroke-accent',
                  link.pruned && 'opacity-50',
                )}
                strokeWidth={link.principal ? 2.5 : 1.25}
                strokeDasharray={link.pruned ? '4 4' : undefined}
              />
            ))}
            {shownNodes.map((node) => {
              const { outcome } = describeOutcome(node.data);
              const isFocused = node === focused;
              const busy = loading.has(node.data.id);
              return (
                <m.g
                  key={node.data.id}
                  ref={(element: SVGGElement | null) => {
                    if (element) nodeRefs.current.set(node.data.id, element);
                    else nodeRefs.current.delete(node.data.id);
                  }}
                  role="treeitem"
                  aria-label={nodeLabel(t, node.data)}
                  aria-level={node.level}
                  aria-posinset={node.posInSet}
                  aria-setsize={node.setSize}
                  aria-expanded={isExpandable(node.data) ? node.expanded : undefined}
                  aria-selected={isFocused}
                  aria-busy={busy || undefined}
                  data-principal={node.data.principal || undefined}
                  data-kind={node.data.kind}
                  tabIndex={isFocused ? 0 : -1}
                  initial={{ opacity: 0, x: node.x, y: node.y }}
                  animate={{ opacity: 1, x: node.x, y: node.y }}
                  transition={{ duration: DURATION.base, ease: EASE_OUT_EXPO }}
                  className="cursor-pointer outline-none [&:focus-visible>circle:first-child]:stroke-ring"
                  onFocus={() => {
                    setFocusedId(node.data.id);
                  }}
                  onClick={() => {
                    onNodeClick(node);
                  }}
                  onPointerEnter={() => {
                    setHoveredId(node.data.id);
                  }}
                  onPointerLeave={() => {
                    setHoveredId(null);
                  }}
                >
                  {/* Focus ring, drawn only when focused by keyboard (see the class above). */}
                  <circle
                    r={NODE_RADIUS + 5}
                    fill="none"
                    strokeWidth={2}
                    className="stroke-transparent"
                  />
                  <circle
                    r={NODE_RADIUS}
                    className={cn('fill-surface', OUTCOME_STROKE[outcome])}
                    strokeWidth={node.data.principal ? 3.5 : 2}
                    strokeDasharray={outcome === 'pruned' ? '3 3' : undefined}
                  />
                  {node.data.truncated && (
                    <circle
                      cy={NODE_RADIUS + 6}
                      r={2.5}
                      className="fill-muted"
                      aria-hidden="true"
                    />
                  )}
                </m.g>
              );
            })}
            {/*
              Shorthand labels (W3, D, …) in their own decorative layer: inside a treeitem they
              would have to match its accessible name, which says the same in full words.
            */}
            <g aria-hidden="true" className="pointer-events-none">
              {shownNodes.map((node) => (
                <m.text
                  key={node.data.id}
                  initial={{ opacity: 0, x: node.x, y: node.y }}
                  animate={{ opacity: 1, x: node.x, y: node.y }}
                  transition={{ duration: DURATION.base, ease: EASE_OUT_EXPO }}
                  textAnchor="middle"
                  dominantBaseline="central"
                  className={cn(
                    'fill-text font-mono text-[0.625rem] font-semibold',
                    node.data.kind === 'pruned' && 'fill-muted',
                    loading.has(node.data.id) && 'animate-pulse',
                  )}
                >
                  {shortText(t, node.data)}
                </m.text>
              ))}
            </g>
          </g>
        </svg>
        {details && (
          <NodeDetails
            node={details.data}
            x={details.x * transform.k + transform.x}
            y={details.y * transform.k + transform.y}
          />
        )}
      </div>
    </div>
  );
}
