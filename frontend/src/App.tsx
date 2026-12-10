import React, { useState, useEffect } from 'react';

const API_BASE = import.meta.env.VITE_API_URL || 'http://127.0.0.1:8000';

export default function App() {
  const [userName, setUserName] = useState<string>(() => localStorage.getItem('workspace_user_name') || '');
  const [nameInput, setNameInput] = useState<string>('');
  const [showNameModal, setShowNameModal] = useState<boolean>(() => !localStorage.getItem('workspace_user_name'));

  const [activeTab, setActiveTab] = useState('overview');

  // AI Chat state
  const [messages, setMessages] = useState(() => {
    const savedName = localStorage.getItem('workspace_user_name') || 'there';
    return [
      {
        sender: 'ai',
        text: `Hello ${savedName}! I am your AI Workspace Assistant. How can I help you today?`,
      },
    ];
  });
  const [input, setInput] = useState('');
  const [chatLoading, setChatLoading] = useState(false);

  // PDF state
  const [aiProvider, setAiProvider] = useState(() => localStorage.getItem('ai_provider') || 'default');
  const [customApiKey, setCustomApiKey] = useState(() => localStorage.getItem('custom_api_key') || '');
  const [customModel, setCustomModel] = useState(() => localStorage.getItem('custom_model') || '');
  const [customBaseUrl, setCustomBaseUrl] = useState(() => localStorage.getItem('custom_base_url') || '');
  const [copiedKey, setCopiedKey] = useState(""); const copyText = (k: string, txt: string) => { navigator.clipboard.writeText(txt); setCopiedKey(k); setTimeout(() => setCopiedKey(""), 1800); };
  const [pdfResult, setPdfResult] = useState<any>(null);
  const [pdfLoading, setPdfLoading] = useState(false);

  // Code Assistant state
  const [codeInput, setCodeInput] = useState('');
  const [codeReply, setCodeReply] = useState('');
  const [codeLoading, setCodeLoading] = useState(false);

  // Data Analytics state
  const [csvQ, setCsvQ] = useState('');
  const [csvAns, setCsvAns] = useState('');
  const [csvAsking, setCsvAsking] = useState(false);
  const askCsv = async (qText: string) => { if (!qText.trim() || !csvResult) return; setCsvAsking(true); setCsvQ(qText); try { const r = await fetch(`${API_BASE}/api/chat`, { method: 'POST', headers: { 'Content-Type': 'application/json' }, body: JSON.stringify({ provider: aiProvider, api_key: customApiKey, model_name: customModel, base_url: customBaseUrl, message: 'You are a Data Scientist analyzing this uploaded CSV dataset. Reply 100% in English if the User Request is in English, and in Hinglish ONLY if the User Request is in Hinglish. Context: ' + (csvResult.dataset_context || JSON.stringify(csvResult.stats)) + '\n\nUser Request: ' + qText, mode: 'analytics' }) }); const d = await r.json(); setCsvAns(d.reply || 'No response'); } catch { setCsvAns('Error querying dataset.'); } setCsvAsking(false); };
  const [csvResult, setCsvResult] = useState<any>(null);
  const [csvLoading, setCsvLoading] = useState(false);

  // Study Manager state
  const [tasks, setTasks] = useState([
    { id: 1, title: 'Python FastAPI Backend Setup', done: true },
    { id: 2, title: 'Real Gemini AI API Integration', done: true },
    { id: 3, title: 'Data Analytics Charts & AI Insights', done: true },
    { id: 4, title: 'Multi-User Android APK Deployment', done: false },
  ]);
  const [newTask, setNewTask] = useState('');

  useEffect(() => {
    if (userName) {
      localStorage.setItem('workspace_user_name', userName);
    }
  }, [userName]);

  const handleSaveName = () => {
    const trimmed = nameInput.trim();
    if (!trimmed) return;
    setUserName(trimmed);
    setShowNameModal(false);
    setMessages([
      {
        sender: 'ai',
        text: `Hello ${trimmed}! I am your AI Workspace Assistant. How can I help you today?`,
      },
    ]);
  };

  const openChangeName = () => {
    setNameInput(userName);
    setShowNameModal(true);
  };

  const sendMessage = async () => {
    if (!input.trim()) return;
    const userMsg = input;
    setMessages((prev) => [...prev, { sender: 'user', text: userMsg }]);
    setInput('');
    setChatLoading(true);
    try {
      const res = await fetch(`${API_BASE}/api/chat`, {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({ provider: aiProvider, api_key: customApiKey, model_name: customModel, base_url: customBaseUrl, message: userMsg, mode: 'chat' }),
      });
      const data = await res.json();
      setMessages((prev) => [...prev, { sender: 'ai', text: data.reply }]);
    } catch {
      setMessages((prev) => [...prev, { sender: 'ai', text: 'Error: Backend server se connection nahi ho paya.' }]);
    }
    setChatLoading(false);
  };

  const handlePdfUpload = async (e: React.ChangeEvent<HTMLInputElement>) => {
    const file = e.target.files?.[0];
    if (!file) return;
    setPdfLoading(true);
    const formData = new FormData();
    formData.append('file', file);
    try {
      const res = await fetch(`${API_BASE}/api/pdf`, { method: 'POST', body: formData });
      const data = await res.json();
      setPdfResult(data);
    } catch {
      alert('PDF upload failed. Check backend server.');
    }
    setPdfLoading(false);
  };

  const analyzeCode = async () => {
    if (!codeInput.trim()) return;
    setCodeLoading(true);
    try {
      const res = await fetch(`${API_BASE}/api/chat`, {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({ provider: aiProvider, api_key: customApiKey, model_name: customModel, base_url: customBaseUrl, message: codeInput, mode: 'code' }),
      });
      const data = await res.json();
      setCodeReply(data.reply);
    } catch {
      setCodeReply('Error: Backend se connection nahi ho paya.');
    }
    setCodeLoading(false);
  };

  const handleCsvUpload = async (e: React.ChangeEvent<HTMLInputElement>) => {
    const file = e.target.files?.[0];
    if (!file) return;
    setCsvLoading(true);
    const formData = new FormData();
    formData.append('file', file);
    try {
      const res = await fetch(`${API_BASE}/api/analytics`, { method: 'POST', body: formData });
      const data = await res.json();
      setCsvResult(data);
    } catch {
      alert('CSV upload failed. Check backend server.');
    }
    setCsvLoading(false);
  };

  const navItems = [
    { id: 'overview', label: 'Overview' },
    { id: 'chat', label: 'AI Assistant' },
    { id: 'pdf', label: 'PDF Intelligence' },
    { id: 'study', label: 'Study Manager' },
    { id: 'code', label: 'Code Assistant' },
    { id: 'analytics', label: 'Data Analytics' },
  ];

  const maxChartVal = csvResult?.chart_data?.length
    ? Math.max(...csvResult.chart_data.map((d: any) => Number(d.value) || 0), 1)
    : 1;

  if (showNameModal) {
    return (
      <div style={{ minHeight: '100vh', width: '100%', backgroundColor: '#0b0f19', display: 'flex', alignItems: 'center', justifyContent: 'center', padding: '20px', fontFamily: 'system-ui, sans-serif' }}>
        <div style={{ backgroundColor: '#111827', border: '1px solid #374151', borderRadius: '14px', padding: '28px', width: '100%', maxWidth: '400px', textAlign: 'center' }}>
            <div style={{ fontSize: '32px', marginBottom: '8px' }}>🚀</div>
            <h2 style={{ fontSize: '20px', fontWeight: 'bold', color: '#f8fafc', marginBottom: '6px' }}>Welcome to AI Workspace</h2>
            <p style={{ fontSize: '13px', color: '#9ca3af', marginBottom: '18px' }}>Enter your name to personalize your AI workspace:</p>
            <input
              type="text"
              value={nameInput}
              onChange={(e) => setNameInput(e.target.value)}
              onKeyDown={(e) => e.key === 'Enter' && handleSaveName()}
              placeholder="Enter your name..."
              autoFocus
              style={{ width: '100%', boxSizing: 'border-box', padding: '12px', borderRadius: '8px', border: '1px solid #4f46e5', backgroundColor: '#0b0f19', color: '#fff', fontSize: '15px', marginBottom: '14px' }}
            />
            <button
              onClick={handleSaveName}
              style={{ width: '100%', padding: '12px', borderRadius: '8px', border: 'none', backgroundColor: '#4f46e5', color: '#fff', fontWeight: '600', fontSize: '15px', cursor: 'pointer' }}
            >
              Start Workspace
            </button>
          </div>
      </div>
    );
  }

  return (
    <div style={{ display: 'flex', flexWrap: 'wrap', minHeight: '100vh', backgroundColor: '#0b0f19', color: '#f8fafc', fontFamily: 'sans-serif' }}>
      {/* Dynamic User Name Modal */}
      {/* Sidebar */}
      <aside style={{ width: '250px', flexShrink: 0, backgroundColor: '#111827', borderRight: '1px solid #1f2937', padding: '20px', display: 'flex', flexDirection: 'column', justifyContent: 'space-between' }}>
        <div>
          <h2 style={{ fontSize: '18px', fontWeight: 'bold', color: '#818cf8', marginBottom: '4px' }}>My AI Workspace</h2>
          <p style={{ fontSize: '12px', color: '#9ca3af', marginBottom: '24px' }}>Full-Stack AI Platform</p>
          <nav style={{ display: 'flex', flexDirection: 'column', gap: '8px' }}>
            {navItems.map((item) => (
              <button
                key={item.id}
                onClick={() => setActiveTab(item.id)}
                style={{
                  textAlign: 'left',
                  padding: '10px 14px',
                  borderRadius: '8px',
                  border: 'none',
                  cursor: 'pointer',
                  display: 'flex',
                  justifyContent: 'space-between',
                  alignItems: 'center',
                  backgroundColor: activeTab === item.id ? '#4f46e5' : 'transparent',
                  color: activeTab === item.id ? '#fff' : '#cbd5e1',
                  fontWeight: activeTab === item.id ? '600' : '400',
                }}
              >
                {item.label}
              </button>
            ))}
          </nav>
        </div>

        <div style={{ borderTop: '1px solid #1f2937', paddingTop: '14px', marginTop: '20px' }}>
          <div style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'center' }}>
            <div style={{ fontSize: '14px', fontWeight: '600' }}>{userName || 'Guest User'}</div>
            <button
              onClick={openChangeName}
              style={{ fontSize: '11px', padding: '3px 8px', borderRadius: '6px', border: '1px solid #374151', backgroundColor: '#1f2937', color: '#cbd5e1', cursor: 'pointer' }}
            >
              Change
            </button>
          </div>
          <div style={{ fontSize: '12px', color: '#34d399', marginTop: '4px' }}>● Gemini AI Connected</div><details style={{marginTop:'12px',backgroundColor:'#111827',borderRadius:'10px',border:'1px solid #374151',padding:'9px 12px',cursor:'pointer'}}><summary style={{fontSize:'12px',fontWeight:'600',color:'#818cf8',display:'flex',alignItems:'center',justifyContent:'space-between'}}><span>⬇️ Download Apps</span><span style={{fontSize:'10px',color:'#9ca3af'}}>▼</span></summary><div style={{marginTop:'10px',display:'flex',flexDirection:'column',gap:'7px'}}><a href="https://drive.google.com/uc?export=download&id=1BJR2viKvqTB_iNdm_mi_YpwDvqGd7leq" target="_blank" rel="noreferrer" style={{display:'block',textAlign:'center',padding:'8px 10px',borderRadius:'7px',backgroundColor:'#4f46e5',color:'#ffffff',textDecoration:'none',fontSize:'12px',fontWeight:'600'}}>🪟 Windows (.exe)</a><a href="https://drive.google.com/uc?export=download&id=12xN0W3XbSLhWH5DgMPWmNHQvFk_z28FX" target="_blank" rel="noreferrer" style={{display:'block',textAlign:'center',padding:'8px 10px',borderRadius:'7px',backgroundColor:'#1f2937',color:'#f3f4f6',textDecoration:'none',fontSize:'12px',fontWeight:'600',border:'1px solid #374151'}}>📱 Android (.apk)</a></div></details>
<div style={{marginTop:'8px',backgroundColor:'#111827',borderRadius:'10px',border:'1px solid #374151',padding:'9px 12px'}}>
  <div style={{fontSize:'11px',fontWeight:'600',color:'#9ca3af',marginBottom:'6px',display:'flex',justifyContent:'space-between'}}>
    <span>AI API (BYOK)</span>
    <span style={{color: aiProvider === 'default' ? '#34d399' : '#f59e0b'}}>{aiProvider === 'default' ? 'Built-in' : aiProvider.toUpperCase()}</span>
  </div>
  <select
    value={aiProvider}
    onChange={(e) => { setAiProvider(e.target.value); localStorage.setItem('ai_provider', e.target.value); }}
    style={{width:'100%',padding:'6px 8px',fontSize:'12px',borderRadius:'6px',border:'1px solid #334155',backgroundColor:'#1e293b',color:'#f3f4f6',outline:'none'}}
  >
    <option value="default">Default (Built-in Gemini)</option>
    <option value="openai">OpenAI (GPT)</option>
    <option value="claude">Anthropic (Claude)</option>
    <option value="groq">Groq (Llama / Mixtral)</option>
    <option value="openrouter">OpenRouter</option>
    <option value="custom">Custom Endpoint (Any API)</option>
  </select>
  {aiProvider !== 'default' && (
    <>
      <input
        type="password"
        placeholder="Paste API Key (sk-...)"
        value={customApiKey}
        onChange={(e) => { setCustomApiKey(e.target.value); localStorage.setItem('custom_api_key', e.target.value); }}
        style={{marginTop:'6px',width:'100%',boxSizing:'border-box',padding:'6px 8px',fontSize:'11.5px',borderRadius:'6px',border:'1px solid #475569',backgroundColor:'#0f172a',color:'#f8fafc',outline:'none'}}
      />
      <input
        type="text"
        placeholder="Model (optional, e.g. gpt-4o)"
        value={customModel}
        onChange={(e) => { setCustomModel(e.target.value); localStorage.setItem('custom_model', e.target.value); }}
        style={{marginTop:'6px',width:'100%',boxSizing:'border-box',padding:'6px 8px',fontSize:'11.5px',borderRadius:'6px',border:'1px solid #475569',backgroundColor:'#0f172a',color:'#f8fafc',outline:'none'}}
      />
      {aiProvider === 'custom' && (
        <input
          type="text"
          placeholder="Base URL (https://.../v1/chat/completions)"
          value={customBaseUrl}
          onChange={(e) => { setCustomBaseUrl(e.target.value); localStorage.setItem('custom_base_url', e.target.value); }}
          style={{marginTop:'6px',width:'100%',boxSizing:'border-box',padding:'6px 8px',fontSize:'11.5px',borderRadius:'6px',border:'1px solid #475569',backgroundColor:'#0f172a',color:'#f8fafc',outline:'none'}}
        />
      )}
    </>
  )}
</div>
<details style={{marginTop:'8px',backgroundColor:'#111827',borderRadius:'10px',border:'1px solid #374151',padding:'9px 12px',cursor:'pointer'}}>
  <summary style={{fontSize:'12px',fontWeight:'600',color:'#818cf8',display:'flex',alignItems:'center',justifyContent:'space-between'}}>
    <span>System Architecture</span><span style={{fontSize:'10px',color:'#9ca3af'}}>▾</span>
  </summary>
  <div style={{marginTop:'8px',display:'flex',flexDirection:'column',gap:'5px',fontSize:'11px',color:'#cbd5e1',lineHeight:'1.4'}}>
    <div style={{padding:'5px 8px',backgroundColor:'#1e293b',borderRadius:'6px',border:'1px solid #334155'}}>1. React + TS UI (Vercel)</div>
    <div style={{padding:'5px 8px',backgroundColor:'#1e293b',borderRadius:'6px',border:'1px solid #334155'}}>2. Python FastAPI (Render)</div>
    <div style={{padding:'5px 8px',backgroundColor:'#1e293b',borderRadius:'6px',border:'1px solid #334155'}}>3. Stats Engine + Gemini OCR</div>
  </div>
</details>
        </div>
      </aside>

      {/* Main Content */}
      <main style={{ flex: 1, minWidth: '300px', padding: '24px', overflowY: 'auto' }}>
        {activeTab === 'overview' && (
          <div>
            <h1 style={{ fontSize: '26px', fontWeight: 'bold', marginBottom: '8px' }}>Welcome back, {userName || 'User'}</h1>
            <p style={{ color: '#9ca3af', marginBottom: '24px' }}>Your personal AI command center is ready for smart workflows, coding, and productivity.</p>
            <div style={{ display: 'grid', gridTemplateColumns: 'repeat(auto-fit, minmax(230px, 1fr))', gap: '18px', marginBottom: '24px' }}>{[{id:'chat',icon:'🤖',title:'AI Assistant',desc:'Chat, brainstorm, and solve complex queries instantly.'},{id:'pdf',icon:'📄',title:'PDF Intelligence',desc:'Upload documents to summarize and extract key insights.'},{id:'study',icon:'📚',title:'Study Manager',desc:'Organize notes, topics, and daily learning goals.'},{id:'code',icon:'💻',title:'Code Assistant',desc:'Write, debug, and optimize code across languages.'},{id:'analytics',icon:'📊',title:'Data Analytics',desc:'Upload datasets and visualize trends automatically.'}].map((tool)=>(<div key={tool.id} onClick={()=>setActiveTab(tool.id)} onMouseEnter={(e)=>{e.currentTarget.style.borderColor='#6366f1';e.currentTarget.style.transform='translateY(-3px)';e.currentTarget.style.boxShadow='0 8px 24px rgba(99,102,241,0.18)';}} onMouseLeave={(e)=>{e.currentTarget.style.borderColor='#1f2937';e.currentTarget.style.transform='translateY(0)';e.currentTarget.style.boxShadow='none';}} style={{backgroundColor:'#111827',padding:'22px',borderRadius:'14px',border:'1px solid #1f2937',cursor:'pointer',transition:'all 0.2s ease',display:'flex',flexDirection:'column',justifyContent:'space-between'}}><div><div style={{fontSize:'26px',marginBottom:'10px'}}>{tool.icon}</div><div style={{fontSize:'17px',fontWeight:'bold',color:'#f3f4f6',marginBottom:'6px'}}>{tool.title}</div><div style={{fontSize:'13px',color:'#9ca3af',lineHeight:'1.5',marginBottom:'14px'}}>{tool.desc}</div></div><div style={{fontSize:'13px',fontWeight:'600',color:'#818cf8'}}>Launch →</div></div>))}</div><details style={{display:'inline-block',backgroundColor:'#111827',padding:'10px 16px',borderRadius:'12px',border:'1px solid #374151',cursor:'pointer'}}><summary style={{fontSize:'13px',fontWeight:'600',color:'#f3f4f6',display:'flex',alignItems:'center',gap:'10px'}}><span>⬇️ Download App (Windows / Android)</span><span style={{fontSize:'11px',color:'#818cf8'}}>▼</span></summary><div style={{marginTop:'12px',display:'flex',flexWrap:'wrap',gap:'10px'}}><a href="https://drive.google.com/uc?export=download&id=1BJR2viKvqTB_iNdm_mi_YpwDvqGd7leq" target="_blank" rel="noreferrer" style={{padding:'8px 14px',borderRadius:'8px',backgroundColor:'#4f46e5',color:'#ffffff',textDecoration:'none',fontSize:'12px',fontWeight:'600'}}>🪟 Windows (.exe)</a><a href="https://drive.google.com/uc?export=download&id=12xN0W3XbSLhWH5DgMPWmNHQvFk_z28FX" target="_blank" rel="noreferrer" style={{padding:'8px 14px',borderRadius:'8px',backgroundColor:'#1f2937',color:'#f3f4f6',textDecoration:'none',fontSize:'12px',fontWeight:'600',border:'1px solid #374151'}}>📱 Android (.apk)</a></div></details>
            </div>
        )}

        {activeTab === 'chat' && (
          <div style={{ maxWidth: '800px' }}>
            <h2 style={{ fontSize: '22px', fontWeight: 'bold', marginBottom: '16px' }}>AI Assistant (Gemini Live)</h2>
            <div style={{ backgroundColor: '#111827', border: '1px solid #1f2937', borderRadius: '12px', padding: '16px', height: '420px', overflowY: 'auto', display: 'flex', flexDirection: 'column', gap: '12px', marginBottom: '12px' }}>
              {messages.map((m, idx) => (
                <div
                  key={idx}
                  style={{
                    alignSelf: m.sender === 'user' ? 'flex-end' : 'flex-start',
                    backgroundColor: m.sender === 'user' ? '#4f46e5' : '#1e293b',
                    padding: '12px 16px',
                    borderRadius: '10px',
                    maxWidth: '80%',
                    whiteSpace: 'pre-wrap',
                    lineHeight: '1.5',
                    fontSize: '14px',
                  }}
                >
                  {m.text}
                </div>
              ))}
              {chatLoading && <div style={{ color: '#9ca3af', fontSize: '14px' }}>Gemini AI is thinking...</div>}
            </div>
            <div style={{ display: 'flex', gap: '8px' }}>
              <input
                value={input}
                onChange={(e) => setInput(e.target.value)}
                onKeyDown={(e) => e.key === 'Enter' && sendMessage()}
                placeholder="Ask anything..."
                style={{ flex: 1, padding: '12px', borderRadius: '8px', border: '1px solid #374151', backgroundColor: '#111827', color: '#fff' }}
              />
              <button onClick={sendMessage} style={{ padding: '12px 20px', borderRadius: '8px', border: 'none', backgroundColor: '#4f46e5', color: '#fff', fontWeight: '600', cursor: 'pointer' }}>
                Send
              </button>
            </div>
          </div>
        )}

        {activeTab === 'pdf' && (
          <div style={{ maxWidth: '800px' }}>
            <h2 style={{ fontSize: '22px', fontWeight: 'bold', marginBottom: '12px' }}>PDF Intelligence</h2>
            <p style={{ color: '#9ca3af', marginBottom: '16px' }}>Upload any PDF document to extract key points and an instant summary.</p>
            <input type="file" accept=".pdf" onChange={handlePdfUpload} style={{ marginBottom: '20px' }} />
            {pdfLoading && <p style={{ color: '#818cf8' }}>Processing and summarizing PDF...</p>}
            {pdfResult && (
              <div style={{ backgroundColor: '#111827', border: '1px solid #1f2937', borderRadius: '12px', padding: '20px' }}>
                <p><strong>File:</strong> {pdfResult.filename} | <strong>Total Pages:</strong> {pdfResult.pages}</p>
                <div style={{ marginTop: '12px', padding: '14px', backgroundColor: '#0b0f19', borderRadius: '8px', whiteSpace: 'pre-wrap', lineHeight: '1.6', fontSize: '14px', color: '#cbd5e1' }}>
                  <div style={{display:"flex",justifyContent:"flex-end",marginBottom:"8px"}}><button onClick={() => copyText("pdf", pdfResult.preview)} style={{padding:"4px 10px",fontSize:"12px",borderRadius:"6px",border:"1px solid #334155",backgroundColor:"#1e293b",color:"#e2e8f0",cursor:"pointer"}}>{copiedKey === "pdf" ? "Copied!" : "Copy Output"}</button></div>{pdfResult.preview}
                </div>
              </div>
            )}
          </div>
        )}

        {activeTab === 'study' && (
          <div style={{ maxWidth: '650px' }}>
            <h2 style={{ fontSize: '22px', fontWeight: 'bold', marginBottom: '16px' }}>Study & Project Manager</h2>
            <div style={{ display: 'flex', gap: '8px', marginBottom: '16px' }}>
              <input
                value={newTask}
                onChange={(e) => setNewTask(e.target.value)}
                onKeyDown={(e) => {
                  if (e.key === 'Enter' && newTask.trim()) {
                    setTasks([...tasks, { id: Date.now(), title: newTask, done: false }]);
                    setNewTask('');
                  }
                }}
                placeholder="Add a new study task..."
                style={{ flex: 1, padding: '10px', borderRadius: '8px', border: '1px solid #374151', backgroundColor: '#111827', color: '#fff' }}
              />
              <button
                onClick={() => {
                  if (!newTask.trim()) return;
                  setTasks([...tasks, { id: Date.now(), title: newTask, done: false }]);
                  setNewTask('');
                }}
                style={{ padding: '10px 18px', borderRadius: '8px', border: 'none', backgroundColor: '#4f46e5', color: '#fff', cursor: 'pointer' }}
              >
                Add
              </button>
            </div>
            {tasks.map((t) => (
              <div
                key={t.id}
                onClick={() => setTasks(tasks.map((item) => (item.id === t.id ? { ...item, done: !item.done } : item)))}
                style={{ padding: '12px', backgroundColor: '#111827', border: '1px solid #1f2937', borderRadius: '8px', marginBottom: '8px', cursor: 'pointer', display: 'flex', justifyContent: 'space-between', alignItems: 'center', textDecoration: t.done ? 'line-through' : 'none', color: t.done ? '#6b7280' : '#f8fafc' }}
              >
                <span>{t.done ? '✅ ' : '⬜ '} {t.title}</span>
                <button
                  onClick={(e) => {
                    e.stopPropagation();
                    setTasks(tasks.filter((item) => item.id !== t.id));
                  }}
                  style={{ backgroundColor: '#ef4444', color: 'white', border: 'none', borderRadius: '6px', padding: '4px 10px', cursor: 'pointer', fontSize: '12px' }}
                >
                  Delete
                </button>
              </div>
            ))}
          </div>
        )}

        {activeTab === 'code' && (
          <div style={{ maxWidth: '800px' }}>
            <h2 style={{ fontSize: '22px', fontWeight: 'bold', marginBottom: '12px' }}>Code Assistant</h2>
            <textarea
              rows={7}
              value={codeInput}
              onChange={(e) => setCodeInput(e.target.value)}
              placeholder="Paste your Python, C++, or SQL code here..."
              style={{ width: '100%', boxSizing: 'border-box', padding: '12px', borderRadius: '8px', border: '1px solid #374151', backgroundColor: '#111827', color: '#fff', fontFamily: 'monospace', marginBottom: '12px' }}
            />
            <button onClick={analyzeCode} style={{ padding: '10px 20px', borderRadius: '8px', border: 'none', backgroundColor: '#4f46e5', color: '#fff', fontWeight: '600', cursor: 'pointer' }}>
              {codeLoading ? 'Analyzing...' : 'Analyze Code'}
            </button>
            {codeReply && (
              <div style={{ marginTop: '16px', padding: '16px', backgroundColor: '#111827', border: '1px solid #1f2937', borderRadius: '8px', whiteSpace: 'pre-wrap', lineHeight: '1.6', fontSize: '14px' }}>
                {codeReply}
              </div>
            )}
          </div>
        )}

        {activeTab === 'analytics' && (
          <div style={{ maxWidth: '950px' }}>
            <h2 style={{ fontSize: '22px', fontWeight: 'bold', marginBottom: '12px' }}>Data Analytics & AI Insights</h2>
            <p style={{ color: '#9ca3af', marginBottom: '16px' }}>Koi bhi `.csv` dataset upload karein—automatic summary statistics, visual chart, aur Gemini AI insights dekhein.</p>
            <input type="file" accept=".csv" onChange={handleCsvUpload} style={{ marginBottom: '20px' }} />
            {csvLoading && <p style={{ color: '#818cf8' }}>Analyzing dataset...</p>}

            {csvResult && (
              <div style={{ display: 'flex', flexDirection: 'column', gap: '20px' }}>
                <div style={{ backgroundColor: '#111827', border: '1px solid #1f2937', borderRadius: '12px', padding: '16px', display: 'flex', flexWrap: 'wrap', gap: '24px' }}>
                  <div><span style={{ color: '#9ca3af', fontSize: '12px' }}>FILE</span><div style={{ fontWeight: 'bold' }}>{csvResult.filename}</div></div>
                  <div><span style={{ color: '#9ca3af', fontSize: '12px' }}>TOTAL ROWS</span><div style={{ fontWeight: 'bold', color: '#34d399' }}>{csvResult.rows}</div></div>
                  <div><span style={{ color: '#9ca3af', fontSize: '12px' }}>COLUMNS</span><div style={{ fontWeight: 'bold', color: '#818cf8' }}>{csvResult.columns}</div></div>
                </div>

                <div style={{ backgroundColor: '#111827', border: '1px solid #374151', borderRadius: '12px', padding: '20px' }}><h3 style={{ fontSize: '16px', fontWeight: 'bold', color: '#34d399', marginBottom: '10px' }}>💬 Ask AI About Your Dataset</h3><div style={{ display: 'flex', flexWrap: 'wrap', gap: '8px', marginBottom: '12px' }}>{['Find key trends & outliers', 'Suggest best ML model for this data', 'Write Python Pandas analysis code'].map((chip) => (<button key={chip} onClick={() => askCsv(chip)} style={{ padding: '6px 12px', borderRadius: '8px', backgroundColor: '#1f2937', color: '#e5e7eb', border: '1px solid #374151', fontSize: '12px', cursor: 'pointer' }}>{chip}</button>))}</div><div style={{ display: 'flex', gap: '10px' }}><input type="text" value={csvQ} onChange={(e) => setCsvQ(e.target.value)} onKeyDown={(e) => e.key === 'Enter' && askCsv(csvQ)} placeholder="Ask a specific question about columns, correlations, or trends..." style={{ flex: 1, padding: '10px 14px', borderRadius: '8px', backgroundColor: '#0f172a', border: '1px solid #374151', color: '#f3f4f6', fontSize: '13px' }} /><button onClick={() => askCsv(csvQ)} disabled={csvAsking} style={{ padding: '10px 18px', borderRadius: '8px', backgroundColor: '#4f46e5', color: '#ffffff', border: 'none', fontWeight: '600', fontSize: '13px', cursor: 'pointer' }}>{csvAsking ? 'Analyzing...' : 'Ask AI'}</button></div>{csvAns && (<div style={{ marginTop: '14px', padding: '14px', borderRadius: '8px', backgroundColor: '#0f172a', border: '1px solid #1e293b', whiteSpace: 'pre-wrap', lineHeight: '1.6', fontSize: '13.5px', color: '#e2e8f0' }}><div style={{display:"flex",justifyContent:"flex-end",marginBottom:"8px"}}><button onClick={() => copyText("csvAns", csvAns)} style={{padding:"4px 10px",fontSize:"12px",borderRadius:"6px",border:"1px solid #334155",backgroundColor:"#1e293b",color:"#e2e8f0",cursor:"pointer"}}>{copiedKey === "csvAns" ? "Copied!" : "Copy Answer"}</button></div>{csvAns}</div>)}</div>
                {csvResult.ai_insight && (
                  <div style={{ backgroundColor: '#111827', border: '1px solid #312e81', borderRadius: '12px', padding: '20px' }}>
                    <h3 style={{ fontSize: '16px', fontWeight: 'bold', color: '#818cf8', marginBottom: '10px' }}>✨ Gemini AI Dataset Insights <button onClick={() => copyText("csvIns", csvResult.ai_insight)} style={{float:"right",padding:"4px 10px",fontSize:"12px",borderRadius:"6px",border:"1px solid #334155",backgroundColor:"#1e293b",color:"#e2e8f0",cursor:"pointer"}}>{copiedKey === "csvIns" ? "Copied!" : "Copy Insights"}</button></h3>
                    <div style={{ whiteSpace: 'pre-wrap', lineHeight: '1.6', fontSize: '14px', color: '#e2e8f0' }}>{csvResult.ai_insight}</div>
                  </div>
                )}

                {csvResult.chart_data && csvResult.chart_data.length > 0 && (
                  <div style={{ backgroundColor: '#111827', border: '1px solid #1f2937', borderRadius: '12px', padding: '20px' }}>
                    <h3 style={{ fontSize: '16px', fontWeight: 'bold', marginBottom: '16px' }}>📊 Visual Data Distribution</h3>
                    <div style={{ display: 'flex', flexDirection: 'column', gap: '10px' }}>
                      {csvResult.chart_data.map((item: any, idx: number) => {
                        const pct = Math.max(4, Math.round(((Number(item.value) || 0) / maxChartVal) * 100));
                        return (
                          <div key={idx} style={{ display: 'flex', alignItems: 'center', gap: '12px', fontSize: '13px' }}>
                            <div style={{ width: '120px', color: '#cbd5e1', overflow: 'hidden', textOverflow: 'ellipsis', whiteSpace: 'nowrap' }}>{item.label}</div>
                            <div style={{ flex: 1, backgroundColor: '#1f2937', borderRadius: '6px', height: '20px', overflow: 'hidden' }}>
                              <div style={{ width: `${pct}%`, backgroundColor: '#4f46e5', height: '100%', borderRadius: '6px' }} />
                            </div>
                            <div style={{ width: '60px', textAlign: 'right', fontWeight: '600', color: '#34d399' }}>{item.value}</div>
                          </div>
                        );
                      })}
                    </div>
                  </div>
                )}

                {csvResult.stats && csvResult.stats.length > 0 && (
                  <div style={{ backgroundColor: '#111827', border: '1px solid #1f2937', borderRadius: '12px', padding: '20px', overflowX: 'auto' }}>
                    <h3 style={{ fontSize: '16px', fontWeight: 'bold', marginBottom: '12px' }}>📈 Column Summary Statistics</h3>
                    <table style={{ width: '100%', borderCollapse: 'collapse', fontSize: '13px' }}>
                      <thead>
                        <tr>
                          {['Column', 'Type', 'Missing', 'Mean / Top', 'Min', 'Max'].map((h) => (
                            <th key={h} style={{ borderBottom: '1px solid #374151', padding: '8px', textAlign: 'left', color: '#818cf8' }}>{h}</th>
                          ))}
                        </tr>
                      </thead>
                      <tbody>
                        {csvResult.stats.map((s: any, idx: number) => (
                          <tr key={idx}>
                            <td style={{ borderBottom: '1px solid #1f2937', padding: '8px', fontWeight: '600' }}>{s.column}</td>
                            <td style={{ borderBottom: '1px solid #1f2937', padding: '8px', color: '#9ca3af' }}>{s.type}</td>
                            <td style={{ borderBottom: '1px solid #1f2937', padding: '8px' }}>{s.missing}</td>
                            <td style={{ borderBottom: '1px solid #1f2937', padding: '8px', color: '#34d399' }}>{s.mean}</td>
                            <td style={{ borderBottom: '1px solid #1f2937', padding: '8px' }}>{s.min}</td>
                            <td style={{ borderBottom: '1px solid #1f2937', padding: '8px' }}>{s.max}</td>
                          </tr>
                        ))}
                      </tbody>
                    </table>
                  </div>
                )}

                <div style={{ backgroundColor: '#111827', border: '1px solid #1f2937', borderRadius: '12px', padding: '20px', overflowX: 'auto' }}>
                  <h3 style={{ fontSize: '16px', fontWeight: 'bold', marginBottom: '12px' }}>🗂️ Dataset Preview (First 5 Rows)</h3>
                  <table style={{ width: '100%', borderCollapse: 'collapse', fontSize: '13px' }}>
                    <thead>
                      <tr>
                        {csvResult.column_names.map((col: string) => (
                          <th key={col} style={{ borderBottom: '1px solid #374151', padding: '8px', textAlign: 'left', color: '#818cf8' }}>{col}</th>
                        ))}
                      </tr>
                    </thead>
                    <tbody>
                      {csvResult.sample.map((row: any, i: number) => (
                        <tr key={i}>
                          {csvResult.column_names.map((col: string) => (
                            <td key={col} style={{ borderBottom: '1px solid #1f2937', padding: '8px' }}>{row[col]}</td>
                          ))}
                        </tr>
                      ))}
                    </tbody>
                  </table>
                </div>
              </div>
            )}
          </div>
        )}
      </main>
    </div>
  );
}