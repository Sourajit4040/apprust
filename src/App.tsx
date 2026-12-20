import { useMemo, useRef, useState } from "react";
import { isTauri, invoke } from "@tauri-apps/api/core";
import { GLTFExporter } from "three/examples/jsm/exporters/GLTFExporter.js";
import type { Group, Object3D } from "three";
import {
  Box,
  Circle,
  Download,
  Layers3,
  Lightbulb,
  LoaderCircle,
  MousePointer2,
  Plus,
  RotateCcw,
  Send,
  Sparkles,
  Trash2,
  Triangle,
  WandSparkles,
} from "lucide-react";
import SceneViewport from "./SceneViewport";
import { draftSceneLocally } from "./generator";
import type { DraftObject, PrimitiveKind, SceneDraft, SceneObject, Vec3 } from "./types";

const initialObject: SceneObject = {
  id: crypto.randomUUID(),
  name: "Sphere",
  kind: "sphere",
  color: "#a894ff",
  position: [0, 0.15, 0],
  rotation: [0, 0, 0],
  scale: [1, 1, 1],
};

const shapeInfo: Record<PrimitiveKind, { label: string; icon: typeof Box }> = {
  box: { label: "Cube", icon: Box },
  sphere: { label: "Sphere", icon: Circle },
  cylinder: { label: "Cylinder", icon: Triangle },
  torus: { label: "Torus", icon: RotateCcw },
};

function nextId(): string {
  return crypto.randomUUID();
}

function downloadScene(group: Group, onError: (message: string) => void) {
  const exporter = new GLTFExporter();
  const exportGroup = group.clone(true);
  const overlays: Object3D[] = [];
  exportGroup.traverse((object) => {
    if (object.userData.excludeFromExport) overlays.push(object);
  });
  overlays.forEach((overlay) => overlay.removeFromParent());
  exporter.parse(
    exportGroup,
    (result) => {
      if (!(result instanceof ArrayBuffer)) {
        onError("The GLB exporter returned an unexpected result.");
        return;
      }
      const url = URL.createObjectURL(new Blob([result], { type: "model/gltf-binary" }));
      const anchor = document.createElement("a");
      anchor.href = url;
      anchor.download = "apprust-scene.glb";
      document.body.appendChild(anchor);
      anchor.click();
      anchor.remove();
      window.setTimeout(() => URL.revokeObjectURL(url), 1000);
    },
    (error) => {
      onError(error instanceof Error ? `Could not export the scene: ${error.message}` : String(error));
    },
    { binary: true },
  );
}

export default function App() {
  const [objects, setObjects] = useState<SceneObject[]>([initialObject]);
  const [selectedId, setSelectedId] = useState<string | null>(initialObject.id);
  const [prompt, setPrompt] = useState("");
  const [sceneTitle, setSceneTitle] = useState("Untitled scene");
  const [generating, setGenerating] = useState(false);
  const [generationError, setGenerationError] = useState("");
  const [cameraReset, setCameraReset] = useState(0);
  const [notice, setNotice] = useState("");
  const sceneGroup = useRef<Group>(null);

  const selected = useMemo(
    () => objects.find((object) => object.id === selectedId) ?? null,
    [objects, selectedId],
  );

  function addPrimitive(kind: PrimitiveKind) {
    const object: SceneObject = {
      id: nextId(),
      name: shapeInfo[kind].label,
      kind,
      color: kind === "sphere" ? "#a894ff" : "#789dff",
      position: [0, 0, 0],
      rotation: [0, 0, 0],
      scale: [1, 1, 1],
    };
    setObjects((current) => [...current, object]);
    setSelectedId(object.id);
    setNotice("");
  }

  function updateSelected(change: Partial<SceneObject>) {
    if (!selectedId) return;
    setObjects((current) =>
      current.map((object) => (object.id === selectedId ? { ...object, ...change } : object)),
    );
  }

  async function generateScene() {
    setGenerationError("");
    setNotice("");
    setGenerating(true);
    try {
      const draft: SceneDraft = isTauri()
        ? await invoke<SceneDraft>("draft_scene", { prompt })
        : draftSceneLocally(prompt);
      const created = draft.objects.map((object: DraftObject) => ({
        ...object,
        id: nextId(),
      }));
      setObjects((current) => [...current, ...created]);
      setSelectedId(created[0]?.id ?? null);
      setSceneTitle(draft.title || "Untitled scene");
      setPrompt("");
      setNotice(`Added ${created.length} objects to your scene`);
    } catch (error) {
      setGenerationError(error instanceof Error ? error.message : String(error));
    } finally {
      setGenerating(false);
    }
  }

  function removeSelected() {
    if (!selectedId) return;
    const remaining = objects.filter((object) => object.id !== selectedId);
    setObjects(remaining);
    setSelectedId(remaining[remaining.length - 1]?.id ?? null);
  }

  function updateVector(property: "position" | "rotation" | "scale", axis: number, value: number) {
      if (!selected) return;
      const vector: Vec3 = [...selected[property]];
      vector[axis] = property === "rotation" ? (value * Math.PI) / 180 : value;
      if (property === "position") updateSelected({ position: vector });
      if (property === "rotation") updateSelected({ rotation: vector });
      if (property === "scale") updateSelected({ scale: vector });
  }

  return (
    <main className="app">
      <header className="topbar">
        <div className="brand">
          <div className="brand-mark"><span /></div>
          <div className="brand-copy">
            <strong>apprust</strong>
            <span>STUDIO <i /> EARLY ACCESS</span>
          </div>
        </div>
        <div className="document-title"><span>{sceneTitle}</span></div>
        <div className="top-actions">
          <span className="saved-state"><i /> Local session only</span>
          <button
            className="export-button"
            onClick={() => {
              setNotice("");
              if (sceneGroup.current) downloadScene(sceneGroup.current, setNotice);
            }}
            disabled={objects.length === 0}
          >
            <Download size={15} /> Export GLB
          </button>
        </div>
      </header>

      <div className="workspace">
        <aside className="left-panel">
          <div className="panel-title">
            <div><Layers3 size={15} /><span>Scene</span></div>
            <button aria-label="Add cube" title="Add cube" onClick={() => addPrimitive("box")}><Plus size={16} /></button>
          </div>
          <div className="scene-name">
            <span className="scene-dot" />
            <span>{sceneTitle}</span>
            <small>{objects.length}</small>
          </div>
          <div className="object-list">
            {objects.map((object) => {
              const ShapeIcon = shapeInfo[object.kind].icon;
              return (
                <button
                  className={`object-row ${object.id === selectedId ? "selected" : ""}`}
                  key={object.id}
                  onClick={() => setSelectedId(object.id)}
                >
                  <ShapeIcon size={14} style={{ color: object.color }} />
                  <span>{object.name}</span>
                  {object.id === selectedId && <span className="selection-dot" />}
                </button>
              );
            })}
            {objects.length === 0 && <p className="empty-list">Your scene is empty.</p>}
          </div>
          <div className="left-bottom">
            <div className="project-card">
              <div className="project-card-icon"><WandSparkles size={16} /></div>
              <div><strong>Made for making</strong><span>Block out ideas in 3D.</span></div>
            </div>
            <div className="version-label">APPRUST 0.1.0 <span>LOCAL SESSION</span></div>
          </div>
        </aside>

        <section className="viewport-area" aria-label="3D scene viewport">
          <div className="viewport-top">
            <div className="mode-tabs"><span className="active"><MousePointer2 size={14} /> Object</span><span>Solid</span></div>
            <div className="viewport-tools">
              {(Object.keys(shapeInfo) as PrimitiveKind[]).map((kind) => {
                const ShapeIcon = shapeInfo[kind].icon;
                return (
                  <button
                    key={kind}
                    title={`Add ${shapeInfo[kind].label}`}
                    aria-label={`Add ${shapeInfo[kind].label}`}
                    onClick={() => addPrimitive(kind)}
                  ><ShapeIcon size={15} /></button>
                );
              })}
              <span className="tool-divider" />
              <button
                title="Reset view"
                aria-label="Reset view"
                onClick={() => setCameraReset((value) => value + 1)}
              ><RotateCcw size={15} /></button>
            </div>
            <div className="view-cube"><span>TOP</span><b>FRONT</b></div>
          </div>

          <div className="canvas-wrap">
            <div className="canvas-glow" />
            <div className="viewport-canvas">
              <SceneViewport
                objects={objects}
                selectedId={selectedId}
                onSelect={setSelectedId}
                cameraReset={cameraReset}
                sceneGroup={sceneGroup}
              />
            </div>
            <div className="viewport-footer">
              <span><i /> Perspective</span><span>Orbit <kbd>drag</kbd></span><span>Zoom <kbd>scroll</kbd></span>
            </div>
          </div>

          <form
            className="prompt-dock"
            onSubmit={(event) => {
              event.preventDefault();
              void generateScene();
            }}
          >
            <div className="prompt-icon"><Sparkles size={17} /></div>
            <input
              aria-label="Describe a 3D object"
              placeholder="Describe an object to draft in 3D..."
              value={prompt}
              onChange={(event) => setPrompt(event.target.value)}
              disabled={generating}
            />
            <div className="prompt-hint"><Lightbulb size={13} /> Try “a friendly robot”</div>
            <button type="submit" className="generate-button" disabled={generating || !prompt.trim()}>
              {generating ? <LoaderCircle className="spin" size={16} /> : <Send size={15} />}
              <span>{generating ? "Drafting" : "Draft"}</span>
            </button>
          </form>
          <div className="prototype-note">
            <Sparkles size={11} /> Local prototype · prompt recipes, no AI model connected
          </div>
          {(generationError || notice) && (
            <div className={`toast ${generationError ? "toast-error" : ""}`} role="status">
              {generationError || notice}
            </div>
          )}
        </section>

        <aside className="right-panel">
          <div className="properties-header">
            <div><span>PROPERTIES</span><strong>{selected ? "Object" : "Scene"}</strong></div>
            {selected && <button aria-label="Delete selected object" title="Delete selected object" onClick={removeSelected}><Trash2 size={15} /></button>}
          </div>
          {selected ? (
            <div className="properties-content">
              <div className="object-heading">
                <span className="object-color" style={{ backgroundColor: selected.color }} />
                <div><strong>{selected.name}</strong><small>{shapeInfo[selected.kind].label} primitive</small></div>
              </div>
              <label className="field-label">Name
                <input
                  className="text-field"
                  value={selected.name}
                  onChange={(event) => updateSelected({ name: event.target.value })}
                />
              </label>
              <div className="section-rule"><span>Transform</span><i /></div>
              {([
                ["Position", "position"],
                ["Rotation °", "rotation"],
                ["Scale", "scale"],
              ] as const).map(([label, property]) => (
                <div className="transform-row" key={property}>
                  <span>{label}</span>
                  <div className="axis-fields">
                    {(["X", "Y", "Z"] as const).map((axis, index) => (
                      <label key={axis} className="axis-field">
                        <span className={`axis-tag axis-${axis.toLowerCase()}`}>{axis}</span>
                        <input
                          type="number"
                          step="0.1"
                          min={property === "scale" ? "0.05" : undefined}
                          value={property === "rotation"
                            ? (selected.rotation[index] * 180 / Math.PI).toFixed(0)
                            : selected[property][index]}
                          onChange={(event) => updateVector(property, index, Number(event.target.value))}
                        />
                      </label>
                    ))}
                  </div>
                </div>
              ))}
              <div className="section-rule"><span>Material</span><i /></div>
              <label className="color-field">
                <span>Base color</span>
                <span className="color-picker">
                  <input
                    type="color"
                    value={selected.color}
                    aria-label="Base color"
                    onChange={(event) => updateSelected({ color: event.target.value })}
                  />
                  <code>{selected.color.toUpperCase()}</code>
                </span>
              </label>
              <div className="material-preview">
                <div className="preview-swatch" style={{ background: `radial-gradient(circle at 35% 30%, #ffffffaa, ${selected.color} 47%, #141518 100%)` }} />
                <div><strong>Standard</strong><span>Rough · Non-metallic</span></div>
              </div>
            </div>
          ) : (
            <div className="scene-properties">
              <div className="empty-properties-icon"><Box size={20} /></div>
              <strong>Nothing selected</strong>
              <p>Select an object in the scene or add a new shape to get started.</p>
            </div>
          )}
          <div className="properties-bottom">
            <span>Object count</span><strong>{objects.length}</strong>
          </div>
        </aside>
      </div>
    </main>
  );
}
