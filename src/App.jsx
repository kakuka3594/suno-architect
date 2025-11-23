import React, { useState, useEffect } from 'react';
import { Copy, Check, Music, Mic2, Sparkles, History, Trash2, Plus, Settings } from 'lucide-react';

// デフォルト設定（ト書きなし、実用的な歌詞データ）
const DEFAULT_LYRICS_PARTS = {
  verse1: `夜の隙間を縫って走る
誰も知らない場所へ向かう
風が頬を叩いても
振り返ることなんてしない`,
  
  chorus_en_line: "Breaking through the silence of the night",
  chorus_jp_body: `この衝動は嘘じゃない
加速する鼓動がリズムを刻む
終わらない夢を見せて`,

  verse2: `街の灯りが遠ざかる
迷いなんて捨ててきた
アスファルトを蹴り上げて
自由な空気を吸い込む`,

  bridge: `静寂が耳を劈く
それでもまだ止まれない
光の先へ手を伸ばす`
};

const DEFAULT_CONFIG = {
  style: "Female Vocals, Cute but Cool, Slightly Husky, Fast-paced Rock, J-Rock, High Energy, Modern, Night Atmosphere",
  title: "Midnight Velocity",
};

const App = () => {
  const [theme, setTheme] = useState('');
  const [generatedData, setGeneratedData] = useState({
    title: '',
    style: '',
    lyrics: ''
  });
  const [history, setHistory] = useState([]);
  const [showHistory, setShowHistory] = useState(false);
  const [copiedState, setCopiedState] = useState({ title: false, style: false, lyrics: false });

  // 初期化
  useEffect(() => {
    handleGenerate(true);
  }, []);

  // 歌詞構築ロジック
  const buildLyrics = (themeText) => {
    // テーマがある場合は、簡単な単語置換を行う（簡易的な生成）
    // テーマがない場合はデフォルトのカッコいい歌詞を使用
    const isDefault = !themeText.trim();
    
    // テーマに基づいて英語ラインを少し変える（簡易ロジック）
    const englishLine = isDefault 
      ? DEFAULT_LYRICS_PARTS.chorus_en_line 
      : `Running wild in the ${themeText.includes('愛') ? 'endless love' : 'midnight glow'}`;

    // コーラス本体
    const chorusBody = `${englishLine}
${DEFAULT_LYRICS_PARTS.chorus_jp_body}`;

    // ファイナルコーラス（倍の量：コーラス繰り返し + 締め）
    const finalChorusBody = `${chorusBody}

${englishLine}
全てを賭けて走り抜けろ
声が枯れるまで叫び続ける
新しい夜明けが来るまで`;

    return `[Intro]

[Verse 1]
${isDefault ? DEFAULT_LYRICS_PARTS.verse1 : `(Theme: ${themeText}) \n言葉を探している\nまだ見ぬ世界を描いて\n足跡を残していく`}

[Chorus 1]
${chorusBody}

[Verse 2]
${isDefault ? DEFAULT_LYRICS_PARTS.verse2 : `迷いも不安も全部\nポケットに詰め込んで\n前だけを見つめてる`}

[Chorus 2]
${chorusBody}

[Bridge]
${isDefault ? DEFAULT_LYRICS_PARTS.bridge : `静けさを切り裂いて\n鼓動が高鳴っていく`}

[Final Chorus]
${finalChorusBody}

[Outro]
`;
  };

  const handleGenerate = (isInitial = false) => {
    let newTitle, newStyle, newLyrics;

    if (!theme.trim() && !isInitial) {
      // 完全デフォルト
      newTitle = DEFAULT_CONFIG.title;
      newStyle = DEFAULT_CONFIG.style;
      newLyrics = buildLyrics('');
    } else if (theme.trim()) {
      // テーマあり
      newTitle = `Title: ${theme}`;
      const baseStyle = "Female Vocals, J-Rock";
      const mood = theme.includes("悲") ? "Emotional" : theme.includes("楽") ? "Upbeat" : "Cool, Fast-paced";
      newStyle = `${baseStyle}, ${mood}, Slightly Husky, High Energy`;
      newLyrics = buildLyrics(theme);
    } else {
      // 初期ロード
      newTitle = DEFAULT_CONFIG.title;
      newStyle = DEFAULT_CONFIG.style;
      newLyrics = buildLyrics('');
    }

    const newData = { title: newTitle, style: newStyle, lyrics: newLyrics };
    setGeneratedData(newData);
    
    if (!isInitial) {
      setHistory(prev => [newData, ...prev].slice(0, 5));
    }
  };

  const copyToClipboard = (text, key) => {
    // iframe環境対策: document.execCommand('copy') を使用する
    try {
      const textArea = document.createElement("textarea");
      textArea.value = text;
      
      // 画面外に配置して見えないようにするが、フォーカス可能にする
      textArea.style.position = "fixed";
      textArea.style.left = "-9999px";
      textArea.style.top = "0";
      
      document.body.appendChild(textArea);
      textArea.focus();
      textArea.select();
      
      const successful = document.execCommand('copy');
      document.body.removeChild(textArea);

      if (successful) {
        setCopiedState(prev => ({ ...prev, [key]: true }));
        setTimeout(() => {
          setCopiedState(prev => ({ ...prev, [key]: false }));
        }, 2000);
      } else {
        console.error('Copy command failed');
      }
    } catch (err) {
      console.error('Failed to copy: ', err);
    }
  };

  const insertTag = (tag) => {
    setGeneratedData(prev => ({
      ...prev,
      lyrics: prev.lyrics + `\n\n${tag}\n`
    }));
  };

  const loadHistory = (item) => {
    setGeneratedData(item);
    setShowHistory(false);
  };

  return (
    <div className="min-h-screen bg-zinc-950 text-zinc-100 font-sans selection:bg-cyan-500 selection:text-black pb-20">
      {/* Header */}
      <header className="bg-zinc-900 border-b border-zinc-800 p-4 sticky top-0 z-10 shadow-lg backdrop-blur-md bg-opacity-90">
        <div className="max-w-3xl mx-auto flex items-center justify-between">
          <div className="flex items-center gap-2">
            <div className="w-8 h-8 bg-gradient-to-br from-cyan-500 to-blue-600 rounded-lg flex items-center justify-center shadow-cyan-500/20 shadow-lg">
              <Music size={18} className="text-white" />
            </div>
            <h1 className="text-xl font-bold tracking-tight bg-clip-text text-transparent bg-gradient-to-r from-cyan-100 to-blue-200">
              Suno Architect <span className="text-xs text-zinc-500 font-normal ml-1">v2.0</span>
            </h1>
          </div>
          <button 
            onClick={() => setShowHistory(!showHistory)}
            className="p-2 hover:bg-zinc-800 rounded-full transition-colors relative group"
          >
            <History size={20} className="text-zinc-400 group-hover:text-cyan-400 transition-colors" />
            {history.length > 0 && (
              <span className="absolute top-1 right-1 w-2 h-2 bg-cyan-500 rounded-full"></span>
            )}
          </button>
        </div>
      </header>

      {/* History Modal */}
      {showHistory && (
        <div className="fixed inset-0 bg-black/60 z-50 flex items-start justify-center pt-20 backdrop-blur-sm" onClick={() => setShowHistory(false)}>
          <div className="bg-zinc-900 border border-zinc-700 rounded-xl w-full max-w-md p-4 shadow-2xl m-4 animate-in fade-in zoom-in duration-200" onClick={e => e.stopPropagation()}>
            <h3 className="text-lg font-bold mb-4 flex items-center gap-2 text-cyan-400">
              <History size={18} /> Recent Ideas
            </h3>
            {history.length === 0 ? (
              <p className="text-zinc-500 text-center py-8 text-sm">履歴はまだありません</p>
            ) : (
              <div className="space-y-3">
                {history.map((item, idx) => (
                  <button 
                    key={idx}
                    onClick={() => loadHistory(item)}
                    className="w-full text-left p-3 bg-zinc-800/50 hover:bg-zinc-800 rounded-lg border border-zinc-700 hover:border-cyan-500/50 transition-all group"
                  >
                    <div className="font-medium text-sm truncate text-zinc-200 group-hover:text-cyan-300">{item.title || 'Untitled'}</div>
                    <div className="text-xs text-zinc-500 truncate mt-1">{item.style}</div>
                  </button>
                ))}
              </div>
            )}
          </div>
        </div>
      )}

      <main className="max-w-3xl mx-auto p-4 space-y-6 mt-4">
        
        {/* Input Section */}
        <div className="space-y-2">
          <label className="text-xs font-bold text-zinc-500 uppercase tracking-wider ml-1">Theme / Concept</label>
          <div className="relative group">
            <div className="absolute -inset-0.5 bg-gradient-to-r from-cyan-600 to-blue-600 rounded-xl opacity-20 group-hover:opacity-40 transition duration-500 blur"></div>
            <textarea
              value={theme}
              onChange={(e) => setTheme(e.target.value)}
              placeholder="テーマを入力 (空欄ならデフォルト設定: 女性Vo/ハスキー/ロック/夜 を適用)"
              className="relative w-full bg-zinc-900 border border-zinc-800 rounded-xl p-4 pr-12 text-zinc-100 placeholder-zinc-600 focus:outline-none focus:ring-1 focus:ring-cyan-500/50 transition-all h-24 resize-none shadow-xl"
            />
            {theme && (
              <button 
                onClick={() => setTheme('')}
                className="absolute top-3 right-3 text-zinc-600 hover:text-zinc-300 p-1 z-10"
              >
                <Trash2 size={16} />
              </button>
            )}
          </div>
          <button
            onClick={() => handleGenerate(false)}
            className="w-full bg-gradient-to-r from-cyan-600 to-blue-700 hover:from-cyan-500 hover:to-blue-600 text-white font-bold py-3 px-6 rounded-xl shadow-lg shadow-cyan-900/20 active:scale-[0.98] transition-all flex items-center justify-center gap-2 border border-white/10"
          >
            <Sparkles size={20} />
            Generate Prompt
          </button>
        </div>

        {/* Results Grid */}
        <div className="grid gap-6">
          
          {/* Title Card */}
          <div className="bg-zinc-900 border border-zinc-800 rounded-xl overflow-hidden hover:border-zinc-700 transition-colors shadow-lg">
            <div className="bg-zinc-800/30 px-4 py-2 border-b border-zinc-800 flex justify-between items-center">
              <span className="text-xs font-bold text-zinc-500 uppercase tracking-wider flex items-center gap-2">
                <Settings size={12} /> Title
              </span>
              <button 
                onClick={() => copyToClipboard(generatedData.title, 'title')}
                className={`flex items-center gap-1 text-xs px-2.5 py-1.5 rounded-md transition-all font-medium ${
                  copiedState.title 
                    ? 'bg-green-500/10 text-green-400 border border-green-500/20' 
                    : 'bg-zinc-800 text-zinc-400 hover:bg-zinc-700 hover:text-zinc-200 border border-zinc-700'
                }`}
              >
                {copiedState.title ? <Check size={12} /> : <Copy size={12} />}
                {copiedState.title ? 'COPIED' : 'COPY'}
              </button>
            </div>
            <div className="p-4">
              <input 
                type="text" 
                value={generatedData.title}
                onChange={(e) => setGeneratedData({...generatedData, title: e.target.value})}
                className="w-full bg-transparent text-lg font-bold text-white focus:outline-none placeholder-zinc-700"
                placeholder="Song Title"
              />
            </div>
          </div>

          {/* Style Prompt Card */}
          <div className="bg-zinc-900 border border-zinc-800 rounded-xl overflow-hidden hover:border-zinc-700 transition-colors shadow-lg">
            <div className="bg-zinc-800/30 px-4 py-2 border-b border-zinc-800 flex justify-between items-center">
              <span className="text-xs font-bold text-zinc-500 uppercase tracking-wider flex items-center gap-2">
                <Music size={12} /> Style of Music
              </span>
              <button 
                onClick={() => copyToClipboard(generatedData.style, 'style')}
                className={`flex items-center gap-1 text-xs px-2.5 py-1.5 rounded-md transition-all font-medium ${
                  copiedState.style 
                    ? 'bg-green-500/10 text-green-400 border border-green-500/20' 
                    : 'bg-zinc-800 text-zinc-400 hover:bg-zinc-700 hover:text-zinc-200 border border-zinc-700'
                }`}
              >
                {copiedState.style ? <Check size={12} /> : <Copy size={12} />}
                {copiedState.style ? 'COPIED' : 'COPY'}
              </button>
            </div>
            <div className="p-4">
              <textarea 
                value={generatedData.style}
                onChange={(e) => setGeneratedData({...generatedData, style: e.target.value})}
                className="w-full bg-transparent text-cyan-300 text-sm leading-relaxed focus:outline-none resize-none h-16 font-medium"
              />
              <div className="mt-3 flex flex-wrap gap-1.5">
                {['Female Vocals', 'Male Vocals', 'J-Rock', 'Piano Rock', 'Fast', 'Emotional', 'Slightly Husky', 'Guitar Solo'].map(tag => (
                  <button
                    key={tag}
                    onClick={() => setGeneratedData(prev => ({...prev, style: prev.style + (prev.style ? ', ' : '') + tag}))}
                    className="text-[10px] bg-zinc-800/50 hover:bg-zinc-700 text-zinc-400 hover:text-cyan-300 px-2 py-1 rounded border border-zinc-800 hover:border-zinc-600 transition-colors"
                  >
                    + {tag}
                  </button>
                ))}
              </div>
            </div>
          </div>

          {/* Lyrics Card */}
          <div className="bg-zinc-900 border border-zinc-800 rounded-xl overflow-hidden hover:border-zinc-700 transition-colors shadow-lg flex flex-col">
            <div className="bg-zinc-800/30 px-4 py-2 border-b border-zinc-800 flex justify-between items-center sticky top-0 z-10 backdrop-blur-sm">
              <span className="text-xs font-bold text-zinc-500 uppercase tracking-wider flex items-center gap-2">
                <Mic2 size={12} /> Lyrics
              </span>
              <button 
                onClick={() => copyToClipboard(generatedData.lyrics, 'lyrics')}
                className={`flex items-center gap-1 text-xs px-2.5 py-1.5 rounded-md transition-all font-medium ${
                  copiedState.lyrics 
                    ? 'bg-green-500/10 text-green-400 border border-green-500/20' 
                    : 'bg-zinc-800 text-zinc-400 hover:bg-zinc-700 hover:text-zinc-200 border border-zinc-700'
                }`}
              >
                {copiedState.lyrics ? <Check size={12} /> : <Copy size={12} />}
                {copiedState.lyrics ? 'COPIED' : 'COPY'}
              </button>
            </div>
            
            {/* Lyrics Helper Toolbar */}
            <div className="px-4 py-2 bg-zinc-900/80 border-b border-zinc-800 flex flex-wrap gap-2 overflow-x-auto no-scrollbar">
               {['[Verse]', '[Chorus]', '[Pre-Chorus]', '[Bridge]', '[Intro]', '[Outro]', '[Guitar Solo]'].map(tag => (
                 <button
                   key={tag}
                   onClick={() => insertTag(tag)}
                   className="text-[10px] flex items-center gap-1 bg-zinc-800 text-zinc-400 px-2 py-1 rounded hover:bg-cyan-600/20 hover:text-cyan-300 hover:border-cyan-500/30 border border-transparent transition-all whitespace-nowrap"
                 >
                   <Plus size={10} /> {tag}
                 </button>
               ))}
            </div>

            <div className="p-0 flex-grow relative">
              <textarea 
                value={generatedData.lyrics}
                onChange={(e) => setGeneratedData({...generatedData, lyrics: e.target.value})}
                className="w-full bg-zinc-900/50 text-zinc-300 text-sm leading-relaxed focus:outline-none resize-none h-[500px] font-mono whitespace-pre p-4"
                spellCheck="false"
              />
              {/* Visual Guide for structure */}
              <div className="absolute bottom-4 right-4 pointer-events-none opacity-20 text-[10px] text-zinc-500 text-right hidden sm:block">
                Structure:<br/>Intro → Verse1 → Chorus1<br/>Verse2 → Chorus2 → Bridge<br/>Final Chorus
              </div>
            </div>
          </div>
        </div>
        
        <div className="text-center text-zinc-700 text-[10px] py-4">
          Optimization for Suno AI • Clean Prompt Mode
        </div>
      </main>
    </div>
  );
};

export default App;