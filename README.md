# QuandleCode

QuandleCode is a VS Code extension for visual flowchart-based refactoring of imperative programs.

## Development Setup

Install dependencies:

```bash
npm install
```

Compile the extension:

```bash
npm run compile
```

## Running the Extension

1. Open the project in VS Code.
2. Press **F5** to launch the Extension Development Host.
3. In the new VS Code window, open a source file.
4. Open the Command Palette (`Cmd+Shift+P` on macOS).
5. Run:

```text
Open Flowchart View
```

The QuandleCode webview will open beside the editor.

## Current Features

- VS Code extension framework
- Webview panel
- Live editor ↔ webview communication
- Basic editor modifications from the webview

## Planned Features

- C parsing with Tree-sitter
- AST generation
- Flowchart visualization
- Interactive flowchart refactoring
- Source code regeneration
