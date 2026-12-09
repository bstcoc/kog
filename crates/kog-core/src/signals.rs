use std::collections::{HashMap, HashSet};
use std::path::Path;

#[derive(Debug, Clone, Copy, Default, PartialEq)]
pub struct FileTextMetrics {
    pub loc: usize,
    pub max_indent_depth: usize,
    pub avg_indent_depth: f32,
}

const CODE_EXTENSIONS: &[&str] = &[
    "rs", "ts", "tsx", "js", "jsx", "mjs", "cjs", "py", "go", "swift", "kt", "kts", "java", "rb",
    "php", "c", "cc", "cpp", "cxx", "h", "hpp", "cs", "ex", "exs", "scala", "dart", "zig", "lua",
    "sh", "bash", "zsh",
];

pub fn measure_text_metrics(content: &str) -> FileTextMetrics {
    let mut non_empty_indents = Vec::new();
    let mut min_nonzero: Option<usize> = None;

    for line in content.lines() {
        if line.trim().is_empty() {
            continue;
        }
        let width = leading_indent_width(line);
        if width > 0 {
            min_nonzero = Some(min_nonzero.map_or(width, |m| m.min(width)));
        }
        non_empty_indents.push(width);
    }

    let loc = non_empty_indents.len();
    if loc == 0 {
        return FileTextMetrics::default();
    }

    let indent_unit = min_nonzero.unwrap_or(4).clamp(2, 4);
    let mut max_depth = 0usize;
    let mut sum_depth = 0usize;

    for width in non_empty_indents {
        let depth = width / indent_unit;
        max_depth = max_depth.max(depth);
        sum_depth += depth;
    }

    let avg = ((sum_depth as f32 / loc as f32) * 100.0).round() / 100.0;
    FileTextMetrics {
        loc,
        max_indent_depth: max_depth,
        avg_indent_depth: avg,
    }
}

fn leading_indent_width(line: &str) -> usize {
    let mut width = 0usize;
    for ch in line.chars() {
        match ch {
            ' ' => width += 1,
            '\t' => width += 4,
            _ => break,
        }
    }
    width
}

pub fn is_code_file(rel_path: &str) -> bool {
    let Some(ext) = Path::new(rel_path).extension().and_then(|e| e.to_str()) else {
        return false;
    };
    CODE_EXTENSIONS.contains(&ext.to_ascii_lowercase().as_str())
}

pub fn is_test_file(rel_path: &str) -> bool {
    let lower = rel_path.to_ascii_lowercase();
    if lower
        .split('/')
        .any(|seg| matches!(seg, "tests" | "test" | "__tests__" | "spec" | "specs"))
    {
        return true;
    }
    let file_name = lower.rsplit('/').next().unwrap_or(&lower);
    let stem = file_name.split('.').next().unwrap_or(file_name);
    file_name.contains(".test.")
        || file_name.contains(".spec.")
        || stem.ends_with("_test")
        || stem.ends_with("_spec")
        || stem.starts_with("test_")
        || has_uppercase_test_suffix(rel_path)
}

fn has_uppercase_test_suffix(rel_path: &str) -> bool {
    let file_name = rel_path.rsplit('/').next().unwrap_or(rel_path);
    let stem = file_name.split('.').next().unwrap_or(file_name);
    (stem.ends_with("Test") && stem.len() > 4)
        || (stem.ends_with("Tests") && stem.len() > 5)
        || (stem.ends_with("Spec") && stem.len() > 4)
}

pub(crate) struct TestPairingIndex<'a> {
    all_paths: HashSet<&'a str>,
    by_test_stem: HashMap<String, &'a str>,
}

impl<'a> TestPairingIndex<'a> {
    pub(crate) fn build(paths: &'a [String]) -> Self {
        let all_paths: HashSet<&'a str> = paths.iter().map(String::as_str).collect();
        let mut by_test_stem: HashMap<String, &'a str> = HashMap::new();
        for path in paths {
            let candidate = path.as_str();
            if !is_test_file(candidate) {
                continue;
            }
            let stem_key = test_stem_key(candidate);
            by_test_stem
                .entry(stem_key)
                .and_modify(|existing| {
                    if candidate < *existing {
                        *existing = candidate;
                    }
                })
                .or_insert(candidate);
        }
        Self {
            all_paths,
            by_test_stem,
        }
    }

    pub(crate) fn find(&self, rel_path: &str) -> Option<String> {
        if !is_code_file(rel_path) || is_test_file(rel_path) {
            return None;
        }
        let path = Path::new(rel_path);
        let stem = path.file_stem()?.to_str()?;
        let ext = path.extension()?.to_str()?;
        let dir = path.parent().and_then(|p| p.to_str()).unwrap_or("");

        let sibling_candidates = [
            join_rel(dir, &format!("{stem}.test.{ext}")),
            join_rel(dir, &format!("{stem}.spec.{ext}")),
            join_rel(dir, &format!("{stem}_test.{ext}")),
            join_rel(dir, &format!("test_{stem}.{ext}")),
            join_rel(dir, &format!("__tests__/{stem}.test.{ext}")),
            join_rel(dir, &format!("__tests__/{stem}.spec.{ext}")),
        ];
        for candidate in sibling_candidates {
            if self.all_paths.contains(candidate.as_str()) {
                return Some(candidate);
            }
        }

        let stem_lower = stem.to_ascii_lowercase();
        let expected_stems = [
            format!("{stem_lower}.test"),
            format!("{stem_lower}.spec"),
            format!("{stem_lower}_test"),
            format!("{stem_lower}_spec"),
            format!("test_{stem_lower}"),
            format!("{stem_lower}test"),
            format!("{stem_lower}tests"),
            format!("{stem_lower}spec"),
        ];

        expected_stems
            .iter()
            .filter_map(|target| self.by_test_stem.get(target).copied())
            .min()
            .map(ToString::to_string)
    }
}

fn test_stem_key(candidate: &str) -> String {
    let file_name = candidate
        .rsplit('/')
        .next()
        .unwrap_or(candidate)
        .to_ascii_lowercase();
    file_name
        .rsplit_once('.')
        .map_or(file_name.as_str(), |(base, _)| base)
        .to_string()
}

pub fn find_paired_test(rel_path: &str, all_paths: &HashSet<&str>) -> Option<String> {
    if !is_code_file(rel_path) || is_test_file(rel_path) {
        return None;
    }
    let path = Path::new(rel_path);
    let stem = path.file_stem()?.to_str()?;
    let ext = path.extension()?.to_str()?;
    let dir = path.parent().and_then(|p| p.to_str()).unwrap_or("");

    let sibling_candidates = [
        join_rel(dir, &format!("{stem}.test.{ext}")),
        join_rel(dir, &format!("{stem}.spec.{ext}")),
        join_rel(dir, &format!("{stem}_test.{ext}")),
        join_rel(dir, &format!("test_{stem}.{ext}")),
        join_rel(dir, &format!("__tests__/{stem}.test.{ext}")),
        join_rel(dir, &format!("__tests__/{stem}.spec.{ext}")),
    ];
    for candidate in sibling_candidates {
        if all_paths.contains(candidate.as_str()) {
            return Some(candidate);
        }
    }

    let stem_lower = stem.to_ascii_lowercase();
    let expected_stems = [
        format!("{stem_lower}.test"),
        format!("{stem_lower}.spec"),
        format!("{stem_lower}_test"),
        format!("{stem_lower}_spec"),
        format!("test_{stem_lower}"),
        format!("{stem_lower}test"),
        format!("{stem_lower}tests"),
        format!("{stem_lower}spec"),
    ];

    all_paths
        .iter()
        .copied()
        .filter(|candidate| is_test_file(candidate))
        .filter(|candidate| {
            let key = test_stem_key(candidate);
            expected_stems.iter().any(|target| target == &key)
        })
        .min()
        .map(ToString::to_string)
}

fn join_rel(dir: &str, file: &str) -> String {
    if dir.is_empty() {
        file.to_string()
    } else {
        format!("{dir}/{file}")
    }
}

pub(crate) struct SensitiveZoneMatcher {
    entries: Vec<(String, String)>,
}

impl SensitiveZoneMatcher {
    pub(crate) fn new(patterns: &[String]) -> Self {
        let mut entries = Vec::with_capacity(patterns.len());
        for pattern in patterns {
            let needle = pattern.to_ascii_lowercase();
            if !needle.is_empty() && !entries.iter().any(|(orig, _)| orig == pattern) {
                entries.push((pattern.clone(), needle));
            }
        }
        Self { entries }
    }

    pub(crate) fn matches(&self, rel_path: &str) -> Vec<String> {
        let lower = rel_path.to_ascii_lowercase();
        let mut matched = Vec::new();
        for (original, needle) in &self.entries {
            if lower.contains(needle.as_str()) {
                matched.push(original.clone());
            }
        }
        matched
    }
}

pub fn match_sensitive_zones(rel_path: &str, patterns: &[String]) -> Vec<String> {
    SensitiveZoneMatcher::new(patterns).matches(rel_path)
}
