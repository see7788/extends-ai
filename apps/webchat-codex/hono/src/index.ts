import hono from './declare/hono';
import auth from "./slices/auth"
import sdk from "./slices/auth/userIdTool"
import llm from "./slices/llm"
const app = sdk.factory.createApp()

app.get('/health', (context) => context.json({ ok: true }));
app.route("/", llm.app)
app.route('/', auth.app);
const server = hono.honoServer(app);
llm.injectWebSocket(server);
export default server;
