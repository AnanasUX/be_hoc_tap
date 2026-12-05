export type ToolId =
  | "select"
  | "draw"
  | "fill"
  | "eraser"
  | "shape"
  | "text"
  | "sticker"
  | "eyedropper";

export type BrushKind = "pencil" | "brush" | "marker";
export type LineStyle = "solid" | "dashed" | "dotted" | "wavy";
export type ShapeKind = "line" | "circle" | "square" | "rect" | "triangle" | "star" | "arrow";
export type BgKind = "white" | "color" | "grid" | "lined" | "dots" | "scenic" | "image";

export interface LayerItem {
  id: string;
  name: string;
  visible: boolean;
  locked: boolean;
}

export interface CanvasObject {
  id: string;
  type: "shape" | "text" | "sticker";
  layerId: string;
  x: number;
  y: number;
  width: number;
  height: number;
  rotation: number;
  strokeColor: string;
  fillColor: string;
  strokeWidth: number;
  shapeKind?: ShapeKind;
  text?: string;
  font?: string;
  fontSize?: number;
  emoji?: string;
  effectShadow?: boolean;
  effectOutline?: boolean;
  effectGradient?: boolean;
}

export interface HistorySnapshot {
  layerDataUrls: Record<string, string>;
  layers: LayerItem[];
  objects: CanvasObject[];
  bgKind: BgKind;
  bgColor: string;
  templateId: string;
}
