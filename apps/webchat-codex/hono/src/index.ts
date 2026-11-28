import hono from './declare/hono';
import auth from "./slices/auth"
import chrome from "./slices/chrome"
const app = auth.factory.createApp()

app.get('/health', (context) => context.json({ ok: true }));
app.route("/",chrome.app)
app.route('/', auth.app);
const server = hono.honoServer(app);
chrome.injectWebSocket(server);

export default server;
