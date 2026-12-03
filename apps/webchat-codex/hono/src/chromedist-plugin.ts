import { cpSync, existsSync, mkdirSync, readFileSync, rmSync, writeFileSync } from 'node:fs';
import { dirname, resolve } from 'node:path';
import ts from 'typescript';
import type { Plugin } from 'vite';

const projectRoot = resolve(process.cwd(), '..');
const officialRoot = resolve(process.env.LOCALAPPDATA ?? '', 'Microsoft/Edge/User Data/Default/Extensions/odlomjlbamekndcpllcnffbgeohgkmjh/1.26.1021.11019_0');
const sourceRoot = resolve(projectRoot, 'chrome-extension');
const outputRoot = resolve(process.cwd(), 'chromedist');

function astEnhancement() {
  const source = ts.createSourceFile('enhance.ts', `
    export function installChatgptEnhancement() {
      const event = new CustomEvent('extends-ai-ready', { detail: { source: 'webchat-codex' } });
      window.dispatchEvent(event);
    }
    installChatgptEnhancement();
  `, ts.ScriptTarget.ES2022, true, ts.ScriptKind.TS);
  return ts.createPrinter({ newLine: ts.NewLineKind.LineFeed }).printFile(source);
}

export function chromedistPlugin(): Plugin {
  return {
    name: 'webchat-codex-chromedist',
    apply: 'build',
    async closeBundle() {
      mkdirSync(outputRoot, { recursive: true });
      if (existsSync(officialRoot)) cpSync(officialRoot, outputRoot, { recursive: true, force: true });
      const enhancement = astEnhancement();
      const enhancementPath = resolve(outputRoot, 'extends-ai-enhance.js');
      writeFileSync(enhancementPath, enhancement, 'utf8');
      const manifestPath = resolve(outputRoot, 'manifest.json');
      if (existsSync(manifestPath)) {
        const manifest = JSON.parse(readFileSync(manifestPath, 'utf8'));
        manifest.content_scripts ??= [];
        manifest.content_scripts.push({ matches: ['https://chatgpt.com/*'], js: ['extends-ai-enhance.js'], run_at: 'document_start', world: 'MAIN' });
        writeFileSync(manifestPath, JSON.stringify(manifest, null, 2) + '\n', 'utf8');
      }
      const built = resolve(sourceRoot, 'dist');
      if (existsSync(built)) cpSync(built, resolve(outputRoot, 'extends-ai'), { recursive: true, force: true });
    },
  };
}
