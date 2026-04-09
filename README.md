# Health Tracker

ระบบ sync ข้อมูลสุขภาพจากนาฬิกา Amazfit Bip 6 ขึ้น dashboard บนเว็บ

## สถาปัตยกรรม

```
Amazfit Bip 6
  └─ Zepp OS Mini-program
       └─ fetch() ผ่าน WiFi
            └─ Vercel API (Next.js)
                 └─ Supabase (PostgreSQL)
                      ├─ Dashboard (Next.js)
                      └─ MCP Server → Claude Desktop
```

## ข้อมูลที่ sync

| ประเภท | รายละเอียด |
|--------|-----------|
| `heart_rate` | อัตราการเต้นของหัวใจ (bpm) |
| `sleep` | คะแนน, เวลาเข้านอน/ตื่น, deep sleep, total sleep |
| `stress` | ระดับความเครียด |

## โครงสร้างโปรเจค

```
Health-Tracker/
├── src/                        # Next.js app (Vercel)
│   └── app/
│       ├── api/health-data/    # POST endpoint รับข้อมูลจากนาฬิกา
│       └── dashboard/          # หน้า dashboard แสดงกราฟ
├── zepp-miniprogram/           # Zepp OS app สำหรับนาฬิกา
│   ├── page/index.js           # หน้าหลัก + sync logic (fetch ตรงผ่าน WiFi)
│   ├── app-side/index.js       # App-side service (fallback)
│   └── app.json                # config (target: Amazfit Bip 6)
├── mcp-server/                 # MCP server สำหรับ Claude Desktop
└── supabase/                   # SQL migrations
```

## การติดตั้ง

### 1. Supabase
สร้าง table `health_data` ด้วย migration ใน `supabase/`

### 2. Vercel (Next.js dashboard)
```bash
npm install
npm run dev
```

ตั้งค่า environment variables:
```
NEXT_PUBLIC_SUPABASE_URL=...
NEXT_PUBLIC_SUPABASE_ANON_KEY=...
SUPABASE_SERVICE_ROLE_KEY=...
API_SECRET=...
```

### 3. Zepp Mini-program (นาฬิกา)
```bash
cd zepp-miniprogram
```

> ต้องใช้ node v20+ (ถ้า PATH ชี้ไป v12 ให้ระบุ path ตรงๆ)

```bash
# preview ผ่าน QR code (deploy device side)
/path/to/node-v20/bin/node /path/to/zeus preview
```

### 4. MCP Server (Claude Desktop)
```bash
cd mcp-server && npm install
```

เพิ่มใน Claude Desktop config (`~/Library/Application Support/Claude/claude_desktop_config.json`):
```json
{
  "mcpServers": {
    "health-tracker": {
      "command": "node",
      "args": ["/absolute/path/to/mcp-server/index.js"]
    }
  }
}
```

## การใช้งาน

1. ตรวจสอบว่านาฬิกาเชื่อมต่อ WiFi แล้ว
2. เปิดแอป **HealthTracker** บนนาฬิกา → กด **Sync Now**
3. นาฬิกา POST ข้อมูลตรงไป Vercel API ผ่าน WiFi
4. ดูผลได้ที่ `/dashboard` หรือถาม Claude Desktop ผ่าน MCP

## Tech Stack

- **นาฬิกา:** Zepp OS 4.x (API level 402), Amazfit Bip 6
- **Backend:** Next.js 15, Vercel
- **Database:** Supabase (PostgreSQL 17)
- **AI Integration:** Claude Desktop + MCP server
