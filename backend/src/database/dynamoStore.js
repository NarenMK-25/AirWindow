import { DynamoDBClient } from '@aws-sdk/client-dynamodb';
import { DynamoDBDocumentClient, PutCommand, QueryCommand, BatchWriteCommand } from '@aws-sdk/lib-dynamodb';

/**
 * Single-table design
 *   Location   PK=LOCATIONS      SK=LOC#<id>
 *   Observation PK=LOC#<id>      SK=OBS#<ISO time>      (hourly model values, idempotent by timestamp)
 *   Snapshot    PK=LOC#<id>      SK=SNAP#<ISO fetch time> (trust score at each refresh)
 */
const THIRTY_DAYS = 30 * 24 * 3600;

export function createDynamoStore(table = process.env.TABLE_NAME, client) {
  if (!table) throw new Error('TABLE_NAME environment variable is not set.');
  const doc = client || DynamoDBDocumentClient.from(new DynamoDBClient({}), { marshallOptions: { removeUndefinedValues: true } });
  const ttl = () => Math.floor(Date.now() / 1000) + THIRTY_DAYS;

  const query = async (params) => {
    const items = [];
    let key;
    do {
      const r = await doc.send(new QueryCommand({ TableName: table, ExclusiveStartKey: key, ...params }));
      items.push(...(r.Items || []));
      key = r.LastEvaluatedKey;
    } while (key);
    return items;
  };

  return {
    kind: 'dynamodb',
    table,
    async listLocations() {
      const items = await query({ KeyConditionExpression: 'PK = :p', ExpressionAttributeValues: { ':p': 'LOCATIONS' } });
      return items.map(({ PK, SK, ...l }) => l);
    },
    async putLocation(l) {
      await doc.send(new PutCommand({ TableName: table, Item: { PK: 'LOCATIONS', SK: `LOC#${l.id}`, ...l } }));
    },
    async putObservations(id, items) {
      for (let i = 0; i < items.length; i += 25) {
        let batch = items.slice(i, i + 25).map((o) => ({
          PutRequest: { Item: { PK: `LOC#${id}`, SK: `OBS#${o.time}`, ttl: ttl(), ...o } }
        }));
        for (let attempt = 0; attempt < 4 && batch.length; attempt++) {
          const r = await doc.send(new BatchWriteCommand({ RequestItems: { [table]: batch } }));
          batch = r.UnprocessedItems?.[table] || [];
          if (batch.length) await new Promise((res) => setTimeout(res, 100 * 2 ** attempt));
        }
      }
    },
    async latestObservation(id) {
      const [item] = await query({
        KeyConditionExpression: 'PK = :p AND begins_with(SK, :s)',
        ExpressionAttributeValues: { ':p': `LOC#${id}`, ':s': 'OBS#' }, ScanIndexForward: false, Limit: 1
      });
      return item ? strip(item) : null;
    },
    async getHistory(id, sinceIso) {
      const items = await query({
        KeyConditionExpression: 'PK = :p AND SK BETWEEN :a AND :b',
        ExpressionAttributeValues: { ':p': `LOC#${id}`, ':a': `OBS#${sinceIso}`, ':b': 'OBS#9999' }
      });
      return items.map(strip);
    },
    async putSnapshot(id, s) {
      await doc.send(new PutCommand({ TableName: table, Item: { PK: `LOC#${id}`, SK: `SNAP#${s.fetchedAt}`, ttl: ttl(), ...s } }));
    },
    async getSnapshots(id, limit = 100) {
      const items = await query({
        KeyConditionExpression: 'PK = :p AND begins_with(SK, :s)',
        ExpressionAttributeValues: { ':p': `LOC#${id}`, ':s': 'SNAP#' }, ScanIndexForward: false, Limit: limit
      });
      return items.map(strip).reverse();
    },
    async ping() {
      await doc.send(new QueryCommand({ TableName: table, KeyConditionExpression: 'PK = :p', ExpressionAttributeValues: { ':p': 'LOCATIONS' }, Limit: 1 }));
      return { ok: true, store: 'dynamodb', table };
    }
  };
}

function strip({ PK, SK, ttl: _t, ...rest }) { return rest; }
