const vscode = require("vscode");

function getIndentUnit(options) {
  return options.insertSpaces ? " ".repeat(options.tabSize) : "\t";
}

function computeNextAtPrefix(lineText, options) {
  const indentUnit = getIndentUnit(options);

  const match = lineText.match(/^(\s*)@(\s*)/);
  if (!match) return null;

  const baseOuterIndent = match[1];
  const afterAtWhitespace = match[2];

  const trimmed = lineText.trim();

  let extraIndent = afterAtWhitespace;

  // Increase one level after block starters
  if (/\{\s*$/.test(trimmed) || /^@\s*repeter\b/.test(trimmed)) {
    extraIndent += indentUnit;
  }

  // For lines like @} else { or @} elseif ... {
  if (/^@\}\s*(else|elseif)\b.*\{\s*$/.test(trimmed)) {
    extraIndent += indentUnit;
  }

  return baseOuterIndent + "@" + extraIndent;
}

function activate(context) {
  const rangeFormatter = vscode.languages.registerDocumentRangeFormattingEditProvider(
    "bibliofil-template",
    {
      provideDocumentRangeFormattingEdits(document, range, options) {
        const startLine = range.start.line;
        const endLine = range.end.line;

        const formattedLines = [];
        let indentLevel = 0;
        const indentUnit = getIndentUnit(options);

        for (let lineNo = startLine; lineNo <= endLine; lineNo++) {
          const original = document.lineAt(lineNo).text;

          if (!original.trim().startsWith("@")) {
            formattedLines.push(original);
            continue;
          }

          const trimmed = original.trim();

          if (trimmed.startsWith("@#")) {
            formattedLines.push(original);
            continue;
          }

          if (/^@\}/.test(trimmed) || /^@@\s*$/.test(trimmed)) {
            indentLevel = Math.max(0, indentLevel - 1);
          }

          const afterAt = trimmed.slice(1).trimStart();
          const newLine = "@" + indentUnit.repeat(indentLevel) + afterAt;
          formattedLines.push(newLine);

          if (/\{\s*$/.test(trimmed) && !/^@\}/.test(trimmed)) {
            indentLevel++;
          }

          if (/^@\s*repeter\b/.test(trimmed)) {
            indentLevel++;
          }

          if (/^@\}.*\{\s*$/.test(trimmed)) {
            indentLevel++;
          }
        }

        const wholeRange = new vscode.Range(
          startLine,
          0,
          endLine,
          document.lineAt(endLine).text.length
        );

        return [vscode.TextEdit.replace(wholeRange, formattedLines.join("\n"))];
      }
    }
  );

  const enterCommand = vscode.commands.registerCommand("bibliofil-template.smartEnter", async () => {
    const editor = vscode.window.activeTextEditor;
    if (!editor) return;

    if (editor.document.languageId !== "bibliofil-template") {
      await vscode.commands.executeCommand("type", { text: "\n" });
      return;
    }

    const selections = editor.selections;
    if (selections.length !== 1 || !selections[0].isEmpty) {
      await vscode.commands.executeCommand("type", { text: "\n" });
      return;
    }

    const pos = selections[0].active;
    const line = editor.document.lineAt(pos.line);
    const beforeCursor = line.text.slice(0, pos.character);

    // Only do special handling if current line starts with @
    if (!/^\s*@/.test(line.text) || /^\s*@#/.test(line.text)) {
      await vscode.commands.executeCommand("type", { text: "\n" });
      return;
    }

    const prefix = computeNextAtPrefix(beforeCursor, editor.options);
    if (!prefix) {
      await vscode.commands.executeCommand("type", { text: "\n" });
      return;
    }

    await editor.edit(editBuilder => {
      editBuilder.insert(pos, "\n" + prefix);
    });
  });

  context.subscriptions.push(rangeFormatter, enterCommand);
}

function deactivate() {}

module.exports = {
  activate,
  deactivate
};