import React, {useId, useState} from 'react';
import useBaseUrl from '@docusaurus/useBaseUrl';
import styles from './styles.module.css';

const DIRECT_WIRES = [
  {
    id: 'gnd',
    num: '1',
    signal: 'GND（棕 / 黑线）',
    shortName: '上针 · GND',
    boardSub: '靠近「舵机」丝印',
    color: '#78350f',
    softBg: 'rgba(120, 53, 15, 0.09)',
    leftPin: '上针（近「舵机」）',
    rightWire: '棕 / 黑线',
    guide:
      '第 1 根 GND（棕/黑线）：插底板 J6 / J7 / J8 最上方一针（靠近「舵机1~3」丝印），作为舵机负极参考地。',
  },
  {
    id: 'vcc',
    num: '2',
    signal: 'VCC（红线）',
    shortName: '中针 · 3.3V',
    boardSub: '板载空载直插',
    color: '#dc2626',
    softBg: 'rgba(220, 38, 38, 0.09)',
    leftPin: '中针（3.3V）',
    rightWire: '红线',
    guide:
      '第 2 根 VCC（红线）：插底板 J6 / J7 / J8 中间一针（VCC_3V3）；仅适合单只 9g 小舵机空载测试。',
  },
  {
    id: 'pwm',
    num: '3',
    signal: 'PWM（橙 / 黄线）',
    shortName: '下针 · PWM',
    boardSub: 'J6=PA5 / J7=PA1 / J8=PA2',
    color: '#ea580c',
    softBg: 'rgba(234, 88, 12, 0.1)',
    leftPin: '下针（近「J6~8」）',
    rightWire: '橙 / 黄线',
    guide:
      '第 3 根 PWM（橙/黄线）：插底板 J6 / J7 / J8 最下方一针（靠近「J6~8」丝印），接收 50 Hz（500~2500 us）控制脉冲。',
  },
];

const EXT5V_WIRES = [
  {
    id: 'gnd',
    num: '1',
    signal: 'GND 共地（棕 / 黑线）',
    shortName: '上针 · 共地 GND',
    boardSub: '接外接 5V 负极',
    color: '#78350f',
    softBg: 'rgba(120, 53, 15, 0.09)',
    leftPin: '上针 GND + 外接负极',
    rightWire: '棕 / 黑线',
    guide:
      '第 1 根 GND 共地：将外部 5V 电源负极同时接到舵机棕/黑线与底板 J6~8 上针（GND），保证 PWM 信号有共同参考地。',
  },
  {
    id: 'vcc',
    num: '2',
    signal: '外接 5V（红线）',
    shortName: '中针 · × 留空',
    boardSub: '严禁接外接 5V',
    color: '#dc2626',
    softBg: 'rgba(220, 38, 38, 0.09)',
    leftPin: '外部 +5V（中针悬空）',
    rightWire: '红线',
    guide:
      '第 2 根供电（红线）：直接连外部 5V 稳压电源正极；底板排针中针（3.3V）必须悬空留空，切勿将外部 5V 接入底板中针！',
  },
  {
    id: 'pwm',
    num: '3',
    signal: 'PWM（橙 / 黄线）',
    shortName: '下针 · PWM',
    boardSub: '仅接此信号线',
    color: '#ea580c',
    softBg: 'rgba(234, 88, 12, 0.1)',
    leftPin: '下针（近「J6~8」）',
    rightWire: '橙 / 黄线',
    guide:
      '第 3 根 PWM（橙/黄线）：单独接入底板 J6 / J7 / J8 最下方一针（PA5 / PA1 / PA2），仅传递控制信号。',
  },
];

const PIN_YS = [235, 257, 279];
const HEADER_XS = [291, 340, 390];
const PILL_YS = [116, 238, 360];

export default function ServoWiringGuide() {
  const uid = useId().replace(/[^a-zA-Z0-9_-]/g, '');
  const photoClipId = `f407-servo-clip-${uid}`;
  const cardShadowId = `f407-servo-shadow-${uid}`;

  const [powerMode, setPowerMode] = useState('direct');
  const [selectedId, setSelectedId] = useState(null);
  const [hoveredId, setHoveredId] = useState(null);

  const closeupUrl = useBaseUrl('/img/wiring/f407-servo-headers.webp');
  const isExt5v = powerMode === 'ext5v';
  const wires = isExt5v ? EXT5V_WIRES : DIRECT_WIRES;

  const activeId = hoveredId || selectedId;
  const activeWire = wires.find((w) => w.id === activeId) || null;
  const selectedIndex = wires.findIndex((w) => w.id === selectedId);

  const handleToggleWire = (id) => {
    setSelectedId((prev) => (prev === id ? null : id));
  };

  const handleStep = (delta) => {
    if (selectedIndex < 0) {
      setSelectedId(delta > 0 ? wires[0].id : wires[wires.length - 1].id);
      return;
    }
    const nextIdx = (selectedIndex + delta + wires.length) % wires.length;
    setSelectedId(wires[nextIdx].id);
  };

  const wireOpacity = (id) => (!activeId || activeId === id ? 1 : 0.2);

  return (
    <section className={styles.root} aria-label="SG90 舵机正立视角交互接线定位图">
      <div className={styles.header}>
        <div className={styles.headerTitleGroup}>
          <span className={styles.modePill}>SG90 · 3 根线</span>
          <span className={styles.headerTitle}>正立视角交互接线图（棕上、红中、橙下）</span>
        </div>

        <div className={styles.modeSwitch} role="group" aria-label="切换舵机供电接法">
          <button
            type="button"
            aria-pressed={!isExt5v}
            className={`${styles.modeBtn} ${!isExt5v ? styles.modeBtnActive : ''}`}
            onClick={() => setPowerMode('direct')}>
            单舵机直插（3.3V）
          </button>
          <button
            type="button"
            aria-pressed={isExt5v}
            className={`${styles.modeBtn} ${isExt5v ? styles.modeBtnActive : ''}`}
            onClick={() => setPowerMode('ext5v')}>
            大舵机外接 5V 共地
          </button>
        </div>
      </div>

      <div className={styles.stage}>
        {/* Left Panel: Upright Baseboard Closeup (J6 / J7 / J8 + M3 conflict) */}
        <div className={styles.panel}>
          <div className={styles.panelHead}>
            <span className={styles.panelTitle}>底板端 · J6 / J7 / J8 舵机排针（正立放大）</span>
            <span className={styles.panelSub}>
              与上方底板图同向正立：三路排针针序完全一致，先拔除左侧 M3 红色全彩 LED
            </span>
          </div>

          <div className={styles.svgWrap}>
            <svg
              className={styles.wiringSvg}
              viewBox="0 0 880 620"
              role="img"
              aria-label="底板正立局部放大图：标注 J6、J7、J8 三路舵机排针从上到下依次为 GND、3.3V、PWM，左侧 M3 全彩 LED 需提前拔除">
              <defs>
                <clipPath id={photoClipId}>
                  <rect x="16" y="58" width="540" height="504" rx="16" />
                </clipPath>
                <filter id={cardShadowId} x="-8%" y="-10%" width="116%" height="124%">
                  <feDropShadow dx="0" dy="6" stdDeviation="7" floodColor="#0f172a" floodOpacity="0.14" />
                </filter>
              </defs>

              {/* Upright baseboard closeup photo */}
              <g clipPath={`url(#${photoClipId})`}>
                <image href={closeupUrl} x="16" y="58" width="540" height="504" />
              </g>
              <rect
                x="16"
                y="58"
                width="540"
                height="504"
                rx="16"
                fill="none"
                stroke="#94a3b8"
                strokeWidth="2.5"
                strokeOpacity="0.55"
              />

              {/* Top upright orientation pill */}
              <g style={{opacity: activeId ? 0.55 : 0.98}}>
                <rect x="150" y="10" width="382" height="38" rx="11" fill="#ecfdf5" stroke="#059669" strokeWidth="2.6" />
                <text
                  x="341"
                  y="30"
                  textAnchor="middle"
                  dominantBaseline="central"
                  fontSize="20"
                  fontWeight="800"
                  fill="#047857"
                  fontFamily="Inter, 'Microsoft YaHei', sans-serif">
                  正面正立：J6 / J7 / J8 三路针序相同
                </text>
              </g>

              {/* Highlight frame around J6 / J7 / J8 3x3 headers */}
              <rect
                x="266"
                y="194"
                width="148"
                height="118"
                rx="12"
                fill="none"
                stroke="#38bdf8"
                strokeWidth="4"
                strokeDasharray="8 5"
              />

              {/* Red conflict frame on M3 RGB LED */}
              <g style={{opacity: activeId ? 0.35 : 0.96}}>
                <rect
                  x="22"
                  y="272"
                  width="156"
                  height="182"
                  rx="12"
                  fill="rgba(239, 68, 68, 0.14)"
                  stroke="#ef4444"
                  strokeWidth="4"
                  strokeDasharray="8 5"
                />
                <line
                  x1="100"
                  y1="454"
                  x2="100"
                  y2="572"
                  stroke="#ffffff"
                  strokeWidth="6"
                  strokeLinecap="round"
                />
                <line
                  x1="100"
                  y1="454"
                  x2="100"
                  y2="572"
                  stroke="#dc2626"
                  strokeWidth="3.5"
                  strokeLinecap="round"
                />
                <circle cx="100" cy="454" r="5.5" fill="#dc2626" stroke="#ffffff" strokeWidth="2.2" />
                <rect x="20" y="572" width="356" height="40" rx="11" fill="#fef2f2" stroke="#dc2626" strokeWidth="2.6" />
                <text
                  x="198"
                  y="593"
                  textAnchor="middle"
                  dominantBaseline="central"
                  fontSize="20"
                  fontWeight="800"
                  fill="#b91c1c"
                  fontFamily="Inter, 'Microsoft YaHei', sans-serif">
                  × 实验前先拔除左侧 M3 全彩 LED
                </text>
              </g>

              {/* 3 Interactive pin rows spanning J6 / J7 / J8 to right callout pills */}
              {wires.map((w, idx) => {
                const pinY = PIN_YS[idx];
                const pillY = PILL_YS[idx];
                const pillMidY = pillY + 41;
                const isUnusedBoardPin = isExt5v && w.id === 'vcc';
                const rowActive = activeId === w.id;
                const op = wireOpacity(w.id);
                const strokeColor = isUnusedBoardPin ? '#94a3b8' : w.color;

                return (
                  <g
                    key={w.id}
                    className={styles.interactivePin}
                    style={{opacity: op}}
                    onMouseEnter={() => setHoveredId(w.id)}
                    onMouseLeave={() => setHoveredId(null)}
                    onClick={() => handleToggleWire(w.id)}>
                    {/* Horizontal guide linking J6, J7, J8 pins at the same row */}
                    <line
                      x1={HEADER_XS[0]}
                      y1={pinY}
                      x2={HEADER_XS[2]}
                      y2={pinY}
                      stroke="#ffffff"
                      strokeWidth="5.5"
                      strokeOpacity="0.88"
                      strokeLinecap="round"
                    />
                    <line
                      x1={HEADER_XS[0]}
                      y1={pinY}
                      x2={HEADER_XS[2]}
                      y2={pinY}
                      stroke={strokeColor}
                      strokeWidth={rowActive ? 3.8 : 2.8}
                      strokeDasharray={isUnusedBoardPin ? '6 4' : undefined}
                      strokeLinecap="round"
                    />

                    {/* Smooth Bézier trace from J8 pin out to right interactive pill */}
                    <path
                      d={`M ${HEADER_XS[2] + 6} ${pinY} C 482 ${pinY}, 498 ${pillMidY}, 574 ${pillMidY}`}
                      fill="none"
                      stroke="#ffffff"
                      strokeWidth="7.5"
                      strokeLinecap="round"
                      strokeOpacity="0.92"
                    />
                    <path
                      d={`M ${HEADER_XS[2] + 6} ${pinY} C 482 ${pinY}, 498 ${pillMidY}, 574 ${pillMidY}`}
                      fill="none"
                      stroke={strokeColor}
                      strokeWidth={rowActive ? 4.8 : 3.5}
                      strokeDasharray={isUnusedBoardPin ? '7 5' : undefined}
                      strokeLinecap="round"
                    />

                    {/* Pin dots on J6, J7, J8 */}
                    {HEADER_XS.map((hx, colIdx) => (
                      <circle
                        key={hx}
                        cx={hx}
                        cy={pinY}
                        r={rowActive ? 7.5 : colIdx === 0 ? 6.5 : 5.5}
                        fill={isUnusedBoardPin ? '#f1f5f9' : strokeColor}
                        stroke="#ffffff"
                        strokeWidth="2.4"
                      />
                    ))}

                    {/* Right interactive pin pill */}
                    <rect
                      x="574"
                      y={pillY}
                      width="290"
                      height="82"
                      rx="14"
                      fill={rowActive ? strokeColor : isUnusedBoardPin ? '#f8fafc' : '#ffffff'}
                      stroke={strokeColor}
                      strokeWidth={rowActive ? 3.8 : 2.8}
                      strokeDasharray={isUnusedBoardPin ? '7 5' : undefined}
                      filter={`url(#${cardShadowId})`}
                    />
                    <circle
                      cx="608"
                      cy={pillMidY}
                      r="18"
                      fill={rowActive ? '#ffffff' : strokeColor}
                    />
                    <text
                      x="608"
                      y={pillMidY + 1}
                      textAnchor="middle"
                      dominantBaseline="central"
                      fontSize="21"
                      fontWeight="900"
                      fill={rowActive ? strokeColor : '#ffffff'}
                      fontFamily="ui-monospace, Consolas, sans-serif">
                      {isUnusedBoardPin ? '×' : w.num}
                    </text>
                    <text
                      x="638"
                      y={pillY + 30}
                      dominantBaseline="central"
                      fontSize="24"
                      fontWeight="900"
                      fill={rowActive ? '#ffffff' : isUnusedBoardPin ? '#64748b' : '#0f2942'}
                      fontFamily="Inter, 'Microsoft YaHei', sans-serif">
                      {w.shortName}
                    </text>
                    <text
                      x="638"
                      y={pillY + 60}
                      dominantBaseline="central"
                      fontSize="17"
                      fontWeight="700"
                      fill={rowActive ? 'rgba(255,255,255,0.92)' : isUnusedBoardPin ? '#94a3b8' : '#475569'}
                      fontFamily="ui-monospace, Consolas, 'Microsoft YaHei', sans-serif">
                      {w.boardSub}
                    </text>
                  </g>
                );
              })}

              {/* Small note under right pills */}
              <rect
                x="574"
                y="474"
                width="290"
                height="86"
                rx="13"
                fill="#eff6ff"
                stroke="#0284c7"
                strokeWidth="2.2"
                style={{opacity: activeId ? 0.45 : 0.96}}
              />
              <text
                x="719"
                y="504"
                textAnchor="middle"
                dominantBaseline="central"
                fontSize="19"
                fontWeight="800"
                fill="#0369a1"
                fontFamily="Inter, 'Microsoft YaHei', sans-serif">
                三路排针同时输出 50 Hz
              </text>
              <text
                x="719"
                y="534"
                textAnchor="middle"
                dominantBaseline="central"
                fontSize="17"
                fontWeight="700"
                fill="#0284c7"
                fontFamily="ui-monospace, Consolas, sans-serif">
                J6=PA5 · J7=PA1 · J8=PA2
              </text>
            </svg>
          </div>
        </div>

        {/* Right Panel: SG90 Servo 3-Wire Color Order & Power Mode Diagram */}
        <div className={styles.panel}>
          <div className={styles.panelHead}>
            <span className={styles.panelTitle}>
              {isExt5v ? '外接 5V 共地接法 · 多路/带载舵机' : 'SG90 舵机端 · 3 针排线色序与插法'}
            </span>
            <span className={styles.panelSub}>
              {isExt5v
                ? '外部 5V 单独供电并与底板 GND 共地，底板中针 3.3V 必须悬空不接'
                : '正立对准排针垂直插下：棕/黑在上、红居中、橙/黄在下（切勿反插）'}
            </span>
          </div>

          <div className={styles.svgWrap}>
            {!isExt5v ? (
              <svg
                className={styles.wiringSvg}
                viewBox="0 0 880 620"
                role="img"
                aria-label="SG90 舵机单舵机直插示意图：上针接棕/黑线 GND，中针接红线 3.3V，下针接橙/黄线 PWM">
                {/* Left stylized upright J6 header block */}
                <rect x="44" y="102" width="174" height="332" rx="18" fill="#1e293b" stroke="#334155" strokeWidth="3" />
                <text
                  x="131"
                  y="142"
                  textAnchor="middle"
                  dominantBaseline="central"
                  fontSize="24"
                  fontWeight="800"
                  fill="#f8fafc"
                  fontFamily="Inter, 'Microsoft YaHei', sans-serif">
                  舵机1
                </text>
                <text
                  x="131"
                  y="398"
                  textAnchor="middle"
                  dominantBaseline="central"
                  fontSize="24"
                  fontWeight="800"
                  fill="#38bdf8"
                  fontFamily="ui-monospace, Consolas, sans-serif">
                  J6 (PA5)
                </text>

                {/* 3 metallic pins inside the upright header */}
                {[
                  {id: 'gnd', y: 196, label: 'GND', color: '#78350f'},
                  {id: 'vcc', y: 268, label: '3.3V', color: '#dc2626'},
                  {id: 'pwm', y: 340, label: 'PWM', color: '#ea580c'},
                ].map((p) => (
                  <g key={p.id} style={{opacity: wireOpacity(p.id)}}>
                    <rect x="64" y={p.y - 22} width="134" height="44" rx="10" fill="#0f172a" stroke={p.color} strokeWidth="2.8" />
                    <text
                      x="114"
                      y={p.y + 1}
                      textAnchor="middle"
                      dominantBaseline="central"
                      fontSize="21"
                      fontWeight="800"
                      fill="#f8fafc"
                      fontFamily="ui-monospace, Consolas, sans-serif">
                      {p.label}
                    </text>
                    <rect x="164" y={p.y - 9} width="18" height="18" rx="3" fill="#eab308" stroke="#fef08a" strokeWidth="2" />
                  </g>
                ))}

                {/* 3 Colored Servo Wires + Interactive Labels */}
                {[
                  {id: 'gnd', num: '1', y: 196, color: '#78350f', text: '棕 / 黑线 · GND'},
                  {id: 'vcc', num: '2', y: 268, color: '#dc2626', text: '红线 · VCC (3.3V)'},
                  {id: 'pwm', num: '3', y: 340, color: '#ea580c', text: '橙 / 黄线 · PWM'},
                ].map((w) => {
                  const rowActive = activeId === w.id;
                  return (
                    <g
                      key={w.id}
                      className={styles.interactivePin}
                      style={{opacity: wireOpacity(w.id)}}
                      onMouseEnter={() => setHoveredId(w.id)}
                      onMouseLeave={() => setHoveredId(null)}
                      onClick={() => handleToggleWire(w.id)}>
                      {/* Wire line from header pin through plug to SG90 body */}
                      <path
                        d={`M 182 ${w.y} L 610 ${w.y}`}
                        fill="none"
                        stroke="#ffffff"
                        strokeWidth={rowActive ? 15 : 12}
                        strokeLinecap="round"
                      />
                      <path
                        d={`M 182 ${w.y} L 610 ${w.y}`}
                        fill="none"
                        stroke={w.color}
                        strokeWidth={rowActive ? 9.5 : 7}
                        strokeLinecap="round"
                      />
                      {/* Center label pill */}
                      <rect
                        x="306"
                        y={w.y - 23}
                        width="238"
                        height="46"
                        rx="23"
                        fill={rowActive ? w.color : '#ffffff'}
                        stroke={w.color}
                        strokeWidth="3"
                      />
                      <circle cx="332" cy={w.y} r="15" fill={rowActive ? '#ffffff' : w.color} />
                      <text
                        x="332"
                        y={w.y + 1}
                        textAnchor="middle"
                        dominantBaseline="central"
                        fontSize="19"
                        fontWeight="900"
                        fill={rowActive ? w.color : '#ffffff'}
                        fontFamily="ui-monospace, Consolas, sans-serif">
                        {w.num}
                      </text>
                      <text
                        x="438"
                        y={w.y + 1}
                        textAnchor="middle"
                        dominantBaseline="central"
                        fontSize="20"
                        fontWeight="800"
                        fill={rowActive ? '#ffffff' : w.color}
                        fontFamily="Inter, 'Microsoft YaHei', sans-serif">
                        {w.text}
                      </text>
                    </g>
                  );
                })}

                {/* Black 3-Pin DuPont connector shell */}
                <rect x="228" y="164" width="54" height="208" rx="9" fill="#0f172a" stroke="#475569" strokeWidth="2.8" />
                <rect x="242" y="182" width="24" height="28" rx="3" fill="#334155" />
                <rect x="242" y="254" width="24" height="28" rx="3" fill="#334155" />
                <rect x="242" y="326" width="24" height="28" rx="3" fill="#334155" />
                <text
                  x="255"
                  y="404"
                  textAnchor="middle"
                  fontSize="17"
                  fontWeight="800"
                  className={styles.svgSubText}
                  fontFamily="Inter, 'Microsoft YaHei', sans-serif">
                  3P 黑壳
                </text>

                {/* Crisp SG90 9g Micro Servo Graphic */}
                <g>
                  {/* Mounting ears */}
                  <rect x="598" y="220" width="246" height="28" rx="8" fill="#1d4ed8" stroke="#1e3a8a" strokeWidth="3" />
                  {/* Main blue translucent body */}
                  <rect x="616" y="164" width="210" height="208" rx="16" fill="#2563eb" stroke="#1e3a8a" strokeWidth="3.2" />
                  <rect x="630" y="182" width="182" height="172" rx="10" fill="#3b82f6" fillOpacity="0.45" />
                  {/* White output gear shaft + servo horn */}
                  <circle cx="721" cy="222" r="28" fill="#e2e8f0" stroke="#1e3a8a" strokeWidth="3" />
                  <rect x="655" y="210" width="132" height="24" rx="12" fill="#ffffff" stroke="#475569" strokeWidth="2.6" />
                  <circle cx="721" cy="222" r="9" fill="#94a3b8" stroke="#334155" strokeWidth="2" />
                  {/* 0-180 arc indicator */}
                  <path
                    d="M 672 152 A 54 54 0 0 1 770 152"
                    fill="none"
                    stroke="#0284c7"
                    strokeWidth="3.5"
                    strokeDasharray="6 4"
                  />
                  <text
                    x="721"
                    y="126"
                    textAnchor="middle"
                    fontSize="19"
                    fontWeight="800"
                    fill="#0284c7"
                    fontFamily="ui-monospace, Consolas, sans-serif">
                    0° ↔ 180°
                  </text>
                  <text
                    x="721"
                    y="296"
                    textAnchor="middle"
                    dominantBaseline="central"
                    fontSize="26"
                    fontWeight="900"
                    fill="#ffffff"
                    fontFamily="ui-monospace, Consolas, sans-serif">
                    SG90 9g
                  </text>
                  <text
                    x="721"
                    y="330"
                    textAnchor="middle"
                    dominantBaseline="central"
                    fontSize="18"
                    fontWeight="700"
                    fill="#dbeafe"
                    fontFamily="ui-monospace, Consolas, sans-serif">
                    50 Hz · 500~2500 us
                  </text>
                </g>

                {/* Bottom anti-reversal cue card */}
                <rect x="34" y="486" width="812" height="106" rx="16" fill="#fffbeb" stroke="#f59e0b" strokeWidth="2.8" />
                <text
                  x="440"
                  y="524"
                  textAnchor="middle"
                  dominantBaseline="central"
                  fontSize="23"
                  fontWeight="900"
                  fill="#b45309"
                  fontFamily="Inter, 'Microsoft YaHei', sans-serif">
                  防反插口诀：棕(黑)朝上靠「舵机」 · 红居中 · 橙(黄)朝下靠「J6~8」
                </text>
                <text
                  x="440"
                  y="562"
                  textAnchor="middle"
                  dominantBaseline="central"
                  fontSize="19"
                  fontWeight="700"
                  fill="#92400e"
                  fontFamily="Inter, 'Microsoft YaHei', sans-serif">
                  中针 3.3V 仅适合单只 9g 小舵机空载体验；多路或带负载请切换右上角「大舵机外接 5V 共地」
                </text>
              </svg>
            ) : (
              <svg
                className={styles.wiringSvg}
                viewBox="0 0 880 620"
                role="img"
                aria-label="大舵机外接 5V 共地接法示意图：外部 5V 正极直连舵机红线且底板中针 3.3V 悬空不接，外部负极同时接舵机棕/黑线与底板 J6 上针 GND 共地，橙/黄信号线接底板下针 PWM">
                {/* Left upright J6 header block */}
                <rect x="34" y="136" width="166" height="304" rx="18" fill="#1e293b" stroke="#334155" strokeWidth="3" />
                <text
                  x="117"
                  y="172"
                  textAnchor="middle"
                  dominantBaseline="central"
                  fontSize="22"
                  fontWeight="800"
                  fill="#f8fafc"
                  fontFamily="Inter, 'Microsoft YaHei', sans-serif">
                  底板 J6~8
                </text>

                {/* Header pins: GND active, 3.3V explicitly UNCONNECTED, PWM active */}
                <g style={{opacity: wireOpacity('gnd')}}>
                  <rect x="52" y="200" width="130" height="44" rx="10" fill="#0f172a" stroke="#78350f" strokeWidth="2.8" />
                  <text
                    x="100"
                    y="223"
                    textAnchor="middle"
                    dominantBaseline="central"
                    fontSize="20"
                    fontWeight="800"
                    fill="#f8fafc"
                    fontFamily="ui-monospace, Consolas, sans-serif">
                    上针 GND
                  </text>
                  <rect x="152" y="213" width="16" height="16" rx="3" fill="#eab308" />
                </g>

                <g style={{opacity: activeId && activeId !== 'vcc' ? 0.25 : 0.92}}>
                  <rect
                    x="52"
                    y="272"
                    width="130"
                    height="44"
                    rx="10"
                    fill="#334155"
                    stroke="#94a3b8"
                    strokeWidth="2.4"
                    strokeDasharray="6 4"
                  />
                  <text
                    x="117"
                    y="295"
                    textAnchor="middle"
                    dominantBaseline="central"
                    fontSize="19"
                    fontWeight="800"
                    fill="#cbd5e1"
                    fontFamily="Inter, 'Microsoft YaHei', sans-serif">
                    × 3.3V 留空
                  </text>
                </g>

                <g style={{opacity: wireOpacity('pwm')}}>
                  <rect x="52" y="344" width="130" height="44" rx="10" fill="#0f172a" stroke="#ea580c" strokeWidth="2.8" />
                  <text
                    x="100"
                    y="367"
                    textAnchor="middle"
                    dominantBaseline="central"
                    fontSize="20"
                    fontWeight="800"
                    fill="#f8fafc"
                    fontFamily="ui-monospace, Consolas, sans-serif">
                    下针 PWM
                  </text>
                  <rect x="152" y="357" width="16" height="16" rx="3" fill="#eab308" />
                </g>

                {/* External 5V Power Supply Box */}
                <rect x="284" y="26" width="276" height="122" rx="16" fill="#ffffff" stroke="#dc2626" strokeWidth="3" />
                <text
                  x="422"
                  y="60"
                  textAnchor="middle"
                  dominantBaseline="central"
                  fontSize="23"
                  fontWeight="900"
                  fill="#0f2942"
                  fontFamily="Inter, 'Microsoft YaHei', sans-serif">
                  外部 5V 稳压电源
                </text>
                <text
                  x="422"
                  y="90"
                  textAnchor="middle"
                  dominantBaseline="central"
                  fontSize="17"
                  fontWeight="700"
                  fill="#64748b"
                  fontFamily="Inter, 'Microsoft YaHei', sans-serif">
                  建议 ≥ 1A / 路（与底板独立供电）
                </text>
                <rect x="308" y="108" width="96" height="30" rx="8" fill="#fef3c7" stroke="#78350f" strokeWidth="2" />
                <text
                  x="356"
                  y="124"
                  textAnchor="middle"
                  dominantBaseline="central"
                  fontSize="17"
                  fontWeight="900"
                  fill="#78350f"
                  fontFamily="ui-monospace, Consolas, sans-serif">
                  GND (-)
                </text>
                <rect x="440" y="108" width="96" height="30" rx="8" fill="#fee2e2" stroke="#dc2626" strokeWidth="2" />
                <text
                  x="488"
                  y="124"
                  textAnchor="middle"
                  dominantBaseline="central"
                  fontSize="17"
                  fontWeight="900"
                  fill="#dc2626"
                  fontFamily="ui-monospace, Consolas, sans-serif">
                  +5V (+)
                </text>

                {/* Wire 1: Common GND (External GND -> branches left to J6 GND AND right to Servo Brown) */}
                <g
                  className={styles.interactivePin}
                  style={{opacity: wireOpacity('gnd')}}
                  onMouseEnter={() => setHoveredId('gnd')}
                  onMouseLeave={() => setHoveredId(null)}
                  onClick={() => handleToggleWire('gnd')}>
                  <path
                    d="M 356 138 L 356 222 L 170 222 M 356 222 L 626 222"
                    fill="none"
                    stroke="#ffffff"
                    strokeWidth="12"
                    strokeLinecap="round"
                    strokeLinejoin="round"
                  />
                  <path
                    d="M 356 138 L 356 222 L 170 222 M 356 222 L 626 222"
                    fill="none"
                    stroke="#78350f"
                    strokeWidth={activeId === 'gnd' ? 8.5 : 6.5}
                    strokeLinecap="round"
                    strokeLinejoin="round"
                  />
                  <circle cx="356" cy="222" r="9" fill="#78350f" stroke="#ffffff" strokeWidth="3" />
                  <rect
                    x="220"
                    y="170"
                    width="124"
                    height="36"
                    rx="18"
                    fill={activeId === 'gnd' ? '#78350f' : '#ffffff'}
                    stroke="#78350f"
                    strokeWidth="2.6"
                  />
                  <text
                    x="282"
                    y="189"
                    textAnchor="middle"
                    dominantBaseline="central"
                    fontSize="18"
                    fontWeight="900"
                    fill={activeId === 'gnd' ? '#ffffff' : '#78350f'}>
                    1 必须共地
                  </text>
                </g>

                {/* Wire 2: External +5V -> Servo Red ONLY (isolated from board 3.3V!) */}
                <g
                  className={styles.interactivePin}
                  style={{opacity: wireOpacity('vcc')}}
                  onMouseEnter={() => setHoveredId('vcc')}
                  onMouseLeave={() => setHoveredId(null)}
                  onClick={() => handleToggleWire('vcc')}>
                  <path
                    d="M 488 138 L 488 294 L 626 294"
                    fill="none"
                    stroke="#ffffff"
                    strokeWidth="12"
                    strokeLinecap="round"
                    strokeLinejoin="round"
                  />
                  <path
                    d="M 488 138 L 488 294 L 626 294"
                    fill="none"
                    stroke="#dc2626"
                    strokeWidth={activeId === 'vcc' ? 8.5 : 6.5}
                    strokeLinecap="round"
                    strokeLinejoin="round"
                  />
                  <rect
                    x="224"
                    y="272"
                    width="234"
                    height="42"
                    rx="21"
                    fill={activeId === 'vcc' ? '#dc2626' : '#fef2f2'}
                    stroke="#dc2626"
                    strokeWidth="2.6"
                    strokeDasharray="6 4"
                  />
                  <text
                    x="341"
                    y="294"
                    textAnchor="middle"
                    dominantBaseline="central"
                    fontSize="18"
                    fontWeight="900"
                    fill={activeId === 'vcc' ? '#ffffff' : '#b91c1c'}>
                    2 中针留空，红线直连 +5V
                  </text>
                </g>

                {/* Wire 3: Board J6 PWM -> Servo Orange */}
                <g
                  className={styles.interactivePin}
                  style={{opacity: wireOpacity('pwm')}}
                  onMouseEnter={() => setHoveredId('pwm')}
                  onMouseLeave={() => setHoveredId(null)}
                  onClick={() => handleToggleWire('pwm')}>
                  <path
                    d="M 170 366 L 626 366"
                    fill="none"
                    stroke="#ffffff"
                    strokeWidth="12"
                    strokeLinecap="round"
                  />
                  <path
                    d="M 170 366 L 626 366"
                    fill="none"
                    stroke="#ea580c"
                    strokeWidth={activeId === 'pwm' ? 8.5 : 6.5}
                    strokeLinecap="round"
                  />
                  <rect
                    x="284"
                    y="344"
                    width="244"
                    height="44"
                    rx="22"
                    fill={activeId === 'pwm' ? '#ea580c' : '#ffffff'}
                    stroke="#ea580c"
                    strokeWidth="2.8"
                  />
                  <text
                    x="406"
                    y="367"
                    textAnchor="middle"
                    dominantBaseline="central"
                    fontSize="19"
                    fontWeight="800"
                    fill={activeId === 'pwm' ? '#ffffff' : '#ea580c'}>
                    3 橙/黄信号线直连 PWM
                  </text>
                </g>

                {/* Right Servo Body */}
                <g>
                  <rect x="614" y="242" width="234" height="28" rx="8" fill="#1d4ed8" stroke="#1e3a8a" strokeWidth="3" />
                  <rect x="628" y="186" width="206" height="210" rx="16" fill="#2563eb" stroke="#1e3a8a" strokeWidth="3.2" />
                  <circle cx="731" cy="244" r="27" fill="#e2e8f0" stroke="#1e3a8a" strokeWidth="3" />
                  <rect x="668" y="232" width="126" height="24" rx="12" fill="#ffffff" stroke="#475569" strokeWidth="2.6" />
                  <circle cx="731" cy="244" r="8.5" fill="#94a3b8" stroke="#334155" strokeWidth="2" />
                  <text
                    x="731"
                    y="318"
                    textAnchor="middle"
                    dominantBaseline="central"
                    fontSize="24"
                    fontWeight="900"
                    fill="#ffffff"
                    fontFamily="Inter, 'Microsoft YaHei', sans-serif">
                    SG90 / MG90S
                  </text>
                  <text
                    x="731"
                    y="352"
                    textAnchor="middle"
                    dominantBaseline="central"
                    fontSize="18"
                    fontWeight="700"
                    fill="#dbeafe"
                    fontFamily="Inter, 'Microsoft YaHei', sans-serif">
                    多路 / 带负载舵机
                  </text>
                </g>

                {/* Bottom safety callout */}
                <rect x="34" y="486" width="812" height="106" rx="16" fill="#fef2f2" stroke="#ef4444" strokeWidth="2.8" />
                <text
                  x="440"
                  y="524"
                  textAnchor="middle"
                  dominantBaseline="central"
                  fontSize="23"
                  fontWeight="900"
                  fill="#b91c1c"
                  fontFamily="Inter, 'Microsoft YaHei', sans-serif">
                  安全要点：外接 5V 正极严禁接底板中针 3.3V，负极必须与底板 GND 共地
                </text>
                <text
                  x="440"
                  y="562"
                  textAnchor="middle"
                  dominantBaseline="central"
                  fontSize="19"
                  fontWeight="700"
                  fill="#991b1b"
                  fontFamily="Inter, 'Microsoft YaHei', sans-serif">
                  这样既能为大扭矩/多路舵机提供充足电流，又防止 5V 倒灌损坏核心板 3.3V 稳压器
                </text>
              </svg>
            )}
          </div>
        </div>
      </div>

      {/* Horizontal Interactive Wire Cards */}
      <div className={styles.wireStrip}>
        <div className={styles.wireColHint}>点击或悬停下方任意一根线，左右两张图同步高亮对应针脚：</div>
        <div className={styles.wireGrid}>
          {wires.map((w) => {
            const isActive = activeId === w.id;
            const isDim = Boolean(activeId && activeId !== w.id);
            return (
              <button
                key={w.id}
                type="button"
                aria-pressed={selectedId === w.id}
                className={`${styles.wireCard} ${isActive ? styles.wireCardActive : ''} ${isDim ? styles.wireCardDim : ''}`}
                style={{'--wire-color': w.color, '--wire-bg': w.softBg}}
                onMouseEnter={() => setHoveredId(w.id)}
                onMouseLeave={() => setHoveredId(null)}
                onClick={() => handleToggleWire(w.id)}>
                <div className={styles.wireCardTop}>
                  <span className={styles.numBadge}>{w.num}</span>
                  <span className={styles.wireSignal}>{w.signal}</span>
                </div>
                <div className={styles.wireMap}>
                  <span>{w.leftPin}</span>
                  <span className={styles.wireArrow}>↔</span>
                  <span>{w.rightWire}</span>
                </div>
              </button>
            );
          })}
        </div>
      </div>

      {/* Bottom Step-by-Step Guidance Bar */}
      <div className={styles.guideBar}>
        <div className={styles.guideCopy}>
          <span
            className={styles.guideStepBadge}
            style={{background: activeWire ? activeWire.color : 'var(--ifm-color-primary)'}}>
            {activeWire ? activeWire.num : '总览'}
          </span>
          <span className={styles.guideText}>
            {activeWire
              ? activeWire.guide
              : isExt5v
                ? '大舵机 / 多路外接 5V 模式：外部 +5V 接红线（底板中针 3.3V 留空）、外部负极与底板 J6~8 上针 GND 共地、橙/黄线接下针 PWM。'
                : '单舵机直插模式：拔除左侧 M3 全彩 LED 后，将 SG90 排线按「棕/黑上、红中、橙/黄下」直插底板 J6 / J7 / J8 即可。'}
          </span>
        </div>

        <div className={styles.guideControls}>
          {selectedId && (
            <button type="button" className={styles.ctrlBtn} onClick={() => setSelectedId(null)}>
              显示全部
            </button>
          )}
          <button type="button" className={styles.ctrlBtn} onClick={() => handleStep(-1)}>
            ← 上一根
          </button>
          <button
            type="button"
            className={`${styles.ctrlBtn} ${styles.ctrlBtnPrimary}`}
            onClick={() => handleStep(1)}>
            下一根 →
          </button>
        </div>
      </div>
    </section>
  );
}
