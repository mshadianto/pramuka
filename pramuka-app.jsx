import { useState, useEffect, useRef, useCallback, useMemo, createContext, useContext } from "react";
import { motion, AnimatePresence, useMotionValue, useTransform, useSpring } from "motion/react";

// ═══════════════════════════════════════════════════════════════
// DESIGN SYSTEM — Tokens, Themes, Constants
// ═══════════════════════════════════════════════════════════════
const THEME = {
  colors: {
    forest: { 900: '#0D1F0D', 800: '#14351A', 700: '#1A4D24', 600: '#1F6B2E', 500: '#27863A', 400: '#4CAF50', 300: '#81C784', 200: '#A5D6A7', 100: '#C8E6C9', 50: '#E8F5E9' },
    earth: { 900: '#1A0E08', 800: '#2C1810', 700: '#3E2723', 600: '#4E342E', 500: '#5D4037', 400: '#795548', 300: '#A1887F', 200: '#BCAAA4', 100: '#D7CCC8', 50: '#EFEBE9' },
    gold: { 600: '#F57F17', 500: '#F9A825', 400: '#FBC02D', 300: '#FDD835', 200: '#FFEE58', 100: '#FFF9C4' },
    red: { 600: '#D32F2F', 500: '#F44336', 400: '#EF5350', 300: '#E57373', 100: '#FFCDD2' },
    sky: { 600: '#1565C0', 500: '#1E88E5', 400: '#42A5F5', 100: '#BBDEFB' },
    cream: '#FBF8F3',
    parchment: '#F5EDE0',
    ink: '#1A120B',
    muted: '#6B5B4F',
  },
  fonts: {
    display: "'Cormorant Garamond', serif",
    body: "'Source Sans 3', sans-serif",
    mono: "'IBM Plex Mono', monospace",
  },
  radius: { sm: '8px', md: '14px', lg: '20px', xl: '28px', full: '9999px' },
  shadow: {
    sm: '0 1px 3px rgba(26,14,8,0.06)',
    md: '0 4px 16px rgba(26,14,8,0.08)',
    lg: '0 8px 32px rgba(26,14,8,0.1)',
    xl: '0 20px 60px rgba(26,14,8,0.14)',
    glow: (c) => `0 0 30px ${c}33, 0 0 60px ${c}15`,
  },
};

// ═══════════════════════════════════════════════════════════════
// APP CONTEXT — Global State Management
// ═══════════════════════════════════════════════════════════════
const AppContext = createContext();
const useApp = () => useContext(AppContext);

function AppProvider({ children }) {
  const [activeTab, setActiveTab] = useState('home');
  const [activeSubPage, setActiveSubPage] = useState(null);
  const [modalContent, setModalContent] = useState(null);
  const [xp, setXp] = useState(85);
  const [completedSkills, setCompletedSkills] = useState(['trisatya', 'morse', 'pangkal', 'mati', 'jangkar', 'hidup']);
  const [streak, setStreak] = useState(7);

  const navigate = useCallback((tab, sub = null) => {
    setActiveTab(tab);
    setActiveSubPage(sub);
  }, []);

  const addXp = useCallback((pts) => setXp(p => Math.min(p + pts, 999)), []);
  const toggleSkill = useCallback((id) => {
    setCompletedSkills(prev => prev.includes(id) ? prev.filter(x => x !== id) : [...prev, id]);
  }, []);

  return (
    <AppContext.Provider value={{ activeTab, activeSubPage, navigate, modalContent, setModalContent, xp, addXp, completedSkills, toggleSkill, streak }}>
      {children}
    </AppContext.Provider>
  );
}

// ═══════════════════════════════════════════════════════════════
// DATA MODULES — Separated, scalable data layer
// ═══════════════════════════════════════════════════════════════
const MORSE_MAP = {"A":"·−","B":"−···","C":"−·−·","D":"−··","E":"·","F":"··−·","G":"−−·","H":"····","I":"··","J":"·−−−","K":"−·−","L":"·−··","M":"−−","N":"−·","O":"−−−","P":"·−−·","Q":"−−·−","R":"·−·","S":"···","T":"−","U":"··−","V":"···−","W":"·−−","X":"−··−","Y":"−·−−","Z":"−−··","0":"−−−−−","1":"·−−−−","2":"··−−−","3":"···−−","4":"····−","5":"·····","6":"−····","7":"−−···","8":"−−−··","9":"−−−−·"};

const SEMAPHORE_ANGLES = {"A":[225,270],"B":[180,270],"C":[135,270],"D":[90,270],"E":[270,45],"F":[270,0],"G":[270,315],"H":[180,225],"I":[135,225],"J":[90,0],"K":[225,90],"L":[225,45],"M":[225,0],"N":[225,315],"O":[180,135],"P":[180,90],"Q":[180,45],"R":[180,0],"S":[180,315],"T":[135,90],"U":[135,45],"V":[90,315],"W":[45,0],"X":[45,315],"Y":[135,0],"Z":[0,315]};

const DASA_DARMA = [
  { id: 1, text: 'Takwa kepada Tuhan Yang Maha Esa', icon: '🤲', desc: 'Menjalankan ibadah sesuai agama dan keyakinan masing-masing' },
  { id: 2, text: 'Cinta alam dan kasih sayang sesama manusia', icon: '🌿', desc: 'Menjaga lingkungan dan menunjukkan empati pada sesama' },
  { id: 3, text: 'Patriot yang sopan dan kesatria', icon: '🇮🇩', desc: 'Mencintai tanah air dengan perilaku santun dan berani' },
  { id: 4, text: 'Patuh dan suka bermusyawarah', icon: '🤝', desc: 'Taat aturan dan mengutamakan mufakat dalam keputusan' },
  { id: 5, text: 'Rela menolong dan tabah', icon: '💪', desc: 'Siap membantu tanpa pamrih dan tegar menghadapi cobaan' },
  { id: 6, text: 'Rajin, terampil, dan gembira', icon: '⚡', desc: 'Bekerja keras dengan keahlian dan semangat positif' },
  { id: 7, text: 'Hemat, cermat, dan bersahaja', icon: '🎯', desc: 'Bijak mengelola sumber daya dengan hidup sederhana' },
  { id: 8, text: 'Disiplin, berani, dan setia', icon: '🛡️', desc: 'Konsisten, pemberani, dan loyal pada janji' },
  { id: 9, text: 'Bertanggung jawab dan dapat dipercaya', icon: '✊', desc: 'Menepati janji dan siap menanggung konsekuensi' },
  { id: 10, text: 'Suci dalam pikiran, perkataan, dan perbuatan', icon: '✨', desc: 'Menjaga kesucian hati, lisan, dan tindakan' },
];

const KNOTS_DATA = [
  { id: 'mati', name: 'Simpul Mati', eng: 'Square Knot', icon: '🪢', use: 'Mengikat dua tali berukuran sama', difficulty: 1, steps: ['Silangkan tali kanan di atas tali kiri, lilitkan ke bawah', 'Sekarang silangkan tali kiri di atas tali kanan', 'Lilitkan melewati bawah dan tarik kedua ujung', 'Pastikan simpul simetris — kedua bagian sejajar'] },
  { id: 'hidup', name: 'Simpul Hidup', eng: 'Slip Knot', icon: '➰', use: 'Simpul sementara, mudah dilepas', difficulty: 1, steps: ['Buat lingkaran dari tengah tali', 'Masukkan ujung tali lewat lingkaran — jangan tarik penuh', 'Sisakan lekukan (bight) untuk pegangan', 'Tarik ujung lekukan untuk melepas simpul'] },
  { id: 'jangkar', name: 'Simpul Jangkar', eng: 'Anchor Bend', icon: '⚓', use: 'Menambatkan tali pada jangkar atau cincin', difficulty: 2, steps: ['Lilitkan tali dua kali pada objek', 'Masukkan ujung tali ke bawah kedua lilitan', 'Tarik ujung melewati standing part', 'Buat half hitch pengaman, kencangkan'] },
  { id: 'pangkal', name: 'Simpul Pangkal', eng: 'Clove Hitch', icon: '🔗', use: 'Awal ikatan pada tiang, mudah disesuaikan', difficulty: 1, steps: ['Lilitkan tali satu kali mengelilingi tiang', 'Silangkan tali di atas lilitan pertama', 'Lilitkan lagi, masukkan ujung di bawah silangan', 'Kencangkan — cocok untuk tiang tenda'] },
  { id: 'anyam', name: 'Simpul Anyam', eng: 'Sheet Bend', icon: '🧵', use: 'Menyambung dua tali berbeda ukuran', difficulty: 2, steps: ['Buat bight pada tali yang lebih besar', 'Masukkan ujung tali kecil dari bawah bight', 'Lilitkan mengelilingi bight', 'Masukkan ujung di bawah dirinya sendiri'] },
  { id: 'tiang', name: 'Simpul Tiang', eng: 'Bowline', icon: '🏗️', use: 'Membuat lingkaran yang tidak mengecil', difficulty: 3, steps: ['Buat lingkaran kecil — "lubang kelinci"', 'Ujung tali naik melewati lubang (kelinci keluar)', 'Ujung melilit di belakang standing line (keliling pohon)', 'Ujung masuk kembali ke lubang (kelinci pulang)', 'Hasilnya: lingkaran tetap yang aman'] },
  { id: 'tarik', name: 'Simpul Tarik', eng: 'Taut-line Hitch', icon: '⛺', use: 'Tali tenda — bisa digeser untuk kencangkan', difficulty: 2, steps: ['Lilitkan tali pada tiang', 'Buat dua lilitan ke atas pada standing line', 'Buat satu lilitan di luar kedua lilitan tadi', 'Kencangkan — simpul bisa digeser-geser'] },
  { id: 'tambat', name: 'Simpul Tambat', eng: 'Two Half Hitches', icon: '🎪', use: 'Menambatkan tali pada tiang atau cincin', difficulty: 1, steps: ['Lilitkan tali pada objek', 'Buat half hitch pertama', 'Buat half hitch kedua searah', 'Kencangkan, tambah lilitan jika perlu'] },
];

const P3K_DATA = {
  luka: [
    { title: 'Luka Sayat / Gores', urgency: 'sedang', emoji: '🩸', steps: ['Cuci tangan dengan sabun sebelum merawat', 'Bersihkan luka dengan air mengalir bersih', 'Tekan dengan kain steril jika berdarah deras', 'Oleskan antiseptik (Povidone Iodine)', 'Tutup dengan kasa steril dan plester'] },
    { title: 'Luka Bakar Ringan', urgency: 'darurat', emoji: '🔥', steps: ['Alirkan air dingin 10-20 menit', 'JANGAN gunakan es batu langsung', 'JANGAN pecahkan gelembung (blister)', 'Oleskan salep luka bakar khusus', 'Tutup longgar dengan kasa steril'] },
    { title: 'Mimisan (Epistaksis)', urgency: 'ringan', emoji: '👃', steps: ['Dudukkan korban tegak, condong ke depan', 'Jepit batang hidung 10-15 menit', 'Kompres dingin di pangkal hidung', 'JANGAN mendongakkan kepala', 'Jika >20 menit tidak berhenti → ke RS'] },
  ],
  patah: [
    { title: 'Patah Tulang (Fraktur)', urgency: 'darurat', emoji: '🦴', steps: ['JANGAN gerakkan bagian yang cedera', 'Pasang bidai melewati 2 sendi', 'Balut bidai — jangan terlalu ketat', 'Periksa sirkulasi di bawah bidai', 'Buat arm sling jika lengan', 'Segera evakuasi ke RS'] },
    { title: 'Keseleo (Sprain)', urgency: 'sedang', emoji: '🦶', steps: ['REST — Istirahatkan area cedera', 'ICE — Kompres es 15-20 menit', 'COMPRESS — Balut perban elastis', 'ELEVATE — Tinggikan posisi cedera', 'Prinsip RICE! Ulangi setiap 2-3 jam'] },
  ],
  gigitan: [
    { title: 'Gigitan Ular', urgency: 'darurat', emoji: '🐍', steps: ['Tenangkan korban, hindari panik', 'Imobilisasi ekstremitas yang digigit', 'Lepas perhiasan di sekitar gigitan', 'JANGAN isap bisa / sayat luka', 'Ingat ciri ular → segera ke RS'] },
    { title: 'Sengatan Lebah', urgency: 'sedang', emoji: '🐝', steps: ['Gesek sengat keluar (jangan cabut)', 'Cuci area dengan sabun dan air', 'Kompres dingin untuk bengkak', 'Jika sesak napas/bengkak wajah → DARURAT anafilaksis'] },
  ],
  darurat: [
    { title: 'Pingsan / Tidak Sadar', urgency: 'darurat', emoji: '😵', steps: ['Cek kesadaran: tepuk dan panggil', 'Cek napas: Look, Listen, Feel', 'Jika tidak bernapas → CPR segera', 'Posisi recovery jika bernapas normal', 'Longgarkan pakaian ketat'] },
    { title: 'Heatstroke', urgency: 'darurat', emoji: '🌡️', steps: ['Pindahkan ke tempat teduh segera', 'Lepas pakaian berlebih', 'Kompres basah di dahi, leher, ketiak, selangkangan', 'Berikan minum perlahan', 'Suhu >40°C / tidak sadar → RS SEGERA'] },
    { title: 'CPR (Resusitasi)', urgency: 'darurat', emoji: '❤️', steps: ['Pastikan lingkungan aman', 'Cek respon korban — panggil bantuan 119', 'Tekan dada 30× (5-6cm, 100-120×/menit)', 'Beri 2 napas buatan (jika terlatih)', 'Ulangi siklus 30:2 tanpa henti', 'Lanjutkan hingga bantuan medis tiba'] },
  ],
};

const ACTIVITIES_DATA = [
  { title: 'Jambore Cabang 2026', desc: 'Perkemahan akbar tingkat cabang — lomba pioneering, hasta karya, pentas seni', date: '12-14 Jun 2026', location: 'Bumi Perkemahan Cibubur', tag: 'Jambore', color: THEME.colors.forest[600] },
  { title: 'Latihan Rutin Mingguan', desc: 'PBB, tali-temali, sandi morse, navigasi darat, dan teknik berkemah', date: 'Setiap Sabtu 08:00', location: 'Lapangan Sekolah', tag: 'Rutin', color: THEME.colors.earth[500] },
  { title: 'Ujian SKU Penggalang Ramu', desc: 'Hafalan Tri Satya & Dasa Darma, sejarah Pramuka, kecakapan dasar', date: '20 Apr 2026', location: 'Sanggar Pramuka', tag: 'Ujian', color: THEME.colors.gold[500] },
  { title: 'Bakti Sosial & Bersih Lingkungan', desc: 'Kegiatan pengabdian masyarakat — kerja bakti, donor darah, dan edukasi', date: '5 Mei 2026', location: 'Kelurahan Menteng', tag: 'Baksos', color: THEME.colors.sky[500] },
];

const SKU_DATA = [
  { id: 'trisatya', title: 'Hafal Tri Satya & Dasa Darma', category: 'Spiritual', color: '#5C6BC0', progress: 100 },
  { id: 'sandi', title: 'Pengetahuan Sandi & Isyarat', category: 'Intelektual', color: '#F9A825', progress: 66 },
  { id: 'talitemali', title: 'Tali Temali Dasar (8 simpul)', category: 'Fisik', color: '#EF5350', progress: 50 },
  { id: 'p3k', title: 'Pertolongan Pertama (P3K)', category: 'Sosial', color: '#66BB6A', progress: 33 },
  { id: 'kemah', title: 'Berkemah Mandiri', category: 'Emosional', color: '#AB47BC', progress: 0 },
  { id: 'navigasi', title: 'Navigasi Darat & Peta', category: 'Intelektual', color: '#F9A825', progress: 25 },
  { id: 'api', title: 'Membuat Api & Memasak Alam', category: 'Fisik', color: '#EF5350', progress: 0 },
];

// ═══════════════════════════════════════════════════════════════
// REUSABLE UI COMPONENTS
// ═══════════════════════════════════════════════════════════════

// --- Animated Page Wrapper ---
function PageWrapper({ children, style }) {
  return (
    <motion.div
      initial={{ opacity: 0, y: 20 }}
      animate={{ opacity: 1, y: 0 }}
      exit={{ opacity: 0, y: -10 }}
      transition={{ duration: 0.35, ease: [0.22, 1, 0.36, 1] }}
      style={{ padding: '20px 18px 120px', ...style }}
    >
      {children}
    </motion.div>
  );
}

// --- Section Title ---
function SectionTitle({ title, subtitle, action }) {
  return (
    <div style={{ marginBottom: 20 }}>
      <div style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'center' }}>
        <h2 style={{ fontFamily: THEME.fonts.display, fontSize: 30, fontWeight: 700, color: THEME.colors.earth[800], lineHeight: 1.1, letterSpacing: '-0.5px' }}>{title}</h2>
        {action}
      </div>
      {subtitle && <p style={{ color: THEME.colors.muted, fontSize: 13, marginTop: 4 }}>{subtitle}</p>}
    </div>
  );
}

// --- Glass Card ---
function GlassCard({ children, style, onClick, delay = 0 }) {
  return (
    <motion.div
      initial={{ opacity: 0, y: 16 }}
      animate={{ opacity: 1, y: 0 }}
      transition={{ delay, duration: 0.4, ease: [0.22, 1, 0.36, 1] }}
      whileHover={onClick ? { y: -3, boxShadow: THEME.shadow.lg } : {}}
      whileTap={onClick ? { scale: 0.985 } : {}}
      onClick={onClick}
      style={{
        background: '#FFFFFF',
        borderRadius: THEME.radius.lg,
        padding: 18,
        boxShadow: THEME.shadow.sm,
        border: '1px solid rgba(215,204,200,0.5)',
        cursor: onClick ? 'pointer' : 'default',
        transition: 'border-color 0.2s',
        ...style,
      }}
    >
      {children}
    </motion.div>
  );
}

// --- Badge / Chip ---
function Chip({ label, color = THEME.colors.forest[600], bg, small }) {
  return (
    <span style={{
      display: 'inline-block',
      padding: small ? '2px 8px' : '4px 12px',
      borderRadius: THEME.radius.full,
      fontSize: small ? 10 : 11,
      fontWeight: 700,
      color,
      background: bg || `${color}18`,
      letterSpacing: 0.5,
    }}>
      {label}
    </span>
  );
}

// --- Progress Ring ---
function ProgressRing({ percent, size = 48, stroke = 4, color = THEME.colors.forest[500] }) {
  const r = (size - stroke) / 2;
  const circ = 2 * Math.PI * r;
  const off = circ - (percent / 100) * circ;
  return (
    <svg width={size} height={size} style={{ transform: 'rotate(-90deg)' }}>
      <circle cx={size/2} cy={size/2} r={r} fill="none" stroke={THEME.colors.earth[100]} strokeWidth={stroke} />
      <motion.circle
        cx={size/2} cy={size/2} r={r} fill="none" stroke={color} strokeWidth={stroke}
        strokeLinecap="round" strokeDasharray={circ}
        initial={{ strokeDashoffset: circ }}
        animate={{ strokeDashoffset: off }}
        transition={{ duration: 1.2, ease: [0.22, 1, 0.36, 1], delay: 0.3 }}
      />
      <text x={size/2} y={size/2} textAnchor="middle" dy="0.35em"
        style={{ fontSize: size * 0.26, fontWeight: 700, fill: THEME.colors.earth[700], fontFamily: THEME.fonts.mono, transform: 'rotate(90deg)', transformOrigin: 'center' }}>
        {percent}%
      </text>
    </svg>
  );
}

// --- Progress Bar ---
function ProgressBar({ percent, color = THEME.colors.forest[500], height = 6 }) {
  return (
    <div style={{ height, borderRadius: height/2, background: THEME.colors.earth[100], overflow: 'hidden' }}>
      <motion.div
        initial={{ width: 0 }}
        animate={{ width: `${percent}%` }}
        transition={{ duration: 0.8, ease: [0.22, 1, 0.36, 1], delay: 0.2 }}
        style={{ height: '100%', borderRadius: height/2, background: `linear-gradient(90deg, ${color}, ${color}cc)` }}
      />
    </div>
  );
}

// --- Floating Particles (decorative) ---
function FloatingParticles({ count = 8 }) {
  const particles = useMemo(() => Array.from({ length: count }, (_, i) => ({
    id: i, x: Math.random() * 100, y: Math.random() * 100,
    size: 2 + Math.random() * 4, dur: 4 + Math.random() * 6, delay: Math.random() * 3,
    char: ['🍃', '✨', '⚜️', '🌟', '🏕️'][Math.floor(Math.random() * 5)]
  })), [count]);
  return (
    <div style={{ position: 'absolute', inset: 0, overflow: 'hidden', pointerEvents: 'none' }}>
      {particles.map(p => (
        <motion.span key={p.id}
          initial={{ x: `${p.x}%`, y: `${p.y}%`, opacity: 0 }}
          animate={{ y: [`${p.y}%`, `${p.y - 20}%`, `${p.y}%`], opacity: [0, 0.3, 0] }}
          transition={{ duration: p.dur, delay: p.delay, repeat: Infinity }}
          style={{ position: 'absolute', fontSize: p.size * 3 }}
        >{p.char}</motion.span>
      ))}
    </div>
  );
}

// ═══════════════════════════════════════════════════════════════
// PAGE: HOME / BERANDA
// ═══════════════════════════════════════════════════════════════
function HomePage() {
  const { navigate, xp, completedSkills, streak } = useApp();
  const totalSKU = SKU_DATA.length;
  const avgProgress = Math.round(SKU_DATA.reduce((s, k) => s + k.progress, 0) / totalSKU);

  return (
    <PageWrapper>
      {/* Hero Card */}
      <motion.div
        initial={{ opacity: 0, scale: 0.96 }}
        animate={{ opacity: 1, scale: 1 }}
        transition={{ duration: 0.5, ease: [0.22, 1, 0.36, 1] }}
        style={{
          background: `linear-gradient(145deg, ${THEME.colors.forest[800]}, ${THEME.colors.earth[800]})`,
          borderRadius: THEME.radius.xl, padding: '28px 24px',
          position: 'relative', overflow: 'hidden', marginBottom: 24,
          boxShadow: THEME.shadow.xl,
        }}
      >
        <FloatingParticles count={6} />
        <div style={{ position: 'relative', zIndex: 1 }}>
          <div style={{ color: THEME.colors.earth[200], fontSize: 12, letterSpacing: 1, textTransform: 'uppercase', fontWeight: 600 }}>Salam Pramuka! ⚜️</div>
          <div style={{ fontFamily: THEME.fonts.display, color: '#fff', fontSize: 28, fontWeight: 700, marginTop: 4 }}>Anggota Pramuka</div>
          <div style={{ color: THEME.colors.earth[300], fontSize: 12, marginTop: 2 }}>Gudep 09-007 / 09-008 Ki Hajar Dewantara · Samarinda · Penggalang Ramu</div>

          <div style={{ display: 'grid', gridTemplateColumns: 'repeat(3, 1fr)', gap: 10, marginTop: 20 }}>
            {[
              { val: completedSkills.length, label: 'Kecakapan', icon: '🎖️' },
              { val: `${xp}`, label: 'Poin XP', icon: '⚡' },
              { val: `${streak}d`, label: 'Streak', icon: '🔥' },
            ].map((s, i) => (
              <motion.div key={i}
                initial={{ opacity: 0, y: 10 }}
                animate={{ opacity: 1, y: 0 }}
                transition={{ delay: 0.3 + i * 0.1 }}
                style={{
                  background: 'rgba(255,255,255,0.08)', borderRadius: THEME.radius.md,
                  padding: '14px 10px', textAlign: 'center',
                  border: '1px solid rgba(255,255,255,0.06)',
                  backdropFilter: 'blur(10px)',
                }}
              >
                <div style={{ fontSize: 18 }}>{s.icon}</div>
                <div style={{ color: THEME.colors.gold[400], fontFamily: THEME.fonts.mono, fontSize: 22, fontWeight: 700 }}>{s.val}</div>
                <div style={{ color: THEME.colors.earth[300], fontSize: 10, fontWeight: 600, letterSpacing: 0.5 }}>{s.label}</div>
              </motion.div>
            ))}
          </div>
        </div>
      </motion.div>

      {/* Quick Actions */}
      <div style={{ display: 'grid', gridTemplateColumns: 'repeat(4, 1fr)', gap: 10, marginBottom: 28 }}>
        {[
          { icon: '📡', label: 'Sandi', tab: 'sandi' },
          { icon: '🧭', label: 'Kompas', tab: 'kompas' },
          { icon: '🪢', label: 'Tali', tab: 'tali' },
          { icon: '🩹', label: 'P3K', tab: 'p3k' },
        ].map((a, i) => (
          <motion.div key={a.tab}
            initial={{ opacity: 0, y: 10 }}
            animate={{ opacity: 1, y: 0 }}
            transition={{ delay: 0.4 + i * 0.05 }}
            whileHover={{ y: -4, boxShadow: THEME.shadow.md }}
            whileTap={{ scale: 0.95 }}
            onClick={() => navigate(a.tab)}
            style={{
              background: '#fff', borderRadius: THEME.radius.md,
              padding: '16px 6px', textAlign: 'center', cursor: 'pointer',
              boxShadow: THEME.shadow.sm, border: '1.5px solid transparent',
              transition: 'border-color 0.2s',
            }}
          >
            <div style={{ fontSize: 28 }}>{a.icon}</div>
            <div style={{ fontSize: 11, fontWeight: 700, color: THEME.colors.muted, marginTop: 4 }}>{a.label}</div>
          </motion.div>
        ))}
      </div>

      {/* SKU Overview */}
      <div style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'center', marginBottom: 14 }}>
        <span style={{ fontFamily: THEME.fonts.display, fontSize: 18, fontWeight: 700, color: THEME.colors.earth[800] }}>Progress SKU</span>
        <motion.span whileHover={{ scale: 1.05 }} whileTap={{ scale: 0.95 }} onClick={() => navigate('sku')} style={{ fontSize: 12, fontWeight: 700, color: THEME.colors.forest[600], cursor: 'pointer' }}>Lihat Semua →</motion.span>
      </div>
      <GlassCard style={{ display: 'flex', alignItems: 'center', gap: 18, marginBottom: 24 }}>
        <ProgressRing percent={avgProgress} size={64} stroke={5} />
        <div style={{ flex: 1 }}>
          <div style={{ fontWeight: 700, fontSize: 15, color: THEME.colors.earth[800] }}>Penggalang Ramu</div>
          <div style={{ fontSize: 12, color: THEME.colors.muted, marginTop: 2 }}>{SKU_DATA.filter(s => s.progress === 100).length} dari {totalSKU} syarat terpenuhi</div>
          <ProgressBar percent={avgProgress} height={5} style={{ marginTop: 8 }} />
        </div>
      </GlassCard>

      {/* Activities */}
      <div style={{ fontFamily: THEME.fonts.display, fontSize: 18, fontWeight: 700, color: THEME.colors.earth[800], marginBottom: 14 }}>Kegiatan Mendatang</div>
      {ACTIVITIES_DATA.map((act, i) => (
        <GlassCard key={i} delay={0.1 * i} onClick={() => {}} style={{ display: 'flex', gap: 14, alignItems: 'center', marginBottom: 10 }}>
          <div style={{ width: 48, height: 48, borderRadius: THEME.radius.md, background: `${act.color}15`, display: 'flex', alignItems: 'center', justifyContent: 'center', fontSize: 22, flexShrink: 0 }}>
            {act.tag === 'Jambore' ? '🏕️' : act.tag === 'Rutin' ? '📋' : act.tag === 'Ujian' ? '📝' : '🤝'}
          </div>
          <div style={{ flex: 1, minWidth: 0 }}>
            <div style={{ fontWeight: 700, fontSize: 14, color: THEME.colors.earth[800] }}>{act.title}</div>
            <div style={{ fontSize: 11, color: THEME.colors.muted, marginTop: 2, overflow: 'hidden', textOverflow: 'ellipsis', whiteSpace: 'nowrap' }}>{act.desc}</div>
          </div>
          <div style={{ textAlign: 'right', flexShrink: 0 }}>
            <Chip label={act.tag} color={act.color} small />
            <div style={{ fontSize: 10, color: THEME.colors.muted, marginTop: 4, fontWeight: 600 }}>{act.date.split(' ')[0]}</div>
          </div>
        </GlassCard>
      ))}
    </PageWrapper>
  );
}

// ═══════════════════════════════════════════════════════════════
// PAGE: SKU & TKK
// ═══════════════════════════════════════════════════════════════
function SKUPage() {
  const [tingkat, setTingkat] = useState('Penggalang');
  const tabs = ['Siaga', 'Penggalang', 'Penegak', 'Pandega'];

  return (
    <PageWrapper>
      <SectionTitle title="SKU & TKK" subtitle="Syarat Kecakapan Umum & Tanda Kecakapan Khusus" />

      <div style={{ display: 'flex', gap: 8, marginBottom: 20, overflowX: 'auto', paddingBottom: 4 }}>
        {tabs.map(t => (
          <motion.span key={t} whileTap={{ scale: 0.95 }} onClick={() => setTingkat(t)}
            style={{
              padding: '8px 18px', borderRadius: THEME.radius.full, fontSize: 12, fontWeight: 700, cursor: 'pointer', whiteSpace: 'nowrap',
              background: tingkat === t ? THEME.colors.earth[800] : '#fff',
              color: tingkat === t ? THEME.colors.gold[400] : THEME.colors.earth[400],
              border: `2px solid ${tingkat === t ? THEME.colors.earth[800] : THEME.colors.earth[200]}`,
              transition: 'all 0.2s',
            }}
          >{t}</motion.span>
        ))}
      </div>

      {SKU_DATA.map((sku, i) => (
        <GlassCard key={sku.id} delay={i * 0.06} style={{ marginBottom: 12, borderLeft: `4px solid ${sku.color}` }}>
          <div style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'start', marginBottom: 8 }}>
            <div style={{ fontWeight: 700, fontSize: 14, color: THEME.colors.earth[800], flex: 1, paddingRight: 10 }}>{sku.title}</div>
            <Chip label={sku.category} color={sku.color} small />
          </div>
          <ProgressBar percent={sku.progress} color={sku.color} />
          <div style={{ fontSize: 11, color: THEME.colors.muted, marginTop: 6, fontWeight: 600 }}>
            {sku.progress === 100 ? '✅ Selesai' : sku.progress === 0 ? '⬜ Belum dimulai' : `${sku.progress}% tercapai`}
          </div>
        </GlassCard>
      ))}
    </PageWrapper>
  );
}

// ═══════════════════════════════════════════════════════════════
// PAGE: SANDI & ISYARAT
// ═══════════════════════════════════════════════════════════════
function SandiPage() {
  const [mode, setMode] = useState('morse');
  const [inputText, setInputText] = useState('');
  const [currentLetter, setCurrentLetter] = useState('A');

  const morseResult = useMemo(() => {
    return inputText.toUpperCase().split('').map(c => c === ' ' ? ' / ' : MORSE_MAP[c] || '').join('  ');
  }, [inputText]);

  const playMorse = useCallback(() => {
    if (!inputText) return;
    try {
      const ctx = new (window.AudioContext || window.webkitAudioContext)();
      let time = ctx.currentTime + 0.05;
      const dot = 0.06, dash = 0.18, gap = 0.06;
      inputText.toUpperCase().split('').forEach(char => {
        if (char === ' ') { time += 0.42; return; }
        const code = MORSE_MAP[char];
        if (!code) return;
        code.split('').forEach(sym => {
          const osc = ctx.createOscillator();
          const gain = ctx.createGain();
          osc.connect(gain); gain.connect(ctx.destination);
          osc.frequency.value = 680; gain.gain.value = 0.2;
          const dur = sym === '·' ? dot : sym === '−' ? dash : 0;
          if (dur > 0) { osc.start(time); osc.stop(time + dur); }
          time += dur + gap;
        });
        time += 0.18;
      });
    } catch(e) {}
  }, [inputText]);

  // Semaphore SVG
  const SemaphoreView = ({ letter }) => {
    const angles = SEMAPHORE_ANGLES[letter] || [270, 270];
    const armLen = 38;
    const cx = 60, cy = 55;
    const toRad = d => d * Math.PI / 180;
    const lx = cx + armLen * Math.cos(toRad(angles[0]));
    const ly = cy - armLen * Math.sin(toRad(angles[0]));
    const rx = cx + armLen * Math.cos(toRad(angles[1]));
    const ry = cy - armLen * Math.sin(toRad(angles[1]));

    return (
      <svg width="120" height="120" viewBox="0 0 120 110">
        <line x1={cx} y1={cy+30} x2={cx} y2={cy} stroke={THEME.colors.earth[500]} strokeWidth="3" strokeLinecap="round" />
        <circle cx={cx} cy={cy-8} r="8" fill={THEME.colors.earth[400]} />
        <motion.line x1={cx} y1={cy} x2={lx} y2={ly} stroke={THEME.colors.red[500]} strokeWidth="3" strokeLinecap="round"
          initial={false} animate={{ x2: lx, y2: ly }} transition={{ type: 'spring', stiffness: 200, damping: 15 }} />
        <motion.line x1={cx} y1={cy} x2={rx} y2={ry} stroke={THEME.colors.gold[500]} strokeWidth="3" strokeLinecap="round"
          initial={false} animate={{ x2: rx, y2: ry }} transition={{ type: 'spring', stiffness: 200, damping: 15 }} />
        <motion.rect x={lx-8} y={ly-8} width="14" height="14" rx="2" fill={THEME.colors.red[500]}
          initial={false} animate={{ x: lx-7, y: ly-7 }} transition={{ type: 'spring', stiffness: 200, damping: 15 }} />
        <motion.rect x={rx-8} y={ry-8} width="14" height="14" rx="2" fill={THEME.colors.gold[500]}
          initial={false} animate={{ x: rx-7, y: ry-7 }} transition={{ type: 'spring', stiffness: 200, damping: 15 }} />
      </svg>
    );
  };

  return (
    <PageWrapper>
      <SectionTitle title="Sandi & Isyarat" subtitle="Konverter interaktif dan referensi lengkap" />

      {/* Mode Selector */}
      <div style={{ display: 'grid', gridTemplateColumns: 'repeat(3, 1fr)', gap: 8, marginBottom: 20 }}>
        {[
          { id: 'morse', icon: '📡', name: 'Morse' },
          { id: 'semaphore', icon: '🚩', name: 'Semaphore' },
          { id: 'rumput', icon: '🌿', name: 'Sandi Kotak' },
        ].map(s => (
          <motion.div key={s.id} whileTap={{ scale: 0.96 }} onClick={() => setMode(s.id)}
            style={{
              background: mode === s.id ? THEME.colors.forest[50] : '#fff',
              border: `2px solid ${mode === s.id ? THEME.colors.forest[500] : THEME.colors.earth[100]}`,
              borderRadius: THEME.radius.md, padding: '14px 8px', textAlign: 'center', cursor: 'pointer',
              transition: 'all 0.2s',
            }}
          >
            <div style={{ fontSize: 24 }}>{s.icon}</div>
            <div style={{ fontSize: 12, fontWeight: 700, color: mode === s.id ? THEME.colors.forest[700] : THEME.colors.muted, marginTop: 2 }}>{s.name}</div>
          </motion.div>
        ))}
      </div>

      <AnimatePresence mode="wait">
        {mode === 'morse' && (
          <motion.div key="morse" initial={{ opacity: 0, x: 20 }} animate={{ opacity: 1, x: 0 }} exit={{ opacity: 0, x: -20 }}>
            <GlassCard style={{ marginBottom: 16 }}>
              <div style={{ fontSize: 11, fontWeight: 700, color: THEME.colors.muted, letterSpacing: 1, textTransform: 'uppercase', marginBottom: 8 }}>Konverter Morse</div>
              <input
                value={inputText} onChange={e => setInputText(e.target.value)}
                placeholder="Ketik teks di sini..."
                style={{
                  width: '100%', padding: '14px 16px', border: `2px solid ${THEME.colors.earth[200]}`,
                  borderRadius: THEME.radius.md, fontSize: 15, fontFamily: THEME.fonts.body,
                  background: THEME.colors.cream, outline: 'none', transition: 'border 0.2s', boxSizing: 'border-box',
                }}
                onFocus={e => e.target.style.borderColor = THEME.colors.forest[500]}
                onBlur={e => e.target.style.borderColor = THEME.colors.earth[200]}
              />
              <div style={{
                marginTop: 12, padding: 16, background: THEME.colors.earth[800],
                borderRadius: THEME.radius.md, color: THEME.colors.gold[400],
                fontFamily: THEME.fonts.mono, fontSize: 16, letterSpacing: 3,
                minHeight: 48, wordBreak: 'break-all', lineHeight: 1.6,
              }}>
                {morseResult || '· · · ·'}
              </div>
              <div style={{ display: 'flex', gap: 8, marginTop: 12 }}>
                <motion.button whileHover={{ scale: 1.02 }} whileTap={{ scale: 0.97 }} onClick={playMorse}
                  style={{ flex: 1, padding: 12, border: 'none', background: THEME.colors.forest[600], color: '#fff', borderRadius: THEME.radius.md, fontWeight: 700, cursor: 'pointer', fontSize: 13, fontFamily: THEME.fonts.body }}>
                  ▶ Putar Suara
                </motion.button>
                <motion.button whileHover={{ scale: 1.02 }} whileTap={{ scale: 0.97 }}
                  onClick={() => { setInputText('SOS'); }}
                  style={{ flex: 1, padding: 12, border: `2px solid ${THEME.colors.earth[300]}`, background: '#fff', color: THEME.colors.earth[700], borderRadius: THEME.radius.md, fontWeight: 700, cursor: 'pointer', fontSize: 13, fontFamily: THEME.fonts.body }}>
                  SOS Demo
                </motion.button>
              </div>
            </GlassCard>

            {/* Morse Table */}
            <div style={{ fontSize: 13, fontWeight: 700, color: THEME.colors.earth[700], marginBottom: 10 }}>Tabel Kode Morse</div>
            <div style={{ display: 'grid', gridTemplateColumns: 'repeat(6, 1fr)', gap: 5 }}>
              {Object.entries(MORSE_MAP).filter(([k]) => k.match(/[A-Z]/)).map(([letter, code]) => (
                <motion.div key={letter} whileTap={{ scale: 0.9 }}
                  onClick={() => setInputText(prev => prev + letter)}
                  style={{
                    background: '#fff', borderRadius: 8, padding: '8px 4px', textAlign: 'center',
                    boxShadow: THEME.shadow.sm, cursor: 'pointer',
                  }}>
                  <div style={{ fontWeight: 800, fontSize: 14, color: THEME.colors.earth[800] }}>{letter}</div>
                  <div style={{ fontFamily: THEME.fonts.mono, fontSize: 9, color: THEME.colors.forest[600], letterSpacing: 1, marginTop: 1 }}>{code}</div>
                </motion.div>
              ))}
            </div>
          </motion.div>
        )}

        {mode === 'semaphore' && (
          <motion.div key="semaphore" initial={{ opacity: 0, x: 20 }} animate={{ opacity: 1, x: 0 }} exit={{ opacity: 0, x: -20 }}>
            <GlassCard style={{ textAlign: 'center', marginBottom: 16 }}>
              <div style={{ fontSize: 11, fontWeight: 700, color: THEME.colors.muted, letterSpacing: 1, textTransform: 'uppercase', marginBottom: 8 }}>Isyarat Semaphore</div>
              <SemaphoreView letter={currentLetter} />
              <div style={{ fontFamily: THEME.fonts.display, fontSize: 48, fontWeight: 700, color: THEME.colors.earth[800], marginTop: 8 }}>{currentLetter}</div>
              <div style={{ fontSize: 12, color: THEME.colors.muted }}>Klik huruf di bawah untuk melihat isyarat</div>
            </GlassCard>
            <div style={{ display: 'grid', gridTemplateColumns: 'repeat(7, 1fr)', gap: 5 }}>
              {'ABCDEFGHIJKLMNOPQRSTUVWXYZ'.split('').map(l => (
                <motion.div key={l} whileTap={{ scale: 0.85 }} onClick={() => setCurrentLetter(l)}
                  style={{
                    background: currentLetter === l ? THEME.colors.forest[600] : '#fff',
                    color: currentLetter === l ? '#fff' : THEME.colors.earth[700],
                    borderRadius: 8, padding: '10px 0', textAlign: 'center',
                    fontWeight: 800, fontSize: 13, cursor: 'pointer',
                    boxShadow: THEME.shadow.sm,
                  }}>{l}</motion.div>
              ))}
            </div>
          </motion.div>
        )}

        {mode === 'rumput' && (
          <motion.div key="rumput" initial={{ opacity: 0, x: 20 }} animate={{ opacity: 1, x: 0 }} exit={{ opacity: 0, x: -20 }}>
            <GlassCard style={{ marginBottom: 16 }}>
              <div style={{ fontSize: 11, fontWeight: 700, color: THEME.colors.muted, letterSpacing: 1, textTransform: 'uppercase', marginBottom: 12 }}>Sandi Kotak (Pigpen Cipher)</div>
              <svg width="100%" viewBox="0 0 380 200">
                {/* Grid 1: TicTacToe */}
                <rect x="10" y="10" width="100" height="100" fill="none" stroke={THEME.colors.earth[400]} strokeWidth="2" rx="4"/>
                <line x1="43" y1="10" x2="43" y2="110" stroke={THEME.colors.earth[400]} strokeWidth="2"/>
                <line x1="77" y1="10" x2="77" y2="110" stroke={THEME.colors.earth[400]} strokeWidth="2"/>
                <line x1="10" y1="43" x2="110" y2="43" stroke={THEME.colors.earth[400]} strokeWidth="2"/>
                <line x1="10" y1="77" x2="110" y2="77" stroke={THEME.colors.earth[400]} strokeWidth="2"/>
                {['A','B','C','D','E','F','G','H','I'].map((l,i) => (
                  <text key={l} x={27 + (i%3)*34} y={32 + Math.floor(i/3)*34} textAnchor="middle" style={{ fontSize: 14, fill: THEME.colors.forest[700], fontWeight: 700, fontFamily: THEME.fonts.body }}>{l}</text>
                ))}
                {/* Grid 2: TicTacToe with dots */}
                <rect x="140" y="10" width="100" height="100" fill="none" stroke={THEME.colors.earth[400]} strokeWidth="2" rx="4"/>
                <line x1="173" y1="10" x2="173" y2="110" stroke={THEME.colors.earth[400]} strokeWidth="2"/>
                <line x1="207" y1="10" x2="207" y2="110" stroke={THEME.colors.earth[400]} strokeWidth="2"/>
                <line x1="140" y1="43" x2="240" y2="43" stroke={THEME.colors.earth[400]} strokeWidth="2"/>
                <line x1="140" y1="77" x2="240" y2="77" stroke={THEME.colors.earth[400]} strokeWidth="2"/>
                {['J','K','L','M','N','O','P','Q','R'].map((l,i) => {
                  const cx2 = 157 + (i%3)*34, cy2 = 27 + Math.floor(i/3)*34;
                  return (<g key={l}><text x={cx2} y={cy2} textAnchor="middle" style={{ fontSize: 14, fill: THEME.colors.forest[700], fontWeight: 700, fontFamily: THEME.fonts.body }}>{l}</text><circle cx={cx2} cy={cy2+6} r="2" fill={THEME.colors.red[500]}/></g>);
                })}
                {/* X grid */}
                <line x1="280" y1="10" x2="360" y2="110" stroke={THEME.colors.earth[400]} strokeWidth="2"/>
                <line x1="360" y1="10" x2="280" y2="110" stroke={THEME.colors.earth[400]} strokeWidth="2"/>
                {['S','T','U','V'].map((l,i) => {
                  const positions = [{x:320,y:28},{x:350,y:60},{x:320,y:92},{x:290,y:60}];
                  return <text key={l} x={positions[i].x} y={positions[i].y} textAnchor="middle" style={{ fontSize: 14, fill: THEME.colors.forest[700], fontWeight: 700, fontFamily: THEME.fonts.body }}>{l}</text>;
                })}
                <text x="190" y="140" textAnchor="middle" style={{ fontSize: 11, fill: THEME.colors.muted, fontFamily: THEME.fonts.body }}>Setiap huruf = bentuk kotak di sekelilingnya</text>
                <text x="190" y="160" textAnchor="middle" style={{ fontSize: 11, fill: THEME.colors.muted, fontFamily: THEME.fonts.body }}>Huruf dengan titik → ada titik di dalam simbol</text>
              </svg>
            </GlassCard>
            <GlassCard>
              <div style={{ fontWeight: 700, fontSize: 14, color: THEME.colors.earth[800], marginBottom: 8 }}>Cara Penggunaan</div>
              <div style={{ fontSize: 13, color: THEME.colors.muted, lineHeight: 1.7 }}>
                Setiap huruf diwakilkan oleh bentuk kotak yang mengitarinya di grid. Misalnya huruf "A" diwakili oleh bentuk ⌐ (sudut kanan bawah dari kotak pertama). Huruf J-R sama bentuknya dengan A-I tetapi ditambah titik di tengah.
              </div>
            </GlassCard>
          </motion.div>
        )}
      </AnimatePresence>
    </PageWrapper>
  );
}

// ═══════════════════════════════════════════════════════════════
// PAGE: KOMPAS & NAVIGASI
// ═══════════════════════════════════════════════════════════════
function KompasPage() {
  const [heading, setHeading] = useState(0);
  const [active, setActive] = useState(false);
  const springHeading = useSpring(0, { stiffness: 80, damping: 20 });

  useEffect(() => { springHeading.set(heading); }, [heading]);

  const startCompass = () => {
    if (active) return;
    setActive(true);
    if (typeof DeviceOrientationEvent !== 'undefined' && typeof DeviceOrientationEvent.requestPermission === 'function') {
      DeviceOrientationEvent.requestPermission().then(r => { if (r === 'granted') window.addEventListener('deviceorientation', handleOr); else simulate(); }).catch(simulate);
    } else if ('DeviceOrientationEvent' in window) {
      window.addEventListener('deviceorientation', handleOr);
      setTimeout(() => { if (heading === 0) simulate(); }, 2000);
    } else simulate();
  };

  const handleOr = (e) => {
    let h = e.webkitCompassHeading ?? e.alpha ?? 0;
    setHeading(Math.round(h));
  };

  const simulate = () => {
    let d = 0;
    setInterval(() => { d = (d + (Math.random() * 3 - 1.5) + 360) % 360; setHeading(Math.round(d)); }, 80);
  };

  const dirs = ['U', 'TL', 'T', 'TG', 'S', 'BD', 'B', 'BL'];
  const dirFull = ['Utara', 'Timur Laut', 'Timur', 'Tenggara', 'Selatan', 'Barat Daya', 'Barat', 'Barat Laut'];
  const dirIdx = Math.round(heading / 45) % 8;

  const rotate = useTransform(springHeading, v => `rotate(${-v}deg)`);

  return (
    <PageWrapper>
      <SectionTitle title="Kompas" subtitle="Navigasi digital & teknik orientasi alam" />

      <GlassCard style={{ textAlign: 'center', marginBottom: 24, padding: 28 }}>
        <div style={{ position: 'relative', width: 220, height: 220, margin: '0 auto 16px' }}>
          {/* Compass dial */}
          <motion.div style={{
            width: 220, height: 220, borderRadius: '50%',
            background: `conic-gradient(from 0deg, ${THEME.colors.earth[100]}, ${THEME.colors.earth[50]}, ${THEME.colors.earth[100]}, ${THEME.colors.earth[50]}, ${THEME.colors.earth[100]})`,
            border: `3px solid ${THEME.colors.earth[300]}`,
            boxShadow: `inset 0 0 20px rgba(0,0,0,0.04), ${THEME.shadow.lg}`,
            position: 'relative', rotate,
          }}>
            {['U', 'T', 'S', 'B'].map((d, i) => {
              const angle = i * 90;
              const rad = angle * Math.PI / 180;
              const x = 110 + 85 * Math.sin(rad);
              const y = 110 - 85 * Math.cos(rad);
              return <span key={d} style={{ position: 'absolute', left: x, top: y, transform: 'translate(-50%,-50%)', fontWeight: 800, fontSize: d === 'U' ? 20 : 16, color: d === 'U' ? THEME.colors.red[600] : THEME.colors.earth[600] }}>{d}</span>;
            })}
            {/* Tick marks */}
            {Array.from({ length: 36 }, (_, i) => {
              const angle = i * 10;
              const rad = angle * Math.PI / 180;
              const major = angle % 90 === 0;
              const x1 = 110 + 100 * Math.sin(rad), y1 = 110 - 100 * Math.cos(rad);
              const x2 = 110 + (major ? 88 : 94) * Math.sin(rad), y2 = 110 - (major ? 88 : 94) * Math.cos(rad);
              return <line key={i} x1={x1} y1={y1} x2={x2} y2={y2} stroke={THEME.colors.earth[300]} strokeWidth={major ? 2 : 1} style={{ position: 'absolute' }} />;
            })}
          </motion.div>

          {/* Needle (fixed — compass dial rotates) */}
          <div style={{ position: 'absolute', top: '50%', left: '50%', transform: 'translate(-50%, -50%)', zIndex: 2 }}>
            <svg width="24" height="100" viewBox="0 0 24 100" style={{ transform: 'translateY(-26px)' }}>
              <polygon points="12,0 6,45 18,45" fill={THEME.colors.red[600]} />
              <polygon points="12,100 6,55 18,55" fill={THEME.colors.earth[400]} />
            </svg>
          </div>

          {/* Center dot */}
          <div style={{ position: 'absolute', top: '50%', left: '50%', transform: 'translate(-50%,-50%)', width: 14, height: 14, background: THEME.colors.gold[500], borderRadius: '50%', zIndex: 3, boxShadow: `0 0 12px ${THEME.colors.gold[500]}55` }} />
        </div>

        <div style={{ fontFamily: THEME.fonts.mono, fontSize: 36, fontWeight: 700, color: THEME.colors.earth[800] }}>{heading}°</div>
        <div style={{ fontSize: 14, color: THEME.colors.muted, fontWeight: 600 }}>{dirFull[dirIdx]}</div>

        <motion.button
          whileHover={{ scale: 1.03 }} whileTap={{ scale: 0.97 }}
          onClick={startCompass}
          style={{
            marginTop: 16, padding: '12px 28px', border: 'none',
            background: active ? THEME.colors.forest[600] : THEME.colors.earth[700],
            color: '#fff', borderRadius: THEME.radius.md, fontWeight: 700,
            cursor: 'pointer', fontSize: 13, fontFamily: THEME.fonts.body,
          }}
        >
          {active ? '🧭 Kompas Aktif' : '🧭 Aktifkan Kompas'}
        </motion.button>
      </GlassCard>

      <div style={{ fontFamily: THEME.fonts.display, fontSize: 18, fontWeight: 700, color: THEME.colors.earth[800], marginBottom: 14 }}>Tips Navigasi Alam</div>
      {[
        { icon: '🌅', title: 'Posisi Matahari', desc: 'Terbit di Timur, terbenam di Barat. Tegak, tangan kanan ke arah terbit → Anda menghadap Utara.' },
        { icon: '🌙', title: 'Bintang Pari (Crux)', desc: 'Perpanjang garis panjang salib ×4.5 ke bawah untuk menemukan arah Selatan.' },
        { icon: '🕐', title: 'Metode Jam Analog', desc: 'Arahkan jarum jam ke matahari. Bagi dua sudut jarum jam & angka 12 → arah Selatan.' },
        { icon: '🏔️', title: 'Lumut & Vegetasi', desc: 'Lumut tumbuh lebih lebat di sisi lembap yang kurang sinar langsung.' },
      ].map((tip, i) => (
        <GlassCard key={i} delay={i * 0.08} style={{ display: 'flex', gap: 14, alignItems: 'start', marginBottom: 10 }}>
          <div style={{ fontSize: 28, flexShrink: 0 }}>{tip.icon}</div>
          <div>
            <div style={{ fontWeight: 700, fontSize: 14, color: THEME.colors.earth[800] }}>{tip.title}</div>
            <div style={{ fontSize: 12, color: THEME.colors.muted, lineHeight: 1.6, marginTop: 2 }}>{tip.desc}</div>
          </div>
        </GlassCard>
      ))}
    </PageWrapper>
  );
}

// ═══════════════════════════════════════════════════════════════
// PAGE: TALI TEMALI
// ═══════════════════════════════════════════════════════════════
function TaliPage() {
  const [selected, setSelected] = useState(null);
  const { completedSkills, toggleSkill, addXp } = useApp();

  return (
    <PageWrapper>
      <SectionTitle title="Tali Temali" subtitle={`${KNOTS_DATA.length} simpul dasar kepramukaan`} />

      <div style={{ display: 'grid', gridTemplateColumns: 'repeat(2, 1fr)', gap: 12, marginBottom: 16 }}>
        {KNOTS_DATA.map((knot, i) => {
          const done = completedSkills.includes(knot.id);
          return (
            <GlassCard key={knot.id} delay={i * 0.05} onClick={() => setSelected(knot)}
              style={{
                textAlign: 'center', position: 'relative',
                background: done ? THEME.colors.forest[50] : '#fff',
                border: `2px solid ${done ? THEME.colors.forest[300] : 'transparent'}`,
              }}
            >
              {done && <div style={{ position: 'absolute', top: 8, right: 8, fontSize: 14 }}>✅</div>}
              <div style={{ fontSize: 36, marginBottom: 6 }}>{knot.icon}</div>
              <div style={{ fontWeight: 700, fontSize: 13, color: THEME.colors.earth[800] }}>{knot.name}</div>
              <div style={{ fontSize: 11, color: THEME.colors.muted, fontStyle: 'italic' }}>{knot.eng}</div>
              <div style={{ display: 'flex', gap: 2, justifyContent: 'center', marginTop: 6 }}>
                {Array.from({ length: 3 }, (_, j) => (
                  <div key={j} style={{ width: 6, height: 6, borderRadius: 3, background: j < knot.difficulty ? THEME.colors.gold[500] : THEME.colors.earth[100] }} />
                ))}
              </div>
            </GlassCard>
          );
        })}
      </div>

      <AnimatePresence>
        {selected && (
          <motion.div
            initial={{ opacity: 0, y: 30 }}
            animate={{ opacity: 1, y: 0 }}
            exit={{ opacity: 0, y: 20 }}
            style={{
              position: 'fixed', inset: 0, zIndex: 300,
              background: 'rgba(0,0,0,0.5)', backdropFilter: 'blur(4px)',
              display: 'flex', alignItems: 'flex-end', justifyContent: 'center',
            }}
            onClick={() => setSelected(null)}
          >
            <motion.div
              initial={{ y: '100%' }}
              animate={{ y: 0 }}
              exit={{ y: '100%' }}
              transition={{ type: 'spring', damping: 25, stiffness: 200 }}
              onClick={e => e.stopPropagation()}
              style={{
                background: '#fff', borderRadius: `${THEME.radius.xl} ${THEME.radius.xl} 0 0`,
                padding: '28px 24px 40px', maxWidth: 480, width: '100%',
                maxHeight: '75vh', overflowY: 'auto',
              }}
            >
              <div style={{ width: 40, height: 4, background: THEME.colors.earth[200], borderRadius: 2, margin: '0 auto 20px' }} />
              <div style={{ textAlign: 'center', marginBottom: 16 }}>
                <div style={{ fontSize: 52 }}>{selected.icon}</div>
                <div style={{ fontFamily: THEME.fonts.display, fontSize: 26, fontWeight: 700, color: THEME.colors.earth[800], marginTop: 4 }}>{selected.name}</div>
                <div style={{ fontSize: 13, color: THEME.colors.muted, fontStyle: 'italic' }}>{selected.eng}</div>
                <Chip label={selected.use} color={THEME.colors.forest[600]} style={{ marginTop: 8 }} />
              </div>

              <div style={{ fontSize: 12, fontWeight: 700, color: THEME.colors.muted, letterSpacing: 1, textTransform: 'uppercase', marginBottom: 12 }}>Langkah-langkah</div>
              {selected.steps.map((step, j) => (
                <div key={j} style={{ display: 'flex', gap: 12, alignItems: 'start', padding: '10px 0', borderBottom: j < selected.steps.length - 1 ? `1px solid ${THEME.colors.earth[50]}` : 'none' }}>
                  <div style={{ width: 28, height: 28, background: THEME.colors.forest[600], color: '#fff', borderRadius: '50%', display: 'flex', alignItems: 'center', justifyContent: 'center', fontSize: 12, fontWeight: 700, flexShrink: 0 }}>{j + 1}</div>
                  <div style={{ fontSize: 13, color: THEME.colors.muted, lineHeight: 1.6 }}>{step}</div>
                </div>
              ))}

              <motion.button
                whileTap={{ scale: 0.97 }}
                onClick={() => { toggleSkill(selected.id); if (!completedSkills.includes(selected.id)) addXp(5); setSelected(null); }}
                style={{
                  marginTop: 20, width: '100%', padding: 14, border: 'none',
                  background: completedSkills.includes(selected.id) ? THEME.colors.earth[400] : THEME.colors.forest[600],
                  color: '#fff', borderRadius: THEME.radius.md, fontWeight: 700, cursor: 'pointer', fontSize: 14, fontFamily: THEME.fonts.body,
                }}
              >
                {completedSkills.includes(selected.id) ? '↩ Tandai Belum Dikuasai' : '✅ Tandai Sudah Dikuasai (+5 XP)'}
              </motion.button>
            </motion.div>
          </motion.div>
        )}
      </AnimatePresence>
    </PageWrapper>
  );
}

// ═══════════════════════════════════════════════════════════════
// PAGE: TRI SATYA & DASA DARMA
// ═══════════════════════════════════════════════════════════════
function DarmaPage() {
  const [expandedId, setExpandedId] = useState(null);

  return (
    <PageWrapper>
      <SectionTitle title="Kode Kehormatan" subtitle="Tri Satya & Dasa Darma Pramuka" />

      {/* Tri Satya */}
      <motion.div
        initial={{ opacity: 0, scale: 0.96 }}
        animate={{ opacity: 1, scale: 1 }}
        transition={{ duration: 0.5 }}
        style={{
          background: `linear-gradient(145deg, ${THEME.colors.earth[800]}, ${THEME.colors.forest[900]})`,
          borderRadius: THEME.radius.xl, padding: '28px 22px', marginBottom: 24,
          position: 'relative', overflow: 'hidden', boxShadow: THEME.shadow.xl,
        }}
      >
        <FloatingParticles count={4} />
        <div style={{ position: 'relative', zIndex: 1 }}>
          <div style={{ fontFamily: THEME.fonts.display, fontSize: 24, fontWeight: 700, color: THEME.colors.gold[400], marginBottom: 16, letterSpacing: 1 }}>TRI SATYA</div>
          <div style={{ fontSize: 14, lineHeight: 1.9, color: THEME.colors.earth[100] }}>
            Demi kehormatanku, aku berjanji akan bersungguh-sungguh:
            <br /><br />
            <strong style={{ color: THEME.colors.gold[300] }}>Satu</strong> — Menjalankan kewajibanku terhadap Tuhan Yang Maha Esa, NKRI, dan mengamalkan Pancasila.
            <br /><br />
            <strong style={{ color: THEME.colors.gold[300] }}>Dua</strong> — Menolong sesama hidup dan mempersiapkan diri membangun masyarakat.
            <br /><br />
            <strong style={{ color: THEME.colors.gold[300] }}>Tiga</strong> — Menepati Dasa Darma.
          </div>
        </div>
      </motion.div>

      {/* Dasa Darma */}
      <div style={{ fontFamily: THEME.fonts.display, fontSize: 20, fontWeight: 700, color: THEME.colors.earth[800], marginBottom: 14 }}>DASA DARMA</div>

      {DASA_DARMA.map((d, i) => (
        <motion.div key={d.id}
          initial={{ opacity: 0, x: -10 }}
          animate={{ opacity: 1, x: 0 }}
          transition={{ delay: i * 0.04 }}
        >
          <GlassCard onClick={() => setExpandedId(expandedId === d.id ? null : d.id)} style={{ display: 'flex', gap: 14, alignItems: 'center', marginBottom: 8 }}>
            <div style={{
              width: 40, height: 40,
              background: `linear-gradient(135deg, ${THEME.colors.forest[700]}, ${THEME.colors.forest[500]})`,
              color: '#fff', borderRadius: '50%',
              display: 'flex', alignItems: 'center', justifyContent: 'center',
              fontWeight: 800, fontSize: 14, flexShrink: 0,
              boxShadow: `0 2px 8px ${THEME.colors.forest[600]}44`,
            }}>
              {d.id}
            </div>
            <div style={{ flex: 1 }}>
              <div style={{ fontWeight: 700, fontSize: 14, color: THEME.colors.earth[800], lineHeight: 1.4 }}>{d.text}</div>
              <AnimatePresence>
                {expandedId === d.id && (
                  <motion.div
                    initial={{ height: 0, opacity: 0 }}
                    animate={{ height: 'auto', opacity: 1 }}
                    exit={{ height: 0, opacity: 0 }}
                    transition={{ duration: 0.2 }}
                    style={{ overflow: 'hidden' }}
                  >
                    <div style={{ fontSize: 12, color: THEME.colors.muted, marginTop: 6, lineHeight: 1.5 }}>{d.desc}</div>
                  </motion.div>
                )}
              </AnimatePresence>
            </div>
            <span style={{ fontSize: 20 }}>{d.icon}</span>
          </GlassCard>
        </motion.div>
      ))}
    </PageWrapper>
  );
}

// ═══════════════════════════════════════════════════════════════
// PAGE: P3K
// ═══════════════════════════════════════════════════════════════
function P3KPage() {
  const [category, setCategory] = useState('luka');
  const cats = [
    { id: 'luka', label: '🩸 Luka' },
    { id: 'patah', label: '🦴 Patah' },
    { id: 'gigitan', label: '🐍 Gigitan' },
    { id: 'darurat', label: '🚨 Darurat' },
  ];

  const urgencyColor = {
    darurat: { bg: THEME.colors.red[100], color: THEME.colors.red[600], label: '🔴 DARURAT' },
    sedang: { bg: '#FFE0B2', color: '#E65100', label: '🟠 SEDANG' },
    ringan: { bg: THEME.colors.forest[100], color: THEME.colors.forest[700], label: '🟢 RINGAN' },
  };

  return (
    <PageWrapper>
      <SectionTitle title="P3K" subtitle="Pertolongan Pertama Pada Kecelakaan" />

      <div style={{ display: 'flex', gap: 6, marginBottom: 20, overflowX: 'auto', paddingBottom: 4 }}>
        {cats.map(c => (
          <motion.span key={c.id} whileTap={{ scale: 0.95 }} onClick={() => setCategory(c.id)}
            style={{
              padding: '9px 16px', borderRadius: THEME.radius.full, fontSize: 12, fontWeight: 700, cursor: 'pointer', whiteSpace: 'nowrap',
              background: category === c.id ? THEME.colors.red[600] : '#fff',
              color: category === c.id ? '#fff' : THEME.colors.red[600],
              border: `2px solid ${THEME.colors.red[500]}`,
              transition: 'all 0.2s',
            }}
          >{c.label}</motion.span>
        ))}
      </div>

      <AnimatePresence mode="wait">
        <motion.div key={category} initial={{ opacity: 0, y: 10 }} animate={{ opacity: 1, y: 0 }} exit={{ opacity: 0, y: -10 }}>
          {(P3K_DATA[category] || []).map((item, i) => {
            const uc = urgencyColor[item.urgency];
            return (
              <GlassCard key={i} delay={i * 0.08} style={{ marginBottom: 14, borderLeft: `4px solid ${uc.color}` }}>
                <div style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'start', marginBottom: 8 }}>
                  <div style={{ display: 'flex', gap: 8, alignItems: 'center' }}>
                    <span style={{ fontSize: 22 }}>{item.emoji}</span>
                    <span style={{ fontWeight: 700, fontSize: 15, color: THEME.colors.earth[800] }}>{item.title}</span>
                  </div>
                  <Chip label={uc.label} color={uc.color} bg={uc.bg} small />
                </div>
                {item.steps.map((step, j) => (
                  <div key={j} style={{ display: 'flex', gap: 10, alignItems: 'start', marginBottom: 6 }}>
                    <span style={{ color: uc.color, fontWeight: 800, fontSize: 13, flexShrink: 0, marginTop: 1 }}>→</span>
                    <span style={{ fontSize: 13, color: THEME.colors.muted, lineHeight: 1.6 }}>{step}</span>
                  </div>
                ))}
              </GlassCard>
            );
          })}
        </motion.div>
      </AnimatePresence>
    </PageWrapper>
  );
}

// ═══════════════════════════════════════════════════════════════
// BOTTOM NAVIGATION
// ═══════════════════════════════════════════════════════════════
function BottomNav() {
  const { activeTab, navigate } = useApp();
  const tabs = [
    { id: 'home', icon: '🏠', label: 'Beranda' },
    { id: 'sku', icon: '🎖️', label: 'SKU' },
    { id: 'sandi', icon: '📡', label: 'Sandi' },
    { id: 'darma', icon: '⚜️', label: 'Darma' },
    { id: 'p3k', icon: '🩹', label: 'P3K' },
  ];

  return (
    <div style={{
      position: 'fixed', bottom: 0, left: '50%', transform: 'translateX(-50%)',
      maxWidth: 480, width: '100%', zIndex: 100,
      background: 'rgba(255,255,255,0.92)', backdropFilter: 'blur(20px)',
      display: 'flex', boxShadow: '0 -4px 20px rgba(0,0,0,0.06)',
      borderTop: `1px solid ${THEME.colors.earth[100]}`,
    }}>
      {tabs.map(tab => {
        const isActive = activeTab === tab.id;
        return (
          <motion.div key={tab.id}
            whileTap={{ scale: 0.9 }}
            onClick={() => navigate(tab.id)}
            style={{ flex: 1, padding: '10px 4px 14px', textAlign: 'center', cursor: 'pointer', position: 'relative' }}
          >
            {isActive && (
              <motion.div layoutId="nav-indicator"
                style={{ position: 'absolute', top: 0, left: '50%', transform: 'translateX(-50%)', width: 32, height: 3, background: THEME.colors.forest[600], borderRadius: '0 0 3px 3px' }}
                transition={{ type: 'spring', stiffness: 300, damping: 25 }}
              />
            )}
            <div style={{ fontSize: 22, filter: isActive ? 'none' : 'grayscale(0.6)', transition: 'filter 0.2s' }}>{tab.icon}</div>
            <div style={{ fontSize: 10, fontWeight: 700, color: isActive ? THEME.colors.forest[700] : THEME.colors.earth[400], transition: 'color 0.2s', marginTop: 1 }}>{tab.label}</div>
          </motion.div>
        );
      })}
    </div>
  );
}

// ═══════════════════════════════════════════════════════════════
// APP SHELL — Top Bar + Page Router
// ═══════════════════════════════════════════════════════════════
function TopBar() {
  const { navigate, activeTab } = useApp();
  const titles = { home: 'PRAMUKA', sku: 'SKU & TKK', sandi: 'SANDI', darma: 'DARMA', p3k: 'P3K', kompas: 'KOMPAS', tali: 'TALI TEMALI' };

  return (
    <div style={{
      position: 'sticky', top: 0, zIndex: 100,
      background: `linear-gradient(135deg, ${THEME.colors.earth[800]}, ${THEME.colors.forest[900]})`,
      padding: '14px 18px', display: 'flex', alignItems: 'center', justifyContent: 'space-between',
      boxShadow: '0 4px 20px rgba(0,0,0,0.15)',
    }}>
      <div style={{ display: 'flex', alignItems: 'center', gap: 12 }}>
        {activeTab !== 'home' && (
          <motion.span whileTap={{ scale: 0.85 }} onClick={() => navigate('home')} style={{ fontSize: 20, cursor: 'pointer', color: THEME.colors.earth[200] }}>←</motion.span>
        )}
        <div style={{ width: 36, height: 36, background: THEME.colors.gold[500], borderRadius: '50%', display: 'flex', alignItems: 'center', justifyContent: 'center', fontSize: 18, boxShadow: `0 2px 10px ${THEME.colors.gold[500]}44` }}>⚜️</div>
        <span style={{ fontFamily: THEME.fonts.display, color: THEME.colors.gold[400], fontSize: 18, fontWeight: 700, letterSpacing: 2 }}>{titles[activeTab] || 'PRAMUKA'}</span>
      </div>
      <div style={{ display: 'flex', gap: 8 }}>
        <motion.span whileTap={{ scale: 0.9 }} onClick={() => navigate('kompas')} style={{ fontSize: 18, cursor: 'pointer', padding: '4px 8px', background: 'rgba(255,255,255,0.08)', borderRadius: 8 }}>🧭</motion.span>
        <motion.span whileTap={{ scale: 0.9 }} onClick={() => navigate('tali')} style={{ fontSize: 18, cursor: 'pointer', padding: '4px 8px', background: 'rgba(255,255,255,0.08)', borderRadius: 8 }}>🪢</motion.span>
      </div>
    </div>
  );
}

function PageRouter() {
  const { activeTab } = useApp();
  const pages = { home: HomePage, sku: SKUPage, sandi: SandiPage, darma: DarmaPage, p3k: P3KPage, kompas: KompasPage, tali: TaliPage };
  const Page = pages[activeTab] || HomePage;
  return (
    <AnimatePresence mode="wait">
      <Page key={activeTab} />
    </AnimatePresence>
  );
}

// ═══════════════════════════════════════════════════════════════
// SPLASH SCREEN
// ═══════════════════════════════════════════════════════════════
function SplashScreen({ onDone }) {
  useEffect(() => { const t = setTimeout(onDone, 2600); return () => clearTimeout(t); }, [onDone]);

  return (
    <motion.div
      exit={{ opacity: 0 }}
      transition={{ duration: 0.5 }}
      style={{
        position: 'fixed', inset: 0, zIndex: 9999,
        background: `linear-gradient(145deg, ${THEME.colors.earth[900]}, ${THEME.colors.forest[900]})`,
        display: 'flex', alignItems: 'center', justifyContent: 'center', flexDirection: 'column',
      }}
    >
      <motion.div
        animate={{ scale: [1, 1.1, 1] }}
        transition={{ duration: 1.5, repeat: Infinity }}
        style={{
          width: 100, height: 100, background: THEME.colors.gold[500],
          borderRadius: '50%', display: 'flex', alignItems: 'center', justifyContent: 'center',
          fontSize: 50, boxShadow: THEME.shadow.glow(THEME.colors.gold[500]),
        }}
      >⚜️</motion.div>
      <motion.div
        initial={{ opacity: 0, y: 10 }}
        animate={{ opacity: 1, y: 0 }}
        transition={{ delay: 0.3 }}
        style={{ fontFamily: THEME.fonts.display, color: THEME.colors.gold[400], fontSize: 32, fontWeight: 700, letterSpacing: 6, marginTop: 20 }}
      >PRAMUKA</motion.div>
      <motion.div
        initial={{ opacity: 0 }}
        animate={{ opacity: 1 }}
        transition={{ delay: 0.6 }}
        style={{ color: THEME.colors.earth[300], fontSize: 12, letterSpacing: 3, marginTop: 8, textTransform: 'uppercase' }}
      >Aplikasi Kepanduan Digital</motion.div>
    </motion.div>
  );
}

// ═══════════════════════════════════════════════════════════════
// MAIN APP
// ═══════════════════════════════════════════════════════════════
export default function App() {
  const [showSplash, setShowSplash] = useState(true);

  return (
    <AppProvider>
      <div style={{
        maxWidth: 480, margin: '0 auto', minHeight: '100vh',
        background: THEME.colors.cream, position: 'relative',
        fontFamily: THEME.fonts.body, color: THEME.colors.ink,
        boxShadow: '-20px 0 60px rgba(0,0,0,0.02), 20px 0 60px rgba(0,0,0,0.02)',
      }}>
        <link href="https://fonts.googleapis.com/css2?family=Cormorant+Garamond:wght@500;600;700&family=Source+Sans+3:wght@400;500;600;700;800&family=IBM+Plex+Mono:wght@500;600;700&display=swap" rel="stylesheet" />

        <AnimatePresence>
          {showSplash && <SplashScreen onDone={() => setShowSplash(false)} />}
        </AnimatePresence>

        <TopBar />
        <PageRouter />
        <BottomNav />
      </div>
    </AppProvider>
  );
}
