import type { DraftObject, SceneDraft } from "./types";

function part(
  name: string,
  kind: DraftObject["kind"],
  color: string,
  position: DraftObject["position"],
  rotation: DraftObject["rotation"] = [0, 0, 0],
  scale: DraftObject["scale"] = [1, 1, 1],
): DraftObject {
  return { name, kind, color, position, rotation, scale };
}

export function draftSceneLocally(prompt: string): SceneDraft {
  const cleanPrompt = prompt.trim();
  if (!cleanPrompt) throw new Error("Describe an object or scene first.");
  const text = cleanPrompt.toLowerCase();
  let objects: DraftObject[];

  if (text.includes("robot") || text.includes("android")) {
    objects = [
      part("Torso", "box", "#93a5ff", [0, 0.45, 0], [0, 0, 0], [0.72, 0.82, 0.48]),
      part("Head", "sphere", "#f0b76b", [0, 1.3, 0], [0, 0, 0], [0.76, 0.68, 0.68]),
      part("Left arm", "box", "#7888e8", [-0.68, 0.48, 0], [0, 0, -0.15], [0.32, 0.78, 0.32]),
      part("Right arm", "box", "#7888e8", [0.68, 0.48, 0], [0, 0, 0.15], [0.32, 0.78, 0.32]),
      part("Left leg", "box", "#6775c9", [-0.25, -0.38, 0], [0, 0, 0], [0.3, 0.78, 0.32]),
      part("Right leg", "box", "#6775c9", [0.25, -0.38, 0], [0, 0, 0], [0.3, 0.78, 0.32]),
    ];
  } else if (text.includes("tree")) {
    objects = [
      part("Trunk", "cylinder", "#9d684c", [0, 0, 0], [0, 0, 0], [0.56, 1, 0.56]),
      part("Canopy", "sphere", "#70b77d", [0, 1.2, 0], [0, 0, 0], [1.05, 0.92, 0.9]),
      part("Left canopy", "sphere", "#8dcc83", [-0.46, 0.95, 0], [0, 0, 0], [0.72, 0.68, 0.7]),
      part("Right canopy", "sphere", "#8dcc83", [0.46, 0.95, 0], [0, 0, 0], [0.72, 0.68, 0.7]),
    ];
  } else if (text.includes("chair")) {
    objects = [
      part("Seat", "box", "#d99b69", [0, 0, 0], [0, 0, 0], [1.05, 0.2, 0.92]),
      part("Back", "box", "#d99b69", [0, 0.55, -0.38], [0.12, 0, 0], [1.05, 0.9, 0.18]),
      part("Front left leg", "cylinder", "#ad7650", [-0.34, -0.52, 0.32], [0, 0, 0], [0.2, 0.82, 0.2]),
      part("Front right leg", "cylinder", "#ad7650", [0.34, -0.52, 0.32], [0, 0, 0], [0.2, 0.82, 0.2]),
      part("Back left leg", "cylinder", "#ad7650", [-0.34, -0.52, -0.32], [0, 0, 0], [0.2, 0.82, 0.2]),
      part("Back right leg", "cylinder", "#ad7650", [0.34, -0.52, -0.32], [0, 0, 0], [0.2, 0.82, 0.2]),
    ];
  } else if (text.includes("car")) {
    objects = [
      part("Body", "box", "#e98772", [0, 0, 0], [0, 0, 0], [1.55, 0.42, 0.76]),
      part("Cabin", "box", "#e9ae83", [0, 0.42, -0.05], [0, 0, 0], [0.9, 0.48, 0.68]),
      part("Front left wheel", "torus", "#333941", [-0.62, -0.28, 0.4], [0, Math.PI / 2, 0], [0.65, 0.65, 0.55]),
      part("Front right wheel", "torus", "#333941", [0.62, -0.28, 0.4], [0, Math.PI / 2, 0], [0.65, 0.65, 0.55]),
      part("Rear left wheel", "torus", "#333941", [-0.62, -0.28, -0.4], [0, Math.PI / 2, 0], [0.65, 0.65, 0.55]),
      part("Rear right wheel", "torus", "#333941", [0.62, -0.28, -0.4], [0, Math.PI / 2, 0], [0.65, 0.65, 0.55]),
    ];
  } else {
    objects = [part("Concept form", "sphere", "#9b8cff", [0, 0.15, 0])];
  }

  const title = cleanPrompt.split(/\r?\n/, 1)[0].slice(0, 48);
  return {
    title: title.charAt(0).toUpperCase() + title.slice(1),
    objects,
  };
}
