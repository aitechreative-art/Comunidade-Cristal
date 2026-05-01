import express from "express";
import { createServer as createViteServer } from "vite";
import path from "path";
import { fileURLToPath } from "url";

const __filename = fileURLToPath(import.meta.url);
const __dirname = path.dirname(__filename);

async function startServer() {
  const app = express();
  const PORT = 3000;

  app.use(express.json());

  // Rota especial para baixar o arquivo index.html compilado
  app.get("/baixar-site", (req, res) => {
    const filePath = path.join(process.cwd(), 'dist', 'index.html');
    res.download(filePath, 'index.html', (err) => {
      if (err) {
        console.error("Erro ao baixar o arquivo:", err);
        res.status(500).send("Erro ao baixar o arquivo. Certifique-se de que o build foi concluído.");
      }
    });
  });

  // Meta CAPI Endpoint
  app.post("/api/track", async (req, res) => {
    const { eventName, eventUrl, fbp, fbc } = req.body;
    const pixelId = '27386909580893706';
    // Fallback to the provided token if environment variable is not set
    const token = process.env.META_CAPI_TOKEN || 'EAA2ANZArb7s0BRBmsNujxpJbGV6RhqJpvWtpmeSopDe18IZCZB8qLXCMapIHfoDtrtpsqRPtSW36MfGl8hsr6EbrAXnpEl931EBO4w0vGuDhdppYCtNrxokpy0iyhgOMi2MgZAmxPQMIvwFqZBO1AQAZC3arZBIPiYlx3U9htaeq0hfX3kq21I7xkHPZB1b76AZDZD';
    
    // Get client IP and User Agent
    let rawIp = req.headers['x-forwarded-for'] || req.socket.remoteAddress || '';
    let clientIp = Array.isArray(rawIp) ? rawIp[0] : rawIp.split(',')[0].trim();
    
    // Clean IPv4-mapped IPv6 addresses (e.g., ::ffff:127.0.0.1)
    if (clientIp.startsWith('::ffff:')) {
      clientIp = clientIp.substring(7);
    }
    
    const userAgent = req.headers['user-agent'];

    const eventData = {
      data: [
        {
          event_name: eventName || 'PageView',
          event_time: Math.floor(Date.now() / 1000),
          action_source: 'website',
          event_source_url: eventUrl,
          user_data: {
            client_ip_address: clientIp,
            client_user_agent: userAgent,
            fbp: fbp,
            fbc: fbc
          }
        }
      ]
    };

    try {
      const response = await fetch(`https://graph.facebook.com/v19.0/${pixelId}/events?access_token=${token}`, {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify(eventData)
      });
      
      const result = await response.json();
      
      if (!response.ok) {
        console.error('Meta CAPI Error Response:', result);
        return res.status(response.status).json({ success: false, error: result });
      }
      
      res.json({ success: true, result });
    } catch (error) {
      console.error('Meta CAPI Request Error:', error);
      res.status(500).json({ success: false, error: 'Failed to send event to Meta' });
    }
  });

  // Vite middleware for development
  if (process.env.NODE_ENV !== "production") {
    const vite = await createViteServer({
      server: { middlewareMode: true },
      appType: "spa",
    });
    app.use(vite.middlewares);
  } else {
    const distPath = path.join(process.cwd(), 'dist');
    app.use(express.static(distPath));
    app.get('*', (req, res) => {
      res.sendFile(path.join(distPath, 'index.html'));
    });
  }

  app.listen(PORT, "0.0.0.0", () => {
    console.log(`Server running on http://localhost:${PORT}`);
  });
}

startServer();
