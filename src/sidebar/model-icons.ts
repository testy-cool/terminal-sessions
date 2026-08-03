import * as vscode from 'vscode';

export type ModelIconPath = vscode.ThemeIcon | { light: vscode.Uri; dark: vscode.Uri };

type ModelProvider = 'claude' | 'openai';

function modelProvider(model: string | undefined): ModelProvider | undefined {
  const normalized = (model || '').trim().toLowerCase();

  if (/(^|[-_./])(claude|anthropic|opus|sonnet|haiku)([-_./]|$)/.test(normalized)) return 'claude';
  if (/(^|[-_./])(gpt|openai|codex|o1|o3|o4)([-_./]|$)/.test(normalized)) return 'openai';
  return undefined;
}

/** Official provider mark for the model metadata row, with a generic fallback. */
export function modelDetailIcon(
  model: string | undefined,
  extensionUri?: vscode.Uri,
): ModelIconPath {
  const provider = modelProvider(model);
  if (!provider || !extensionUri) return new vscode.ThemeIcon('info');

  return {
    light: vscode.Uri.joinPath(extensionUri, 'media', 'model-icons', 'light', `${provider}.svg`),
    dark: vscode.Uri.joinPath(extensionUri, 'media', 'model-icons', 'dark', `${provider}.svg`),
  };
}
