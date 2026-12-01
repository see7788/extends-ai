import hono from './declare/hono';
import auth from "./slices/auth"
import sdk from "./slices/auth/sdk"
import chrome from "./slices/llm"
const app = sdk.createFactory().createApp()

app.get('/health', (context) => context.json({ ok: true }));
app.route("/", chrome.app)
app.route('/', auth.app);
const server = hono.honoServer(app);
chrome.injectWebSocket(server);
export default server;
