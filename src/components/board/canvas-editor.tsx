"use client";

import { forwardRef } from "react";
import { Rnd } from "react-rnd";
import type { CanvasAsset } from "@/lib/constants";
import { cn } from "@/lib/utils";

interface CanvasEditorProps {
  assets: CanvasAsset[];
  onChange: (assets: CanvasAsset[]) => void;
  selectedId: string | null;
  onSelect: (id: string | null) => void;
  exportMode?: boolean;
}

export const CanvasEditor = forwardRef<HTMLDivElement, CanvasEditorProps>(
  function CanvasEditor(
    { assets, onChange, selectedId, onSelect, exportMode = false },
    ref
  ) {
    const updateAsset = (id: string, updates: Partial<CanvasAsset>) => {
      onChange(assets.map((a) => (a.id === id ? { ...a, ...updates } : a)));
    };

    const sortedAssets = [...assets].sort((a, b) => a.zIndex - b.zIndex);

    return (
      <div
        ref={ref}
        data-canvas-export
        className={cn(
          "relative w-full h-full min-h-[600px] bg-[#f8f9fb] overflow-hidden",
          exportMode && "min-h-[800px] min-w-[1200px]"
        )}
        style={{
          backgroundImage: exportMode
            ? undefined
            : "radial-gradient(circle, #d1d5db 1px, transparent 1px)",
          backgroundSize: "24px 24px",
        }}
        onClick={(e) => {
          if (e.target === e.currentTarget) onSelect(null);
        }}
      >
        {sortedAssets.map((asset) =>
          exportMode ? (
            <div
              key={asset.id}
              className="absolute"
              style={{
                left: asset.x,
                top: asset.y,
                width: asset.width,
                height: asset.height,
                zIndex: asset.zIndex,
                transform: `rotate(${asset.rotation}deg)`,
              }}
            >
              <AssetRenderer
                asset={asset}
                isSelected={false}
                onContentChange={() => {}}
              />
            </div>
          ) : (
            <Rnd
              key={asset.id}
              size={{ width: asset.width, height: asset.height }}
              position={{ x: asset.x, y: asset.y }}
              onDragStop={(_e, d) => updateAsset(asset.id, { x: d.x, y: d.y })}
              onResizeStop={(_e, _dir, refEl, _delta, position) => {
                updateAsset(asset.id, {
                  width: parseInt(refEl.style.width),
                  height: parseInt(refEl.style.height),
                  x: position.x,
                  y: position.y,
                });
              }}
              bounds="parent"
              enableResizing={selectedId === asset.id}
              disableDragging={false}
              onClick={(e: React.MouseEvent) => {
                e.stopPropagation();
                onSelect(asset.id);
              }}
              className={cn(
                selectedId === asset.id &&
                  "ring-2 ring-violet-500 ring-offset-2 rounded-lg"
              )}
              style={{ zIndex: asset.zIndex }}
            >
              <AssetRenderer
                asset={asset}
                isSelected={selectedId === asset.id}
                onContentChange={(content) => updateAsset(asset.id, { content })}
              />
            </Rnd>
          )
        )}

        {assets.length === 0 && !exportMode && (
          <div className="absolute inset-0 flex items-center justify-center pointer-events-none">
            <div className="text-center text-muted-foreground">
              <p className="text-lg font-medium">Your canvas is empty</p>
              <p className="text-sm mt-1">
                Add images, text, notes, or use AI to generate content
              </p>
            </div>
          </div>
        )}
      </div>
    );
  }
);

function AssetRenderer({
  asset,
  isSelected,
  onContentChange,
}: {
  asset: CanvasAsset;
  isSelected: boolean;
  onContentChange: (content: string) => void;
}) {
  if (asset.type === "IMAGE") {
    return (
      <div className="w-full h-full rounded-lg overflow-hidden shadow-md">
        {/* eslint-disable-next-line @next/next/no-img-element */}
        <img
          src={asset.content}
          alt=""
          className="w-full h-full object-cover pointer-events-none"
          draggable={false}
          crossOrigin="anonymous"
        />
      </div>
    );
  }

  if (asset.type === "SHAPE") {
    return (
      <div
        className="w-full h-full rounded-lg shadow-sm"
        style={{ backgroundColor: asset.content }}
      />
    );
  }

  if (asset.type === "NOTE") {
    return (
      <div
        className="w-full h-full rounded-lg p-3 shadow-md border border-yellow-200/50"
        style={{
          backgroundColor: asset.style?.backgroundColor || "#fef9c3",
          color: asset.style?.color || "#713f12",
        }}
      >
        {isSelected ? (
          <textarea
            value={asset.content}
            onChange={(e) => onContentChange(e.target.value)}
            className="w-full h-full bg-transparent resize-none outline-none text-sm leading-relaxed"
            onClick={(e) => e.stopPropagation()}
          />
        ) : (
          <p className="text-sm leading-relaxed whitespace-pre-wrap">{asset.content}</p>
        )}
      </div>
    );
  }

  return (
    <div
      className="w-full h-full flex items-center"
      style={{
        fontSize: asset.style?.fontSize || 24,
        fontWeight: asset.style?.fontWeight || "600",
        color: asset.style?.color || "#1a1a2e",
        fontFamily: asset.style?.fontFamily || "inherit",
      }}
    >
      {isSelected ? (
        <input
          value={asset.content}
          onChange={(e) => onContentChange(e.target.value)}
          className="w-full bg-transparent outline-none border-b border-violet-300"
          onClick={(e) => e.stopPropagation()}
        />
      ) : (
        <span>{asset.content}</span>
      )}
    </div>
  );
}
