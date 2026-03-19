# Bibliofil Template Support for VS Code

Syntax highlighting, formatting, and smarter editing for Bibliofil brevmal / template files.

## Features

### Syntax Highlighting
- Highlights Tcl code in @-prefixed code lines (`@if`, `@set`, `@repeter`, etc.)
- Distinguishes variables (`&navn`), strings, and control structures
- Improves readability of complex templates

---

### Smart Indentation
- Automatically indents after:
  - `@if { ... } {`
  - `@elseif { ... } {`
  - `@else {`
  - `@repeter ...`
- Dedents on:
  - `@}`
  - `@@`

---

### Smart Enter (auto-`@`)
Pressing **Enter** inside a Bibliofil block automatically:

- Inserts `@` on the new line
- Preserves indentation level
- Increases indentation inside blocks

### Formatter

Format your template with:

```text
Shift + Alt + F
```

The formatter will:
* Normalize indentation
* Align all @ lines consistently
* Handle nested blocks correctly

### File Associations

Works for `.post`, `.epost` and `.sms`. Add more if you want:

```json
"files.associations": {
  "*.brevmal": "bibliofil-template"
}
```

## Installation (Local)

This extension is intended for local use. If more people see any use in this, I might publish it to the extension marketplace (or you can just fork it and DIY)

### Option 1: Development mode

Open the extension folder in VS Code

```text
Press F5
```

A new VS Code window opens with the extension enabled

### Option 2: Install as VSIX

```bash
vsce package
```

Then in VS Code:

```
Extensions → ... → Install from VSIX
```

## Language Features

Supports:

* Tcl code prefixed by `@`, i.e. `@if`, `@elseif`, `@else`, `@set`, `@incr`, etc.
* `@repeter ... @@`
* @} block endings
* @# comments

## Notes

* Designed specifically for Bibliofil template syntax
* Not a full Tcl parser (but Tcl-inspired highlighting)
* Optimized for readability and editing workflow

## Future Ideas

* Folding for @repeter blocks
* Snippets for common patterns
* Linting / validation

## Author

Personal utility extension for working with Bibliofil templates.
