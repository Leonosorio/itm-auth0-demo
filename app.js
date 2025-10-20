import 'dotenv/config';
import express from 'express';
import path from 'path';
import { fileURLToPath } from 'url';
import eoc from 'express-openid-connect';
const { auth, requiresAuth } = eoc;
import axios from 'axios';
import ejsLayouts from 'express-ejs-layouts';

const __filename = fileURLToPath(import.meta.url);
const __dirname = path.dirname(__filename);

const app = express();
const PORT = process.env.PORT || 3000;

// View engine
app.set('views', path.join(__dirname, 'views'));
app.set('view engine', 'ejs');
app.use(ejsLayouts);
app.set('layout', 'layout'); // usa views/layout.ejs como layout por defecto

// Static & forms
app.use(express.static(path.join(__dirname, 'public')));
app.use(express.urlencoded({ extended: true }));

// Auth0 web app config
const baseURL = process.env.BASE_URL || `http://localhost:${PORT}`;
app.use(
  auth({
    authRequired: false,
    baseURL,
    issuerBaseURL: process.env.AUTH0_ISSUER_BASE_URL,
    clientID: process.env.AUTH0_CLIENT_ID,
    secret: process.env.SESSION_SECRET
  })
);

// Helper to get a Management API token (simple in-memory cache)
let mgmtTokenCache = { token: null, exp: 0 };
async function getManagementToken() {
  const now = Math.floor(Date.now() / 1000);
  if (mgmtTokenCache.token && mgmtTokenCache.exp - 30 > now) {
    return mgmtTokenCache.token;
  }
  const resp = await axios.post(`https://${process.env.AUTH0_DOMAIN}/oauth/token`, {
    client_id: process.env.AUTH0_MGMT_CLIENT_ID,
    client_secret: process.env.AUTH0_MGMT_CLIENT_SECRET,
    audience: process.env.AUTH0_AUDIENCE,
    grant_type: 'client_credentials'
  });
  const token = resp.data.access_token;
  const expiresIn = resp.data.expires_in || 3600;
  mgmtTokenCache = { token, exp: now + expiresIn };
  return token;
}

// Routes
app.get('/', (req, res) => {
  res.render('index', { user: req.oidc.user || null });
});

app.get('/profile', requiresAuth(), (req, res) => {
  res.render('profile', { user: req.oidc.user });
});

// Account form - prefill from user_metadata
app.get('/account', requiresAuth(), async (req, res, next) => {
  try {
    const user = req.oidc.user;
    // user contains user_metadata only if you've added it to ID Token. We'll fetch authoritative data from Management API.
    const token = await getManagementToken();
    const userId = user.sub;
    const resp = await axios.get(`https://${process.env.AUTH0_DOMAIN}/api/v2/users/${encodeURIComponent(userId)}`, {
      headers: { Authorization: `Bearer ${token}` }
    });
    const md = resp.data.user_metadata || {};
    res.render('account', {
      user,
      metadata: {
        tipo_documento: md.tipo_documento || '',
        numero_documento: md.numero_documento || '',
        direccion: md.direccion || '',
        telefono: md.telefono || ''
      },
      message: null,
      error: null
    });
  } catch (err) {
    next(err);
  }
});

app.post('/account', requiresAuth(), async (req, res, next) => {
  try {
    const { tipo_documento, numero_documento, direccion, telefono } = req.body;
    const token = await getManagementToken();
    const userId = req.oidc.user.sub;
    await axios.patch(
      `https://${process.env.AUTH0_DOMAIN}/api/v2/users/${encodeURIComponent(userId)}`,
      {
        user_metadata: {
          tipo_documento,
          numero_documento,
          direccion,
          telefono
        }
      },
      {
        headers: {
          Authorization: `Bearer ${token}`,
          'Content-Type': 'application/json'
        }
      }
    );
    // Re-fetch to show fresh values
    const resp = await axios.get(`https://${process.env.AUTH0_DOMAIN}/api/v2/users/${encodeURIComponent(userId)}`, {
      headers: { Authorization: `Bearer ${token}` }
    });
    const md = resp.data.user_metadata || {};
    res.render('account', {
      user: req.oidc.user,
      metadata: {
        tipo_documento: md.tipo_documento || '',
        numero_documento: md.numero_documento || '',
        direccion: md.direccion || '',
        telefono: md.telefono || ''
      },
      message: 'Datos guardados correctamente.',
      error: null
    });
  } catch (err) {
    res.status(500);
    res.render('account', {
      user: req.oidc.user,
      metadata: {
        tipo_documento: req.body.tipo_documento || '',
        numero_documento: req.body.numero_documento || '',
        direccion: req.body.direccion || '',
        telefono: req.body.telefono || ''
      },
      message: null,
      error: 'Ocurrió un error al guardar. Revisa las credenciales del Management API y permisos.'
    });
  }
});

// Basic error handler
app.use((err, req, res, next) => {
  console.error(err);
  res.status(500).render('error', { error: err });
});

app.listen(PORT, () => {
  console.log(`✅ App running on ${baseURL}`);
});
