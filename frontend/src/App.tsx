import React, { useState } from 'react';

const API_BASE = import.meta.env.VITE_API_URL || 'http://127.0.0.1:8000'';

export default function App() {
  const [activeTab, setActiveTab] = useState('overview');

  // AI Chat state
  const [messages, setMessages] = useState([
    { sender: 'ai', text: 'Hello Hemant! Main aapka AI Workspace Assistant hoon. Ab main Gemini AI aur Python FastAPI backend se connected hoon!' }
  ]);
  const [input, setInput] = useState('');
  const [chatLoading, setChatLoading] = useState(false);

  // PDF state
  const [pdfResult, setPdfResult] = useState<any>(null);
  const [pdfLoading, setPdfLoading] = useState(false);

  // Code Assistant state
  const [codeInput, setCodeInput] = useState('');
  const [codeReply, setCodeReply] = useState('');
  const [codeLoading, setCodeLoading] = useState(false);

  // Data Analytics state
  const [csvResult, setCsvResult] = useState<any>(null);
  const [csvLoading, setCsvLoading] = useState(false);

  // Study Manager state
  const [tasks, setTasks] = useState([
    { id: 1, title: 'Python FastAPI Backend Setup', done: true },
    { id: 2, title: 'Real Gemini AI API Integration', done: true },
    { id: 3, title: 'Data Analytics Charts & AI Insights', done: true },
    { id: 4, title: 'Push Project to GitHub & Portfolio', done: false },
  ]);
  const [newTask, setNewTask] = useState('');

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
        body: JSON.stringify({ message: userMsg, mode: 'chat' }),
      });
      const data = await res.json();
      setMessages((prev) => [...prev, { sender: 'ai', text: data.reply }]);
    } catch {
      setMessages((prev) => [...prev, { sender: 'ai', text: 'Error: Backend server (port 8000) se connection nahi ho paya.' }]);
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
      alert('PDF upload failed. Check backend terminal.');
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
        body: JSON.stringify({ message: codeInput, mode: 'code' }),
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
      alert('CSV upload failed. Check backend terminal.');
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

  return (
    <div style={{ display: 'flex', minHeight: '100vh', backgroundColor: '#0b0f19', color: '#f8fafc', fontFamily: 'sans-serif' }}>
      {/* Sidebar */}
      <aside style={{ width: '250px', backgroundColor: '#111827', borderRight: '1px solid #1f2937', padding: '20px', display: 'flex', flexDirection: 'column', justifyContent: 'space-between' }}>
        <div>
          <h2 style={{ fontSize: '18px', fontWeight: 'bold', color: '#818cf8', marginBottom: '4px' }}>My AI Workspace</h2>
          <p style={{ fontSize: '12px', color: '#9ca3af', marginBottom: '24px' }}>Full-Stack Platform</p>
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
                  cursor: 'pointer', display: 'flex', justifyContent: 'space-between', alignItems: 'center',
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
        <div style={{ borderTop: '1px solid #1f2937', paddingTop: '14px' }}>
          <div style={{ fontSize: '14px', fontWeight: '600' }}>Hemant Sharma</div>
          <div style={{ fontSize: '12px', color: '#34d399' }}>● Gemini AI Connected</div>
        </div>
      </aside>

      {/* Main Content */}
      <main style={{ flex: 1, padding: '32px', overflowY: 'auto' }}>
        {activeTab === 'overview' && (
          <div>
            <h1 style={{ fontSize: '26px', fontWeight: 'bold', marginBottom: '8px' }}>Welcome back, Hemant</h1>
            <p style={{ color: '#9ca3af', marginBottom: '24px' }}>Aapka React Frontend, Python FastAPI Backend, aur Gemini AI ab poori tarah live connected hain.</p>
            <div style={{ display: 'grid', gridTemplateColumns: 'repeat(3, 1fr)', gap: '16px', marginBottom: '24px' }}>
              <div style={{ backgroundColor: '#111827', padding: '20px', borderRadius: '12px', border: '1px solid #1f2937' }}>
                <div style={{ fontSize: '12px', color: '#9ca3af' }}>ACTIVE MODULES</div>
                <div style={{ fontSize: '28px', fontWeight: 'bold', marginTop: '6px' }}>6</div>
              </div>
              <div style={{ backgroundColor: '#111827', padding: '20px', borderRadius: '12px', border: '1px solid #1f2937' }}>
                <div style={{ fontSize: '12px', color: '#9ca3af' }}>PENDING TASKS</div>
                <div style={{ fontSize: '28px', fontWeight: 'bold', marginTop: '6px' }}>{tasks.filter((t) => !t.done).length}</div>
              </div>
              <div style={{ backgroundColor: '#111827', padding: '20px', borderRadius: '12px', border: '1px solid #1f2937' }}>
                <div style={{ fontSize: '12px', color: '#9ca3af' }}>PROJECT STATUS</div>
                <div style={{ fontSize: '24px', fontWeight: 'bold', color: '#34d399', marginTop: '6px' }}>Phase 4 AI Live</div>
              </div>
            </div>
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
              {chatLoading && <div style={{ color: '#9ca3af', fontSize: '14px' }}>Gemini AI jawab likh raha hai...</div>}
            </div>
            <div style={{ display: 'flex', gap: '8px' }}>
              <input
                value={input}
                onChange={(e) => setInput(e.target.value)}
                onKeyDown={(e) => e.key === 'Enter' && sendMessage()}
                placeholder="Apna sawaal likhein..."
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
            <p style={{ color: '#9ca3af', marginBottom: '16px' }}>Koi bhi PDF file upload karein—Gemini AI uske key points aur summary nikalega.</p>
            <input type="file" accept=".pdf" onChange={handlePdfUpload} style={{ marginBottom: '20px' }} />
            {pdfLoading && <p style={{ color: '#818cf8' }}>PDF process aur summarize ho rahi hai...</p>}
            {pdfResult && (
              <div style={{ backgroundColor: '#111827', border: '1px solid #1f2937', borderRadius: '12px', padding: '20px' }}>
                <p><strong>File:</strong> {pdfResult.filename} | <strong>Total Pages:</strong> {pdfResult.pages}</p>
                <div style={{ marginTop: '12px', padding: '14px', backgroundColor: '#0b0f19', borderRadius: '8px', whiteSpace: 'pre-wrap', lineHeight: '1.6', fontSize: '14px', color: '#cbd5e1' }}>
                  {pdfResult.preview}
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
                placeholder="Naya study task likhein..."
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
                style={{ padding: '12px', backgroundColor: '#111827', border: '1px solid #1f2937', borderRadius: '8px', marginBottom: '8px', cursor: 'pointer', textDecoration: t.done ? 'line-through' : 'none', color: t.done ? '#6b7280' : '#f8fafc' }}
              >
                <span>{t.done ? '✅ ' : '⬜ '} {t.title}</span><button onClick={(e)=>{e.stopPropagation();setTasks(tasks.filter((item)=>item.id!==t.id));}} style={{backgroundColor:"#ef4444",color:"white",border:"none",borderRadius:"6px",padding:"4px 10px",cursor:"pointer",fontSize:"12px"}}>Delete</button>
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
              placeholder="Apna Python, C++, ya SQL code yahan paste karein..."
              style={{ width: '100%', padding: '12px', borderRadius: '8px', border: '1px solid #374151', backgroundColor: '#111827', color: '#fff', fontFamily: 'monospace', marginBottom: '12px' }}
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
            {csvLoading && <p style={{ color: '#818cf8' }}>Dataset analyze ho raha hai...</p>}

            {csvResult && (
              <div style={{ display: 'flex', flexDirection: 'column', gap: '20px' }}>
                {/* Dataset Overview Bar */}
                <div style={{ backgroundColor: '#111827', border: '1px solid #1f2937', borderRadius: '12px', padding: '16px', display: 'flex', gap: '24px' }}>
                  <div><span style={{ color: '#9ca3af', fontSize: '12px' }}>FILE</span><div style={{ fontWeight: 'bold' }}>{csvResult.filename}</div></div>
                  <div><span style={{ color: '#9ca3af', fontSize: '12px' }}>TOTAL ROWS</span><div style={{ fontWeight: 'bold', color: '#34d399' }}>{csvResult.rows}</div></div>
                  <div><span style={{ color: '#9ca3af', fontSize: '12px' }}>COLUMNS</span><div style={{ fontWeight: 'bold', color: '#818cf8' }}>{csvResult.columns}</div></div>
                </div>

                {/* Gemini AI Insights Card */}
                {csvResult.ai_insight && (
                  <div style={{ backgroundColor: '#111827', border: '1px solid #312e81', borderRadius: '12px', padding: '20px' }}>
                    <h3 style={{ fontSize: '16px', fontWeight: 'bold', color: '#818cf8', marginBottom: '10px' }}>✨ Gemini AI Dataset Insights</h3>
                    <div style={{ whiteSpace: 'pre-wrap', lineHeight: '1.6', fontSize: '14px', color: '#e2e8f0' }}>{csvResult.ai_insight}</div>
                  </div>
                )}

                {/* Visual Bar Chart */}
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

                {/* Summary Statistics Table */}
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

                {/* Sample Rows Table */}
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