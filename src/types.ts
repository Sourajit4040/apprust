export type PrimitiveKind = "box" | "sphere" | "cylinder" | "torus";
export type Vec3 = [number, number, number];

export type DraftObject = {
  name: string;
  kind: PrimitiveKind;
  color: string;
  position: Vec3;
  rotation: Vec3;
  scale: Vec3;
};

export type SceneObject = DraftObject & { id: string };
export type SceneDraft = { title: string; objects: DraftObject[] };
