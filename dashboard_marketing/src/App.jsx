import { useState, useEffect } from 'react'
import { Toaster, toast } from 'sonner'

// ==========================================
// ÍCONOS VECTORIALES (Reemplazan a los emojis)
// ==========================================
const IconDashboard = () => <svg xmlns="http://www.w3.org/2000/svg" width="18" height="18" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2" strokeLinecap="round" strokeLinejoin="round"><rect width="7" height="9" x="3" y="3" rx="1"/><rect width="7" height="5" x="14" y="3" rx="1"/><rect width="7" height="9" x="14" y="12" rx="1"/><rect width="7" height="5" x="3" y="16" rx="1"/></svg>;
const IconMegaphone = () => <svg xmlns="http://www.w3.org/2000/svg" width="18" height="18" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2" strokeLinecap="round" strokeLinejoin="round"><path d="m3 11 18-5v12L3 14v-3z"/><path d="M11.6 16.8a3 3 0 1 1-5.8-1.6"/></svg>;
const IconFolder = () => <svg xmlns="http://www.w3.org/2000/svg" width="18" height="18" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2" strokeLinecap="round" strokeLinejoin="round"><path d="M4 20h16a2 2 0 0 0 2-2V8a2 2 0 0 0-2-2h-7.93a2 2 0 0 1-1.66-.9l-.82-1.2A2 2 0 0 0 7.93 3H4a2 2 0 0 0-2 2v13c0 1.1.9 2 2 2Z"/></svg>;
const IconUpload = () => <svg xmlns="http://www.w3.org/2000/svg" width="24" height="24" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2" strokeLinecap="round" strokeLinejoin="round"><path d="M21 15v4a2 2 0 0 1-2 2H5a2 2 0 0 1-2-2v-4"/><polyline points="17 8 12 3 7 8"/><line x1="12" x2="12" y1="3" y2="15"/></svg>;
const IconSparkles = () => <svg xmlns="http://www.w3.org/2000/svg" width="14" height="14" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2" strokeLinecap="round" strokeLinejoin="round"><path d="m12 3-1.912 5.813a2 2 0 0 1-1.275 1.275L3 12l5.813 1.912a2 2 0 0 1 1.275 1.275L12 21l1.912-5.813a2 2 0 0 1 1.275-1.275L21 12l-5.813-1.912a2 2 0 0 1-1.275-1.275L12 3Z"/></svg>;
const IconImage = () => <svg xmlns="http://www.w3.org/2000/svg" width="18" height="18" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2" strokeLinecap="round" strokeLinejoin="round"><rect width="18" height="18" x="3" y="3" rx="2" ry="2"/><circle cx="9" cy="9" r="2"/><path d="m21 15-3.086-3.086a2 2 0 0 0-2.828 0L6 21"/></svg>;
const IconVideo = () => <svg xmlns="http://www.w3.org/2000/svg" width="18" height="18" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2" strokeLinecap="round" strokeLinejoin="round"><rect width="18" height="18" x="3" y="3" rx="2"/><path d="M7 3v18"/><path d="M3 7.5h4"/><path d="M3 12h18"/><path d="M3 16.5h4"/><path d="M17 3v18"/><path d="M17 7.5h4"/><path d="M17 16.5h4"/></svg>;

function App() {
  const [campaigns, setCampaigns] = useState([])
  const [name, setName] = useState('')
  const [goal, setGoal] = useState('')
  const [selectedDetails, setSelectedDetails] = useState(null)
  
  const [file, setFile] = useState(null)
  const [assetType, setAssetType] = useState('PHOTO')
  const [tags, setTags] = useState('')
  const [isUploading, setIsUploading] = useState(false)

  const fetchCampaigns = async () => {
    try {
      const response = await fetch('http://localhost:8000/campaigns/')
      if (response.ok) {
        const data = await response.json()
        setCampaigns(data)
      }
    } catch (error) {
      toast.error("Error conectando al servidor backend")
    }
  }

  useEffect(() => {
    fetchCampaigns()
  }, [])

  const handleCreate = async (e) => {
    e.preventDefault()
    const promise = fetch(`http://localhost:8000/campaigns/create?name=${encodeURIComponent(name)}&goal=${encodeURIComponent(goal)}`, { method: 'POST' })
    
    toast.promise(promise, {
      loading: 'Inicializando orquestación...',
      success: () => {
        setName(''); setGoal(''); fetchCampaigns();
        return 'Proyecto registrado en el sistema.';
      },
      error: 'Error al registrar el proyecto',
    })
  }

  const viewCampaignDetails = async (id) => {
    try {
      const response = await fetch(`http://localhost:8000/campaigns/${id}/details`)
      if (response.ok) {
        const data = await response.json()
        setSelectedDetails(data)
      }
    } catch (error) {
      toast.error("No se pudieron cargar los datos")
    }
  }

  const handleUploadAsset = async (e) => {
    e.preventDefault()
    if (!file) {
      toast.error("Seleccione un archivo primero");
      return;
    }
    setIsUploading(true)
    
    const formData = new FormData()
    formData.append('file', file)
    formData.append('type', assetType)
    formData.append('tags', tags)

    try {
      const response = await fetch(`http://localhost:8000/campaigns/${selectedDetails.campaign.id}/upload-asset`, {
        method: 'POST',
        body: formData,
      })

      if (response.ok) {
        toast.success("Asset transferido a MinIO exitosamente.")
        setFile(null); setTags(''); setAssetType('PHOTO');
        viewCampaignDetails(selectedDetails.campaign.id)
      }
    } catch (error) {
      toast.error("Fallo de conexión con la Bodega Digital")
    } finally {
      setIsUploading(false)
    }
  }

  const handleGenerateAI = async (camp) => {
    const btn = document.getElementById(`btn-ia-${camp.id}`);
    if(btn) btn.disabled = true;
    toast.info("Ejecutando procesamiento NLP...");
    
    try {
      await fetch(`http://localhost:8000/campaigns/${camp.id}/auto-script`, { method: 'POST' });
      toast.success("Estructura de guion generada.");
      fetchCampaigns();
      if(selectedDetails && selectedDetails.campaign.id === camp.id) {
         viewCampaignDetails(camp.id);
      }
    } catch (error) {
      toast.error("Error en el servicio de IA");
      if(btn) btn.disabled = false;
    }
  }

  // Cálculos rápidos para el Dashboard
  const activeCampaigns = campaigns.filter(c => c.status !== 'DRAFT').length;

  return (
    // CONTENEDOR APP FULL SCREEN
    <div className="flex h-screen w-full bg-[#f1f5f9] font-sans text-[#4d4d4b] overflow-hidden">
      <Toaster position="top-right" richColors toastOptions={{ style: { borderRadius: '8px' } }} />

      {/* SIDEBAR INSTITUCIONAL (Fijo a la izquierda) */}
      <aside className="w-64 bg-[#004e7c] text-white flex-col hidden md:flex shrink-0">
        <div className="h-16 flex items-center px-6 border-b border-white/10">
          <div className="flex items-center gap-2">
            <div className="w-8 h-8 bg-white text-[#004e7c] flex items-center justify-center font-black rounded text-sm tracking-tighter">SM</div>
            <span className="font-bold tracking-wide text-lg">SoftMedia <span className="font-light opacity-80">ERP</span></span>
          </div>
        </div>
        
        <div className="p-4">
          <p className="text-[10px] uppercase tracking-widest font-bold text-white/50 mb-3 px-2">Menú Principal</p>
          <nav className="space-y-1">
            <button onClick={() => setSelectedDetails(null)} className={`w-full flex items-center gap-3 px-3 py-2.5 rounded-md text-sm font-medium transition-colors ${!selectedDetails ? 'bg-white/10 text-white' : 'text-white/70 hover:bg-white/5 hover:text-white'}`}>
              <IconDashboard /> Vista Global
            </button>
            <button className="w-full flex items-center gap-3 px-3 py-2.5 rounded-md text-sm font-medium text-white/70 hover:bg-white/5 hover:text-white transition-colors">
              <IconMegaphone /> Campañas Activas
            </button>
            <button className="w-full flex items-center gap-3 px-3 py-2.5 rounded-md text-sm font-medium text-white/70 hover:bg-white/5 hover:text-white transition-colors">
              <IconFolder /> Repositorio DAM
            </button>
          </nav>
        </div>
        
        <div className="mt-auto p-4 border-t border-white/10">
          <div className="flex items-center gap-3 px-2">
            <div className="w-8 h-8 bg-white/20 rounded flex items-center justify-center font-bold text-xs">JI</div>
            <div>
              <p className="text-xs font-bold">Jimmy Izurieta</p>
              <p className="text-[10px] text-white/60 uppercase tracking-widest">Tech Lead</p>
            </div>
          </div>
        </div>
      </aside>

      {/* ÁREA DE CONTENIDO PRINCIPAL */}
      <div className="flex-1 flex flex-col h-full overflow-hidden">
        
        {/* TOPBAR */}
        <header className="h-16 bg-white border-b border-slate-200 flex items-center justify-between px-6 shrink-0 z-10">
          <h2 className="font-semibold text-sm text-[#4d4d4b] hidden sm:block">Orquestador Audiovisual ULEAM</h2>
          <div className="flex items-center gap-4 ml-auto">
            {/* Indicador de sistema sutil y profesional */}
            <div className="flex items-center gap-2 bg-slate-50 border border-slate-200 px-3 py-1.5 rounded-md">
              <span className="relative flex h-2 w-2">
                <span className="animate-ping absolute inline-flex h-full w-full rounded-full bg-[#ff0000] opacity-60"></span>
                <span className="relative inline-flex rounded-full h-2 w-2 bg-[#ff0000]"></span>
              </span>
              <span className="text-[10px] font-bold text-[#4d4d4b] uppercase tracking-widest">En Línea</span>
            </div>
          </div>
        </header>

        {/* CONTENIDO DINÁMICO (Scrollable) */}
        <main className="flex-1 overflow-y-auto p-6 lg:p-8">
          
          {selectedDetails ? (
            /* =========================================
               VISTA 2: DETALLES DEL PROYECTO
               ========================================= */
            <div className="max-w-6xl mx-auto space-y-6 animate-in fade-in duration-300">
              
              {/* Header de la vista de detalles */}
              <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-4 bg-white p-6 rounded-lg border border-slate-200 shadow-sm">
                <div>
                  <div className="flex items-center gap-3 mb-1">
                    <button onClick={() => setSelectedDetails(null)} className="text-[#004e7c] hover:bg-slate-50 p-1.5 rounded border border-transparent hover:border-slate-200 transition-colors">
                      <svg xmlns="http://www.w3.org/2000/svg" width="18" height="18" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2" strokeLinecap="round" strokeLinejoin="round"><path d="m15 18-6-6 6-6"/></svg>
                    </button>
                    <h2 className="text-2xl font-bold text-[#004e7c]">{selectedDetails.campaign.name}</h2>
                  </div>
                  <p className="text-xs font-mono text-[#4d4d4b]/60 ml-9">UUID: {selectedDetails.campaign.id}</p>
                </div>
                
                <div className="flex items-center gap-3 ml-9 sm:ml-0">
                  <div className="px-3 py-1.5 rounded bg-slate-50 border border-slate-200 text-center">
                    <span className="text-[10px] block uppercase tracking-widest text-[#4d4d4b]/50 font-bold mb-0.5">Estado</span>
                    <span className="text-xs font-bold text-[#004e7c] uppercase tracking-wider">{selectedDetails.campaign.status}</span>
                  </div>
                  <div className="px-3 py-1.5 rounded bg-slate-50 border border-slate-200 text-center">
                    <span className="text-[10px] block uppercase tracking-widest text-[#4d4d4b]/50 font-bold mb-0.5">Objetivo</span>
                    <span className="text-xs font-bold text-[#4d4d4b] uppercase tracking-wider">{selectedDetails.campaign.goal}</span>
                  </div>
                </div>
              </div>

              <div className="grid grid-cols-1 lg:grid-cols-3 gap-6">
                 
                 {/* COLUMNA IZQUIERDA: GUIONES */}
                 <div className="bg-white border border-slate-200 rounded-lg shadow-sm flex flex-col h-max">
                    <div className="p-5 border-b border-slate-100 flex items-center justify-between bg-slate-50/50 rounded-t-lg">
                      <h3 className="font-bold text-[#4d4d4b] flex items-center gap-2"><IconMegaphone /> NLP Scripts</h3>
                      <span className="text-xs font-bold bg-slate-200 text-[#4d4d4b] px-2 py-0.5 rounded">{selectedDetails.scripts.length}</span>
                    </div>
                    
                    <div className="p-5">
                      {selectedDetails.scripts.length === 0 ? (
                        <p className="text-sm text-[#4d4d4b]/50 italic">Estructuras no generadas.</p>
                      ) : (
                        <div className="space-y-4">
                          {selectedDetails.scripts.map(s => (
                            <div key={s.id} className="bg-slate-50 p-4 rounded border border-slate-200">
                              <span className="inline-block bg-[#004e7c]/10 text-[#004e7c] text-[10px] font-bold px-2 py-0.5 rounded uppercase tracking-widest mb-3">V.{s.version}</span>
                              <p className="text-sm text-[#4d4d4b] leading-relaxed whitespace-pre-wrap">{s.content}</p>
                            </div>
                          ))}
                        </div>
                      )}
                    </div>
                 </div>

                 {/* COLUMNA DERECHA: ASSETS (Toma 2 tercios) */}
                 <div className="lg:col-span-2 flex flex-col gap-6">
                    
                    {/* DROPZONE: FORMULARIO DE SUBIDA PROFESIONAL */}
                    <div className="bg-white border border-slate-200 rounded-lg shadow-sm">
                      <div className="p-5 border-b border-slate-100 bg-slate-50/50 rounded-t-lg">
                        <h3 className="font-bold text-[#4d4d4b] flex items-center gap-2"><IconFolder /> Ingesta DAM (MinIO)</h3>
                      </div>
                      
                      <div className="p-5">
                        <form onSubmit={handleUploadAsset} className="flex flex-col gap-4">
                          
                          {/* El input nativo oculto, usamos el label como zona de arrastre */}
                          <label className={`w-full border-2 border-dashed rounded-lg p-6 flex flex-col items-center justify-center cursor-pointer transition-colors ${file ? 'border-[#004e7c] bg-[#004e7c]/5' : 'border-slate-300 hover:border-[#004e7c]/50 hover:bg-slate-50'}`}>
                            <IconUpload />
                            <span className="mt-2 text-sm font-medium text-[#004e7c]">
                              {file ? file.name : "Haz clic o arrastra un archivo multimedia aquí"}
                            </span>
                            <span className="mt-1 text-[10px] uppercase tracking-widest text-[#4d4d4b]/50 font-bold">Max 50MB. Formatos soportados: JPG, PNG, MP4.</span>
                            <input type="file" required accept="image/*,video/*" onChange={(e) => setFile(e.target.files[0])} className="hidden" />
                          </label>

                          <div className="flex flex-col sm:flex-row gap-3 mt-2">
                            <select className="flex-1 bg-slate-50 border border-slate-200 rounded p-2.5 text-sm outline-none focus:border-[#004e7c]" value={assetType} onChange={(e) => setAssetType(e.target.value)}>
                              <option value="PHOTO">Fotografía</option>
                              <option value="VIDEO_RAW">Video Crudo (Raw)</option>
                            </select>
                            <input 
                              type="text" placeholder="Metadatos (Ej: #rector, #campus)" required value={tags} onChange={(e) => setTags(e.target.value)}
                              className="flex-[2] bg-slate-50 border border-slate-200 rounded p-2.5 text-sm outline-none focus:border-[#004e7c]"
                            />
                            <button type="submit" disabled={isUploading || !file} className={`flex-1 font-bold py-2.5 px-4 rounded text-sm transition-colors ${isUploading || !file ? 'bg-slate-200 text-slate-400 cursor-not-allowed' : 'bg-[#004e7c] text-white hover:bg-[#003859]'}`}>
                              {isUploading ? 'Transfiriendo...' : 'Procesar Archivo'}
                            </button>
                          </div>
                        </form>
                      </div>
                    </div>

                    {/* GALERÍA GRID */}
                    <div className="bg-white border border-slate-200 rounded-lg shadow-sm flex-1">
                      <div className="p-5 border-b border-slate-100 bg-slate-50/50 rounded-t-lg flex justify-between items-center">
                        <h3 className="font-bold text-[#4d4d4b]">Archivos Vinculados</h3>
                        <span className="text-xs font-bold bg-slate-200 text-[#4d4d4b] px-2 py-0.5 rounded">{selectedDetails.assets.length}</span>
                      </div>
                      
                      <div className="p-5">
                        {selectedDetails.assets.length === 0 ? (
                          <p className="text-sm text-[#4d4d4b]/50 italic text-center py-8">Repositorio vacío para este proyecto.</p>
                        ) : (
                          <div className="grid grid-cols-2 sm:grid-cols-3 xl:grid-cols-4 gap-4">
                            {selectedDetails.assets.map(a => (
                              <div key={a.id} className="group relative rounded border border-slate-200 bg-slate-50 aspect-square overflow-hidden flex flex-col items-center justify-center">
                                {a.type === 'PHOTO' ? (
                                  <img src={a.file_url} className="w-full h-full object-cover opacity-90 group-hover:opacity-100 transition-opacity" alt="Asset" />
                                ) : (
                                  <div className="flex flex-col items-center gap-2 text-[#4d4d4b]/40">
                                    <IconVideo />
                                    <span className="text-[10px] font-bold uppercase tracking-widest">Video</span>
                                  </div>
                                )}
                                
                                {/* Overlay de metadatos al hacer hover */}
                                <div className="absolute inset-x-0 bottom-0 bg-white/90 backdrop-blur border-t border-slate-200 p-2 transform translate-y-full group-hover:translate-y-0 transition-transform">
                                  <div className="flex items-center gap-1 text-[10px] font-bold text-[#004e7c] uppercase tracking-wider mb-0.5">
                                    {a.type === 'PHOTO' ? <IconImage /> : <IconVideo />} {a.type}
                                  </div>
                                  <p className="text-xs text-[#4d4d4b] truncate">{a.tags}</p>
                                </div>
                              </div>
                            ))}
                          </div>
                        )}
                      </div>
                    </div>

                 </div>
              </div>
            </div>

          ) : (

            /* =========================================
               VISTA 1: DASHBOARD PRINCIPAL (GRID 100% WIDTH)
               ========================================= */
            <div className="max-w-7xl mx-auto space-y-6">
              
              {/* TARJETAS DE MÉTRICAS RÁPIDAS (Visualmente profesionales) */}
              <div className="grid grid-cols-1 sm:grid-cols-3 gap-4">
                 <div className="bg-white p-5 rounded-lg border border-slate-200 shadow-sm flex items-center justify-between">
                    <div>
                      <p className="text-[10px] uppercase tracking-widest text-[#4d4d4b]/60 font-bold mb-1">Proyectos Totales</p>
                      <p className="text-2xl font-black text-[#4d4d4b]">{campaigns.length}</p>
                    </div>
                    <div className="w-10 h-10 rounded-full bg-slate-100 flex items-center justify-center text-[#4d4d4b]"><IconFolder /></div>
                 </div>
                 <div className="bg-white p-5 rounded-lg border border-slate-200 shadow-sm flex items-center justify-between">
                    <div>
                      <p className="text-[10px] uppercase tracking-widest text-[#4d4d4b]/60 font-bold mb-1">En Ejecución</p>
                      <p className="text-2xl font-black text-[#004e7c]">{activeCampaigns}</p>
                    </div>
                    <div className="w-10 h-10 rounded-full bg-[#004e7c]/10 flex items-center justify-center text-[#004e7c]"><IconMegaphone /></div>
                 </div>
                 <div className="bg-white p-5 rounded-lg border border-slate-200 shadow-sm flex items-center justify-between">
                    <div>
                      <p className="text-[10px] uppercase tracking-widest text-[#4d4d4b]/60 font-bold mb-1">Salud del Sistema</p>
                      <p className="text-sm font-bold text-emerald-600 mt-1">Óptimo</p>
                    </div>
                    <div className="w-10 h-10 rounded-full bg-emerald-50 flex items-center justify-center text-emerald-600">
                      <svg xmlns="http://www.w3.org/2000/svg" width="18" height="18" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2" strokeLinecap="round" strokeLinejoin="round"><path d="M22 11.08V12a10 10 0 1 1-5.93-9.14"/><polyline points="22 4 12 14.01 9 11.01"/></svg>
                    </div>
                 </div>
              </div>

              <div className="grid grid-cols-1 lg:grid-cols-3 gap-6 items-start">
                
                {/* FORMULARIO DE NUEVO PROYECTO */}
                <div className="bg-white p-6 rounded-lg shadow-sm border border-slate-200 sticky top-0">
                  <h2 className="text-lg font-bold text-[#004e7c] mb-6 flex items-center gap-2">
                    <svg xmlns="http://www.w3.org/2000/svg" width="18" height="18" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2" strokeLinecap="round" strokeLinejoin="round"><rect width="18" height="18" x="3" y="3" rx="2"/><path d="M8 12h8"/><path d="M12 8v8"/></svg>
                    Registrar Proyecto
                  </h2>
                  <form onSubmit={handleCreate} className="space-y-4">
                    <div>
                      <label className="text-xs font-bold text-[#4d4d4b] block mb-1.5">Identificador</label>
                      <input type="text" required className="w-full bg-slate-50 border border-slate-200 text-[#4d4d4b] rounded p-2.5 text-sm outline-none focus:border-[#004e7c] transition-colors" placeholder="Ej: Admisiones 2026" value={name} onChange={(e) => setName(e.target.value)} />
                    </div>
                    <div>
                      <label className="text-xs font-bold text-[#4d4d4b] block mb-1.5">Objetivo</label>
                      <select className="w-full bg-slate-50 border border-slate-200 text-[#4d4d4b] rounded p-2.5 text-sm outline-none focus:border-[#004e7c] transition-colors" value={goal} onChange={(e) => setGoal(e.target.value)} required>
                        <option value="">Seleccione...</option>
                        <option value="Branding">Branding</option>
                        <option value="Ventas">Ventas / Captación</option>
                      </select>
                    </div>
                    <button type="submit" className="w-full mt-2 bg-[#004e7c] text-white font-bold py-2.5 rounded hover:bg-[#003859] transition-colors text-sm flex items-center justify-center gap-2">
                      Iniciar Workflow
                    </button>
                  </form>
                </div>

                {/* TABLA/LISTA DEL PIPELINE (Usando todo el ancho restante) */}
                <div className="lg:col-span-2 bg-white rounded-lg shadow-sm border border-slate-200 overflow-hidden">
                  <div className="p-5 border-b border-slate-100 bg-slate-50/50 flex items-center justify-between">
                    <h2 className="text-lg font-bold text-[#4d4d4b]">Pipeline de Orquestación</h2>
                  </div>
                  
                  {campaigns.length === 0 ? (
                     <div className="p-12 text-center">
                        <p className="text-[#4d4d4b]/50 text-sm">No existen proyectos en la base de datos.</p>
                     </div>
                  ) : (
                    <div className="divide-y divide-slate-100">
                      {campaigns.map((camp) => (
                        <div key={camp.id} className="p-5 flex flex-col sm:flex-row justify-between items-start sm:items-center gap-4 hover:bg-slate-50/80 transition-colors">
                          <div className="flex flex-col">
                            <h3 className="font-bold text-[#004e7c] text-base">{camp.name}</h3>
                            <div className="flex gap-3 mt-1 items-center">
                              <span className="text-[10px] font-mono text-[#4d4d4b]/60">ID: {camp.id.substring(0,8)}</span>
                              <span className="text-[10px] font-bold uppercase tracking-widest text-[#4d4d4b]">{camp.goal}</span>
                            </div>
                          </div>
                          
                          <div className="flex items-center gap-3 w-full sm:w-auto mt-2 sm:mt-0">
                            <div className={`px-2.5 py-1 rounded text-[10px] font-bold uppercase tracking-widest border ${camp.status === 'DRAFT' ? 'bg-slate-100 text-[#4d4d4b] border-slate-200' : 'bg-[#004e7c]/10 text-[#004e7c] border-[#004e7c]/20'}`}>
                              {camp.status}
                            </div>
                            
                            {camp.status === 'DRAFT' && (
                              <button onClick={() => handleGenerateAI(camp)} id={`btn-ia-${camp.id}`} className="flex items-center gap-1.5 px-3 py-1.5 bg-white text-[#004e7c] font-bold text-xs rounded border border-[#004e7c]/30 hover:bg-[#004e7c] hover:text-white transition-colors">
                                <IconSparkles /> NLP
                              </button>
                            )}
                            
                            <button onClick={() => viewCampaignDetails(camp.id)} className="px-4 py-1.5 bg-white text-[#4d4d4b] border border-slate-300 text-xs font-bold rounded hover:bg-slate-100 transition-colors">
                              Inspeccionar
                            </button>
                          </div>
                        </div>
                      ))}
                    </div>
                  )}
                </div>
              </div>
            </div>
          )}
        </main>
      </div>
    </div>
  )
}

export default App