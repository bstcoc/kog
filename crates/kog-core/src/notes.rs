use crate::model::{ReviewNote, ReviewState};
use std::collections::BTreeMap;
use std::sync::atomic::{AtomicU64, Ordering};
use std::sync::RwLock;

#[derive(Debug, Default)]
pub struct ReviewStore {
    states: RwLock<BTreeMap<String, bool>>,
    notes: RwLock<Vec<ReviewNote>>,
    next_id: AtomicU64,
}

impl ReviewStore {
    pub fn new() -> Self {
        Self::default()
    }

    pub fn set_reviewed(&self, path: &str, reviewed: bool) -> ReviewState {
        let mut states = self.states.write().expect("review state lock poisoned");
        if reviewed {
            states.insert(path.to_string(), true);
        } else {
            states.remove(path);
        }
        ReviewState {
            path: path.to_string(),
            reviewed,
        }
    }

    pub fn is_reviewed(&self, path: &str) -> bool {
        let states = self.states.read().expect("review state lock poisoned");
        states.get(path).copied().unwrap_or(false)
    }

    pub fn list_states(&self) -> Vec<ReviewState> {
        let states = self.states.read().expect("review state lock poisoned");
        states
            .iter()
            .map(|(path, &reviewed)| ReviewState {
                path: path.clone(),
                reviewed,
            })
            .collect()
    }

    pub fn add_note(&self, path: &str, line: Option<usize>, body: &str) -> ReviewNote {
        let seq = self.next_id.fetch_add(1, Ordering::Relaxed) + 1;
        let note = ReviewNote {
            id: format!("note-{seq}"),
            path: path.to_string(),
            line,
            body: body.trim().to_string(),
        };
        let mut notes = self.notes.write().expect("review notes lock poisoned");
        notes.push(note.clone());
        note
    }

    pub fn list_notes(&self, path_filter: Option<&str>) -> Vec<ReviewNote> {
        let notes = self.notes.read().expect("review notes lock poisoned");
        match path_filter {
            Some(path) => notes.iter().filter(|n| n.path == path).cloned().collect(),
            None => notes.clone(),
        }
    }

    pub fn delete_note(&self, id: &str) -> bool {
        let mut notes = self.notes.write().expect("review notes lock poisoned");
        let before = notes.len();
        notes.retain(|n| n.id != id);
        notes.len() != before
    }

    pub fn clear_notes(&self, path_filter: Option<&str>) -> usize {
        let mut notes = self.notes.write().expect("review notes lock poisoned");
        let before = notes.len();
        match path_filter {
            Some(path) => notes.retain(|n| n.path != path),
            None => notes.clear(),
        }
        before - notes.len()
    }
}
