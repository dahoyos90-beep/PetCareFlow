#!/bin/bash

# ════════════════════════════════════════════════════════════════
# BLOQUE: Configuración y validaciones iniciales
# ════════════════════════════════════════════════════════════════
set -e # Detener el script si algún comando falla

echo "🚀 Iniciando despliegue de PetCareFlow por CLI..."
echo "⚠️  Asegúrate de tener configuradas las variables de entorno."

# ════════════════════════════════════════════════════════════════
# BLOQUE: Pruebas locales (Regla SDD: no desplegar en rojo)
# ════════════════════════════════════════════════════════════════
echo "🧪 Ejecutando pruebas Backend..."
cd backend
mvn test
cd ..

echo "🧪 Ejecutando pruebas Worker..."
cd worker-notificaciones
npx vitest run
cd ..

echo "🧪 Ejecutando pruebas Frontend..."
cd frontend
npm test -- --run
cd ..

# ════════════════════════════════════════════════════════════════
# BLOQUE: Despliegue Backend y Base de Datos (Railway)
# ════════════════════════════════════════════════════════════════
echo "☁️  Desplegando Backend en Railway..."
cd backend
# Nota: Se asume que las variables ya están seteadas con railway variables set
railway up
cd ..

# ════════════════════════════════════════════════════════════════
# BLOQUE: Despliegue Serverless (Cloudflare Worker)
# ════════════════════════════════════════════════════════════════
echo "☁️  Desplegando Worker en Cloudflare..."
cd worker-notificaciones
npx wrangler deploy
cd ..

# ════════════════════════════════════════════════════════════════
# BLOQUE: Despliegue Frontend (Vercel)
# ════════════════════════════════════════════════════════════════
echo "☁️  Desplegando Frontend en Vercel..."
cd frontend
npx vercel --prod
cd ..

echo "✅ Despliegue finalizado. Revisa las URLs en los dashboards."