import { createRequire } from 'node:module';
import * as wrtc from '@roamhq/wrtc';
import declare from '../../declare/__declare__';
const PeerConstructor: typeof import('peerjs').Peer = createRequire(import.meta.url)('peerjs').Peer;
Object.assign(globalThis, {
    RTCPeerConnection: wrtc.RTCPeerConnection,
    RTCSessionDescription: wrtc.RTCSessionDescription,
    RTCIceCandidate: wrtc.RTCIceCandidate,
    MediaStream: wrtc.MediaStream,
});
if (!('location' in globalThis)) Object.defineProperty(globalThis, 'location', {
    configurable: true,
    value: { protocol: 'http:' },
});
export default new PeerConstructor(declare.peerjs)