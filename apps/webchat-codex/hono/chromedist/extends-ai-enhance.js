export function installChatgptEnhancement() {
    const event = new CustomEvent('extends-ai-ready', { detail: { source: 'webchat-codex' } });
    window.dispatchEvent(event);
}
installChatgptEnhancement();
