/**
 * Nexfield Color Contrast for VS Code.
 *
 * - Hover over a colour literal (hex, rgb(), hsl()) in any file to see its
 *   WCAG contrast against the backgrounds in `nexfieldContrast.backgrounds`.
 * - «Nexfield: Check Color Contrast» compares any two colours; the colour
 *   under the cursor or in the selection is offered as the first one.
 *
 * All maths lives in ./contrast.ts.
 */
import * as vscode from 'vscode'
import { contrast, ContrastVerdict, findColors, parseColor, Rgba, toHex } from './contrast'

const ONLINE_CHECKER =
  'https://nexfield.academy/resources/services/contrast-checker/?utm_source=vscode&utm_medium=extension&utm_campaign=contrast'

const mark = (ok: boolean) => (ok ? '✅' : '❌')

function config() {
  const c = vscode.workspace.getConfiguration('nexfieldContrast')
  return {
    hover: c.get<boolean>('hover.enabled', true),
    backgrounds: c.get<string[]>('backgrounds', ['#ffffff', '#000000']),
  }
}

function verdictRow(bgText: string, v: ContrastVerdict): string {
  return `| \`${bgText}\` | **${v.label}** | ${mark(v.aaNormal)} | ${mark(v.aaLarge)} | ${mark(v.aaaNormal)} | ${mark(v.uiComponents)} |`
}

/** Exported for tests of the wording — builds the hover's markdown. */
export function hoverMarkdown(colorText: string, color: Rgba, backgrounds: string[]): string | null {
  const rows: string[] = []
  for (const bgText of backgrounds) {
    const bg = parseColor(bgText)
    if (!bg) continue
    rows.push(verdictRow(bgText, contrast(color, bg)))
  }
  if (rows.length === 0) return null
  return [
    `**Contrast of \`${colorText}\`** ${color.a < 1 ? `(≈ ${toHex(color)} at ${Math.round(color.a * 100)}%)` : ''}`,
    '',
    '| Background | Ratio | AA text | AA large | AAA text | UI 3:1 |',
    '|---|---|:-:|:-:|:-:|:-:|',
    ...rows,
    '',
    `[Open the online contrast checker](${ONLINE_CHECKER}) · Nexfield Academy`,
  ].join('\n')
}

function colorAt(document: vscode.TextDocument, position: vscode.Position) {
  const line = document.lineAt(position.line).text
  return findColors(line).find((m) => position.character >= m.start && position.character <= m.end)
}

async function checkContrastCommand() {
  const editor = vscode.window.activeTextEditor
  let initial = ''
  if (editor) {
    const selected = editor.document.getText(editor.selection).trim()
    if (parseColor(selected)) initial = selected
    else initial = colorAt(editor.document, editor.selection.active)?.text ?? ''
  }
  const validate = (v: string) => (parseColor(v) ? null : 'Enter a colour: #1a1a1a, rgb(26 26 26), hsl(0 0% 10%)')
  const fgText = await vscode.window.showInputBox({ title: 'Text colour', value: initial, prompt: 'Foreground (text) colour', validateInput: validate })
  if (!fgText) return
  const bgText = await vscode.window.showInputBox({ title: 'Background colour', value: '#ffffff', prompt: 'Background colour', validateInput: validate })
  if (!bgText) return
  const v = contrast(parseColor(fgText)!, parseColor(bgText)!)
  const summary =
    `${fgText} on ${bgText}: ${v.label} — ` +
    `AA text ${mark(v.aaNormal)}  AA large ${mark(v.aaLarge)}  AAA text ${mark(v.aaaNormal)}  UI ${mark(v.uiComponents)}`
  const open = 'Open online checker'
  const choice = await (v.aaNormal ? vscode.window.showInformationMessage(summary, open) : vscode.window.showWarningMessage(summary, open))
  if (choice === open) void vscode.env.openExternal(vscode.Uri.parse(ONLINE_CHECKER))
}

export function activate(context: vscode.ExtensionContext) {
  context.subscriptions.push(
    vscode.commands.registerCommand('nexfieldContrast.check', checkContrastCommand),
    vscode.languages.registerHoverProvider([{ scheme: 'file' }, { scheme: 'untitled' }], {
      provideHover(document, position) {
        const { hover, backgrounds } = config()
        if (!hover) return undefined
        const match = colorAt(document, position)
        if (!match) return undefined
        const md = hoverMarkdown(match.text, match.color, backgrounds)
        if (!md) return undefined
        const range = new vscode.Range(position.line, match.start, position.line, match.end)
        return new vscode.Hover(new vscode.MarkdownString(md), range)
      },
    }),
  )
}

export function deactivate() {}
