import Peer from 'peerjs';
import type { ResponseCreateParamsStreaming, ResponseStreamEvent } from 'openai/resources/responses/responses';
import sdk from './sdk';
import declare from '../../declare/__declare__';

const peer = new Peer(declare.peerjs);
peer.on('open', id => {
  console.log('[webchat-codex] PeerJS id:', id);

  const addPeerIdButton = () => {
    if (document.getElementById('webchat-codex-peer-id-button')) return;

    const button = document.createElement('button');
    button.id = 'webchat-codex-peer-id-button';
    button.type = 'button';
    button.textContent = '复制 Peer ID';
    button.title = id;
    Object.assign(button.style, {
      position: 'fixed',
      right: '16px',
      bottom: '16px',
      zIndex: '2147483647',
      padding: '8px 12px',
      border: '1px solid #d1d5db',
      borderRadius: '8px',
      background: '#ffffff',
      color: '#111827',
      boxShadow: '0 2px 8px rgba(0, 0, 0, 0.15)',
      cursor: 'pointer',
      font: '13px sans-serif',
    });
    button.addEventListener('click', async () => {
      await navigator.clipboard.writeText(id);
      const originalText = button.textContent;
      button.textContent = '已复制 Peer ID';
      window.setTimeout(() => { button.textContent = originalText; }, 1500);
    });
    document.body.appendChild(button);
  };

  if (document.body) addPeerIdButton();
  else document.addEventListener('DOMContentLoaded', addPeerIdButton, { once: true });
});
peer.on('error', error => console.error('[webchat-codex] PeerJS error:', error));
peer.on('disconnected', () => peer.reconnect());
peer.on('connection', connection => {
  connection.on('error', error => console.error('[webchat-codex] PeerJS connection error:', error));
  connection.on('data', async value => {
    const request = value as ResponseCreateParamsStreaming;
    const responseId = `resp_${crypto.randomUUID().replaceAll('-', '')}`;
    const messageId = `msg_${crypto.randomUUID().replaceAll('-', '')}`;
    let sequenceNumber = 0;
    let outputText = '';
    const send = (event: ResponseStreamEvent): void => { connection.send(event); };
    const inputValue = request.input!;
    const input = typeof inputValue === 'string'
      ? inputValue
      : inputValue.map(item => {
        if (typeof item === 'string') return item;
        if (!item || typeof item !== 'object') return JSON.stringify(item);
        const value = item as { content?: unknown };
        if (typeof value.content === 'string') return value.content;
        if (Array.isArray(value.content)) return value.content.map(part => typeof part === 'string' ? part : JSON.stringify(part)).join('');
        return JSON.stringify(item);
      }).join('\n');
    try {
      send({ type: 'response.created', sequence_number: sequenceNumber++, response: { id: responseId, object: 'response', status: 'in_progress', model: request.model, output: [] } } as unknown as ResponseStreamEvent);
      send({ type: 'response.output_item.added', sequence_number: sequenceNumber++, output_index: 0, item: { id: messageId, type: 'message', role: 'assistant', content: [] } } as unknown as ResponseStreamEvent);
      send({ type: 'response.content_part.added', sequence_number: sequenceNumber++, item_id: messageId, output_index: 0, content_index: 0, part: { type: 'output_text', text: '', annotations: [] } } as unknown as ResponseStreamEvent);
      const stream = await sdk.sendConversation({
        action: 'next',
        messages: [{ id: crypto.randomUUID(), author: { role: 'user' }, content: { content_type: 'text', parts: [input] } }],
        parent_message_id: crypto.randomUUID(),
        model: typeof request.model === 'string' ? request.model : 'auto',
        timezone_offset_min: new Date().getTimezoneOffset(),
        history_and_training_disabled: request.store === false,
        supports_buffering: true,
      });
      const reader = stream.getReader();
      const decoder = new TextDecoder();
      let buffer = '';
      for (;;) {
        const chunk = await reader.read();
        buffer += decoder.decode(chunk.value ?? new Uint8Array(), { stream: !chunk.done });
        const lines = buffer.split(/\r?\n/);
        buffer = lines.pop() ?? '';
        for (const line of lines) {
          if (!line.startsWith('data:')) continue;
          const data = line.slice(5).trim();
          if (!data || data === '[DONE]') continue;
          const event = JSON.parse(data) as { message?: { content?: { parts?: unknown[] } }; content?: { parts?: unknown[] } };
          const parts = event.message?.content?.parts ?? event.content?.parts;
          const delta = Array.isArray(parts) ? parts.filter((part): part is string => typeof part === 'string').join('') : '';
          if (!delta) continue;
          outputText += delta;
          send({ type: 'response.output_text.delta', sequence_number: sequenceNumber++, item_id: messageId, output_index: 0, content_index: 0, delta, logprobs: [] } as unknown as ResponseStreamEvent);
        }
        if (chunk.done) break;
      }
      send({ type: 'response.output_text.done', sequence_number: sequenceNumber++, item_id: messageId, output_index: 0, content_index: 0, text: outputText, logprobs: [] } as unknown as ResponseStreamEvent);
      send({ type: 'response.content_part.done', sequence_number: sequenceNumber++, item_id: messageId, output_index: 0, content_index: 0, part: { type: 'output_text', text: outputText, annotations: [] } } as unknown as ResponseStreamEvent);
      send({ type: 'response.output_item.done', sequence_number: sequenceNumber++, output_index: 0, item: { id: messageId, type: 'message', role: 'assistant', content: [{ type: 'output_text', text: outputText, annotations: [] }] } } as unknown as ResponseStreamEvent);
      send({ type: 'response.completed', sequence_number: sequenceNumber++, response: { id: responseId, object: 'response', status: 'completed', model: request.model, output: [{ id: messageId, type: 'message', role: 'assistant', content: [{ type: 'output_text', text: outputText, annotations: [] }] }] } } as unknown as ResponseStreamEvent);
    } catch (error) {
      send({ type: 'response.failed', sequence_number: sequenceNumber++, response: { id: responseId, object: 'response', status: 'failed', model: request.model, output: [] }, code: 'server_error', message: error instanceof Error ? error.message : String(error) } as unknown as ResponseStreamEvent);
    }
  });
});
