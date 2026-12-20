use serde::Serialize;

#[derive(Debug, Serialize)]
#[serde(rename_all = "camelCase")]
struct DraftObject {
    name: String,
    kind: &'static str,
    color: &'static str,
    position: [f32; 3],
    rotation: [f32; 3],
    scale: [f32; 3],
}

#[derive(Debug, Serialize)]
#[serde(rename_all = "camelCase")]
struct SceneDraft {
    title: String,
    objects: Vec<DraftObject>,
}

fn part(
    name: &'static str,
    kind: &'static str,
    color: &'static str,
    position: [f32; 3],
    rotation: [f32; 3],
    scale: [f32; 3],
) -> DraftObject {
    DraftObject {
        name: name.to_owned(),
        kind,
        color,
        position,
        rotation,
        scale,
    }
}

fn title_from_prompt(prompt: &str) -> String {
    let first_line = prompt.lines().next().unwrap_or_default().trim();
    let mut title: String = first_line.chars().take(48).collect();
    if let Some(first) = title.get_mut(0..1) {
        first.make_ascii_uppercase();
    }
    if title.is_empty() {
        "Untitled scene".to_owned()
    } else {
        title
    }
}

fn make_draft(prompt: &str) -> Result<SceneDraft, String> {
    let prompt = prompt.trim();
    if prompt.is_empty() {
        return Err("Describe an object or scene first.".to_owned());
    }

    let text = prompt.to_ascii_lowercase();
    let objects = if text.contains("robot") || text.contains("android") {
        vec![
            part("Torso", "box", "#93a5ff", [0.0, 0.45, 0.0], [0.0; 3], [0.72, 0.82, 0.48]),
            part("Head", "sphere", "#f0b76b", [0.0, 1.3, 0.0], [0.0; 3], [0.76, 0.68, 0.68]),
            part("Left arm", "box", "#7888e8", [-0.68, 0.48, 0.0], [0.0, 0.0, -0.15], [0.32, 0.78, 0.32]),
            part("Right arm", "box", "#7888e8", [0.68, 0.48, 0.0], [0.0, 0.0, 0.15], [0.32, 0.78, 0.32]),
            part("Left leg", "box", "#6775c9", [-0.25, -0.38, 0.0], [0.0; 3], [0.3, 0.78, 0.32]),
            part("Right leg", "box", "#6775c9", [0.25, -0.38, 0.0], [0.0; 3], [0.3, 0.78, 0.32]),
        ]
    } else if text.contains("tree") {
        vec![
            part("Trunk", "cylinder", "#9d684c", [0.0, 0.0, 0.0], [0.0; 3], [0.56, 1.0, 0.56]),
            part("Canopy", "sphere", "#70b77d", [0.0, 1.2, 0.0], [0.0; 3], [1.05, 0.92, 0.9]),
            part("Left canopy", "sphere", "#8dcc83", [-0.46, 0.95, 0.0], [0.0; 3], [0.72, 0.68, 0.7]),
            part("Right canopy", "sphere", "#8dcc83", [0.46, 0.95, 0.0], [0.0; 3], [0.72, 0.68, 0.7]),
        ]
    } else if text.contains("chair") {
        vec![
            part("Seat", "box", "#d99b69", [0.0, 0.0, 0.0], [0.0; 3], [1.05, 0.2, 0.92]),
            part("Back", "box", "#d99b69", [0.0, 0.55, -0.38], [0.12, 0.0, 0.0], [1.05, 0.9, 0.18]),
            part("Front left leg", "cylinder", "#ad7650", [-0.34, -0.52, 0.32], [0.0; 3], [0.2, 0.82, 0.2]),
            part("Front right leg", "cylinder", "#ad7650", [0.34, -0.52, 0.32], [0.0; 3], [0.2, 0.82, 0.2]),
            part("Back left leg", "cylinder", "#ad7650", [-0.34, -0.52, -0.32], [0.0; 3], [0.2, 0.82, 0.2]),
            part("Back right leg", "cylinder", "#ad7650", [0.34, -0.52, -0.32], [0.0; 3], [0.2, 0.82, 0.2]),
        ]
    } else if text.contains("car") {
        vec![
            part("Body", "box", "#e98772", [0.0, 0.0, 0.0], [0.0; 3], [1.55, 0.42, 0.76]),
            part("Cabin", "box", "#e9ae83", [0.0, 0.42, -0.05], [0.0; 3], [0.9, 0.48, 0.68]),
            part("Front left wheel", "torus", "#333941", [-0.62, -0.28, 0.4], [0.0, 1.5708, 0.0], [0.65, 0.65, 0.55]),
            part("Front right wheel", "torus", "#333941", [0.62, -0.28, 0.4], [0.0, 1.5708, 0.0], [0.65, 0.65, 0.55]),
            part("Rear left wheel", "torus", "#333941", [-0.62, -0.28, -0.4], [0.0, 1.5708, 0.0], [0.65, 0.65, 0.55]),
            part("Rear right wheel", "torus", "#333941", [0.62, -0.28, -0.4], [0.0, 1.5708, 0.0], [0.65, 0.65, 0.55]),
        ]
    } else {
        vec![part(
            "Concept form",
            "sphere",
            "#9b8cff",
            [0.0, 0.15, 0.0],
            [0.0; 3],
            [1.0; 3],
        )]
    };

    Ok(SceneDraft {
        title: title_from_prompt(prompt),
        objects,
    })
}

#[tauri::command]
fn draft_scene(prompt: String) -> Result<SceneDraft, String> {
    make_draft(&prompt)
}

#[cfg_attr(mobile, tauri::mobile_entry_point)]
pub fn run() {
    tauri::Builder::default()
        .invoke_handler(tauri::generate_handler![draft_scene])
        .run(tauri::generate_context!())
        .expect("error while running Apprust");
}

#[cfg(test)]
mod tests {
    use super::make_draft;

    #[test]
    fn robot_prompt_builds_a_compound_scene() {
        let draft = make_draft("A friendly robot").expect("valid prompt");
        assert_eq!(draft.objects.len(), 6);
        assert_eq!(draft.objects[0].name, "Torso");
    }

    #[test]
    fn known_object_prompts_make_expected_parts() {
        assert_eq!(make_draft("tree").unwrap().objects.len(), 4);
        assert_eq!(make_draft("chair").unwrap().objects.len(), 6);
        assert_eq!(make_draft("car").unwrap().objects.len(), 6);
    }

    #[test]
    fn blank_prompt_is_reported_as_an_error() {
        assert!(make_draft("  ").is_err());
    }
}
