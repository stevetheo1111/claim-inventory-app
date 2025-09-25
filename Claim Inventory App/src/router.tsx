import React, { useMemo } from 'react'
import Admin from './views/Admin'
import Client from './views/Client'
export default function Router(){ const isClient = useMemo(()=> location.pathname.startsWith('/client'),[]); return isClient? <Client/> : <Admin/> }
