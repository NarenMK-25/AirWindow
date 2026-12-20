// Local development server. Uses an IN-MEMORY store (not DynamoDB) unless TABLE_NAME is set and AWS credentials exist.
import http from 'node:http';
import { handler } from './src/handlers/api.js';
import { createMemoryStore } from './src/database/memoryStore.js';

const useDynamo = Boolean(process.env.TABLE_NAME);
const store = useDynamo ? (await import('./src/database/dynamoStore.js')).createDynamoStore() : createMemoryStore();
const port = Number(process.env.PORT || 3001);

http.createServer(async (req, res) => {
  const url = new URL(req.url, `http://${req.headers.host}`);
  const event = { rawPath: url.pathname, requestContext: { http: { method: req.method } }, queryStringParameters: Object.fromEntries(url.searchParams) };
  const out = await handler(event, {}, { store });
  res.writeHead(out.statusCode, out.headers);
  res.end(out.body);
}).listen(port, () => console.log(`AirWindow API on http://localhost:${port}  (store: ${store.kind})`));
