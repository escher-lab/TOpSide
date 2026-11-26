//! The only places W1ndOwS starts another process. Every command is a fixed string in
//! this repository: the frontend cannot pass an argument, a script or a shell fragment.
//! PowerShell receives a constant script; winget receives a constant argument list.

use serde::{Deserialize, Serialize};
use std::process::{Command, Stdio};

#[cfg(windows)]
use std::os::windows::process::CommandExt;

#[cfg(windows)]
const CREATE_NO_WINDOW: u32 = 0x0800_0000;

#[derive(Debug, Clone, Serialize, Deserialize, PartialEq)]
#[serde(rename_all = "camelCase")]
pub struct UpdateInfo {
    pub name: String,
    pub id: String,
    pub version: String,
    pub available: String,
    pub source: String,
}

pub struct WingetRun {
    pub success: bool,
    pub output: String,
}

pub fn powershell(script: &str) -> Result<String, String> {
    let mut command = Command::new("powershell.exe");
    command.args([
        "-NoLogo",
        "-NoProfile",
        "-NonInteractive",
        "-ExecutionPolicy",
        "Bypass",
        "-Command",
        script,
    ]);
    command
        .stdin(Stdio::null())
        .stdout(Stdio::piped())
        .stderr(Stdio::piped());
    #[cfg(windows)]
    command.creation_flags(CREATE_NO_WINDOW);

    let output = command
        .output()
        .map_err(|error| format!("Could not start PowerShell: {error}"))?;
    let stdout = String::from_utf8_lossy(&output.stdout).trim().to_string();
    let stderr = String::from_utf8_lossy(&output.stderr).trim().to_string();

    if !output.status.success() {
        let detail = if stderr.is_empty() { stdout } else { stderr };
        return Err(if detail.is_empty() {
            format!("PowerShell exited with {}.", output.status)
        } else {
            detail
        });
    }

    Ok(stdout)
}

pub fn winget_upgrade() -> Result<WingetRun, String> {
    let mut command = Command::new("winget");
    command.args([
        "upgrade",
        "--include-unknown",
        "--accept-source-agreements",
        "--disable-interactivity",
    ]);
    command
        .stdin(Stdio::null())
        .stdout(Stdio::piped())
        .stderr(Stdio::piped());
    #[cfg(windows)]
    command.creation_flags(CREATE_NO_WINDOW);

    let output = command.output().map_err(|error| {
        if error.kind() == std::io::ErrorKind::NotFound {
            "winget is not installed. Install App Installer from the Microsoft Store, then check again."
                .to_string()
        } else {
            format!("Could not start winget: {error}")
        }
    })?;

    let mut text = String::from_utf8_lossy(&output.stdout).to_string();
    let stderr = String::from_utf8_lossy(&output.stderr);
    if !stderr.trim().is_empty() {
        if !text.is_empty() {
            text.push('\n');
        }
        text.push_str(stderr.trim());
    }

    Ok(WingetRun {
        success: output.status.success(),
        output: text,
    })
}

fn column_starts(separator: &str) -> Vec<usize> {
    let mut starts = Vec::new();
    let mut inside = false;
    for (index, character) in separator.chars().enumerate() {
        if character == '-' {
            if !inside {
                starts.push(index);
                inside = true;
            }
        } else {
            inside = false;
        }
    }
    starts
}

fn columns(line: &str, starts: &[usize]) -> Vec<String> {
    let characters: Vec<char> = line.chars().collect();
    starts
        .iter()
        .enumerate()
        .map(|(index, start)| {
            let end = starts.get(index + 1).copied().unwrap_or(characters.len());
            let start = (*start).min(characters.len());
            let end = end.min(characters.len());
            characters[start..end].iter().collect::<String>().trim().to_string()
        })
        .collect()
}

/// Finds where each column label begins on the header line. Labels are matched in
/// table order so a label appearing inside another word cannot move a column.
fn header_column_starts(header: &str) -> Vec<usize> {
    const LABELS: [&str; 5] = ["Name", "Id", "Version", "Available", "Source"];
    let characters: Vec<char> = header.chars().collect();
    let mut starts = Vec::new();
    let mut from = 0;
    for label in LABELS {
        let label: Vec<char> = label.chars().collect();
        if from > characters.len() {
            return Vec::new();
        }
        let Some(offset) = characters[from..]
            .windows(label.len())
            .position(|window| window == label.as_slice())
        else {
            return Vec::new();
        };
        let index = from + offset;
        starts.push(index);
        from = index + label.len();
    }
    starts
}

/// Parses the fixed-width table `winget upgrade` prints. Column positions come from
/// the header line (`Name`, `Id`, `Version`, `Available`, `Source`), so package names
/// and IDs may contain spaces without breaking the table. When the header is not
/// recognisable, dash groups on the separator line are used instead.
pub fn parse_winget_upgrades(output: &str) -> Vec<UpdateInfo> {
    let lines: Vec<&str> = output.lines().collect();
    let Some(separator_index) = lines.iter().position(|line| {
        let trimmed = line.trim();
        trimmed.len() >= 20
            && trimmed.chars().all(|character| character == '-' || character == ' ')
            && trimmed.matches('-').count() >= 12
    }) else {
        return Vec::new();
    };

    let header_starts = separator_index
        .checked_sub(1)
        .map(|index| header_column_starts(lines[index]))
        .filter(|starts| starts.len() >= 4);

    let starts = match header_starts {
        Some(starts) => starts,
        None => {
            let starts = column_starts(lines[separator_index]);
            if starts.len() < 4 {
                return Vec::new();
            }
            starts
        }
    };

    let mut updates = Vec::new();
    for line in lines.iter().skip(separator_index + 1) {
        if line.trim().is_empty() {
            if !updates.is_empty() {
                break;
            }
            continue;
        }
        if line.starts_with(' ') {
            continue;
        }
        let cells = columns(line, &starts);
        if cells.len() < 4 {
            continue;
        }
        let name = cells[0].clone();
        let id = cells[1].clone();
        let version = cells[2].clone();
        let available = cells[3].clone();
        if name.is_empty() || id.is_empty() || available.is_empty() {
            continue;
        }
        if name.eq_ignore_ascii_case("name") || available.to_lowercase().contains("available") {
            continue;
        }
        let source = cells.get(4).cloned().unwrap_or_default();
        updates.push(UpdateInfo {
            name,
            id,
            version,
            available,
            source: if source.is_empty() {
                "winget".to_string()
            } else {
                source
            },
        });
    }
    updates
}

#[cfg(test)]
mod tests {
    use super::*;

    /// Builds a winget-style table with the column starts the parser reads from the header.
    fn table(rows: &[(&str, &str, &str, &str, &str)]) -> String {
        let mut text = format!(
            "{:<32}{:<26}{:<10}{:<10}{}\n",
            "Name", "Id", "Version", "Available", "Source"
        );
        text.push_str(&"-".repeat(88));
        text.push('\n');
        for (name, id, version, available, source) in rows {
            text.push_str(&format!(
                "{:<32}{:<26}{:<10}{:<10}{}\n",
                name, id, version, available, source
            ));
        }
        text
    }

    #[test]
    fn reads_packages_from_a_winget_table() {
        let output = table(&[
            ("7-Zip", "7zip.7zip", "24.09", "25.01", "winget"),
            (
                "Microsoft PowerToys",
                "Microsoft.PowerToys",
                "0.87.1",
                "0.88.0",
                "winget",
            ),
        ]);
        let updates = parse_winget_upgrades(&output);
        assert_eq!(updates.len(), 2);
        assert_eq!(updates[0].name, "7-Zip");
        assert_eq!(updates[0].id, "7zip.7zip");
        assert_eq!(updates[0].available, "25.01");
        assert_eq!(updates[1].version, "0.87.1");
        assert_eq!(updates[1].source, "winget");
    }

    #[test]
    fn ignores_a_table_with_no_upgrades() {
        let output = "No installed package found matching input criteria.\n";
        assert!(parse_winget_upgrades(output).is_empty());
    }

    #[test]
    fn keeps_a_package_name_with_spaces_together() {
        let output = table(&[(
            "Microsoft Visual Studio Code",
            "Microsoft.VisualStudioCode",
            "1.95.3",
            "1.96.0",
            "winget",
        )]);
        let updates = parse_winget_upgrades(&output);
        assert_eq!(updates.len(), 1);
        assert_eq!(updates[0].name, "Microsoft Visual Studio Code");
        assert_eq!(updates[0].id, "Microsoft.VisualStudioCode");
    }

    #[test]
    fn falls_back_to_dash_groups_when_the_header_is_missing() {
        let separator = format!(
            "{:<24}{:<12}{:<10}{:<10}{}\n",
            "-".repeat(23),
            "-".repeat(11),
            "-".repeat(9),
            "-".repeat(9),
            "-".repeat(6)
        );
        let row = format!(
            "{:<24}{:<12}{:<10}{:<10}{}\n",
            "7-Zip", "7zip.7zip", "24.09", "25.01", "winget"
        );
        let output = format!("Updates available\n{separator}{row}");
        let updates = parse_winget_upgrades(&output);
        assert_eq!(updates.len(), 1);
        assert_eq!(updates[0].name, "7-Zip");
        assert_eq!(updates[0].id, "7zip.7zip");
    }
}
