import { Server } from '@modelcontextprotocol/sdk/server/index.js';
import { StdioServerTransport } from '@modelcontextprotocol/sdk/server/stdio.js';
import {
  CallToolRequestSchema,
  ListToolsRequestSchema,
} from '@modelcontextprotocol/sdk/types.js';
import { getSleepData } from './tools/get-sleep.js';
import { getHeartRate } from './tools/get-heart-rate.js';
import { getStressData } from './tools/get-stress.js';
import { getWeeklySummary } from './tools/get-summary.js';

const server = new Server(
  { name: 'health-tracker', version: '1.0.0' },
  { capabilities: { tools: {} } }
);

server.setRequestHandler(ListToolsRequestSchema, async () => ({
  tools: [
    {
      name: 'get_sleep_data',
      description: 'ดึงข้อมูลการนอนหลับย้อนหลัง N วัน',
      inputSchema: {
        type: 'object',
        properties: {
          days: { type: 'number', description: 'จำนวนวันย้อนหลัง (default: 7)', default: 7 },
        },
      },
    },
    {
      name: 'get_heart_rate',
      description: 'ดึงข้อมูล heart rate ย้อนหลัง N วัน',
      inputSchema: {
        type: 'object',
        properties: {
          days: { type: 'number', default: 7 },
        },
      },
    },
    {
      name: 'get_stress_data',
      description: 'ดึงข้อมูล stress ย้อนหลัง N วัน',
      inputSchema: {
        type: 'object',
        properties: {
          days: { type: 'number', default: 7 },
        },
      },
    },
    {
      name: 'get_weekly_summary',
      description: 'สรุปข้อมูลสุขภาพทุกประเภทในช่วง 7 วันที่ผ่านมา',
      inputSchema: { type: 'object', properties: {} },
    },
  ],
}));

server.setRequestHandler(CallToolRequestSchema, async (request) => {
  const { name, arguments: args } = request.params;

  switch (name) {
    case 'get_sleep_data':
      return {
        content: [{ type: 'text', text: JSON.stringify(await getSleepData(args?.days as number ?? 7), null, 2) }],
      };
    case 'get_heart_rate':
      return {
        content: [{ type: 'text', text: JSON.stringify(await getHeartRate(args?.days as number ?? 7), null, 2) }],
      };
    case 'get_stress_data':
      return {
        content: [{ type: 'text', text: JSON.stringify(await getStressData(args?.days as number ?? 7), null, 2) }],
      };
    case 'get_weekly_summary':
      return {
        content: [{ type: 'text', text: JSON.stringify(await getWeeklySummary(), null, 2) }],
      };
    default:
      throw new Error(`Unknown tool: ${name}`);
  }
});

const transport = new StdioServerTransport();
await server.connect(transport);
