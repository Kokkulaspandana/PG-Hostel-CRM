import { defineConfig } from 'vite'
import react from '@vitejs/plugin-react'
export default defineConfig({ plugins:[react()], base:'/PG-Hostel-CRM/', build:{ outDir:'docs', assetsInlineLimit:10000000 } })
