import React, {useId, useState} from 'react';
import useBaseUrl from '@docusaurus/useBaseUrl';
import styles from './styles.module.css';

const SWD_WIRES = [
  {
    id: 'swclk',
    num: '1',
    signal: 'SWCLK',
    color: '#0284c7',
    softBg: 'rgba(2, 132, 199, 0.09)',
    leftPin: 'P13 / IO4',
    leftLabel: 'P13 · IO4',
    rightHole: '第 2 脚 CLK',
    ux: 551,
    uy: 277,
    badgeX: 256,
    badgeY: 46,
    badgeRow: 'top',
    guide:
      '第 1 根 SWCLK：插调试器 20 针口「上排右数第 4 针（P13 / IO4 / GPIO4）」 → 核心板白色 SWD 座「从上往下第 2 脚（CLK · PA14）」',
  },
  {
    id: 'swdio',
    num: '2',
    signal: 'SWDIO',
    color: '#059669',
    softBg: 'rgba(5, 150, 105, 0.09)',
    leftPin: 'P18 / IO7',
    leftLabel: 'P18 · IO7',
    rightHole: '第 3 脚 DIO',
    ux: 675,
    uy: 335,
    badgeX: 520,
    badgeY: 572,
    badgeRow: 'bottom',
    guide:
      '第 2 根 SWDIO：插调试器 20 针口「下排右数第 2 针（P18 / IO7 / GPIO7）」 → 核心板白色 SWD 座「从上往下第 3 脚（DIO · PA13）」',
  },
  {
    id: 'gnd',
    num: '3',
    signal: 'GND',
    color: '#475569',
    softBg: 'rgba(71, 85, 105, 0.1)',
    leftPin: 'P19 / P20',
    leftLabel: 'P19 · GND',
    rightHole: '第 4 脚 GND',
    ux: 738,
    uy: 274,
    altUx: 738,
    altUy: 334,
    badgeX: 648,
    badgeY: 46,
    badgeRow: 'top',
    guide:
      '第 3 根 GND：插调试器 20 针口「最右侧上下任一针（P19 或 P20）」 → 核心板白色 SWD 座「最下方第 4 脚（GND）」；最上方 3.3V 留空不接',
  },
];

const COREBOARD_SWD_PINS = [
  {
    pin: 1,
    name: '3.3V',
    sub: '电源脚',
    unused: true,
    cy: 316,
    stripY: 146,
    tag: '× 留空不接',
  },
  {
    pin: 2,
    name: 'CLK',
    sub: 'PA14',
    wireId: 'swclk',
    cy: 347,
    stripY: 272,
    tag: '接 P13',
  },
  {
    pin: 3,
    name: 'DIO',
    sub: 'PA13',
    wireId: 'swdio',
    cy: 377,
    stripY: 398,
    tag: '接 P18',
  },
  {
    pin: 4,
    name: 'GND',
    sub: '共地',
    wireId: 'gnd',
    cy: 408,
    stripY: 524,
    tag: '接 P19/20',
  },
];

export default function SwdWiringGuide() {
  const uid = useId().replace(/[^a-zA-Z0-9_-]/g, '');
  const panelShadowId = `f407-swd-panel-${uid}`;
  const [selectedId, setSelectedId] = useState(null);
  const [hoveredId, setHoveredId] = useState(null);
  const [showSticker, setShowSticker] = useState(false);

  const jtagImgUrl = useBaseUrl('/img/wiring/usbtoolbox-jtag-3d.png');
  const backImgUrl = useBaseUrl('/img/wiring/usbtoolbox-back-pinout.webp');
  const coreboardImgUrl = useBaseUrl('/img/f407-coreboard.webp');

  const activeId = hoveredId || selectedId;
  const activeWire = SWD_WIRES.find((w) => w.id === activeId) || null;
  const selectedIndex = SWD_WIRES.findIndex((w) => w.id === selectedId);
  const wireById = Object.fromEntries(SWD_WIRES.map((w) => [w.id, w]));

  const handleToggleWire = (id) => {
    setSelectedId((prev) => (prev === id ? null : id));
  };

  const handleStep = (delta) => {
    if (selectedIndex < 0) {
      setSelectedId(delta > 0 ? SWD_WIRES[0].id : SWD_WIRES[SWD_WIRES.length - 1].id);
      return;
    }
    const nextIdx = (selectedIndex + delta + SWD_WIRES.length) % SWD_WIRES.length;
    setSelectedId(SWD_WIRES[nextIdx].id);
  };

  return (
    <section className={styles.root} aria-label="DshanMCU-F407 SWD 3 线 3D 交互引脚定位图">
      <div className={styles.header}>
        <div className={styles.headerTitleGroup}>
          <span className={styles.modePill}>SWD · 3 根线</span>
          <span className={styles.headerTitle}>3D 引脚精准定位图（点「下一根 →」逐根照着插）</span>
        </div>

        <button
          type="button"
          className={`${styles.stickerToggle} ${showSticker ? styles.stickerToggleActive : ''}`}
          aria-expanded={showSticker}
          onClick={() => setShowSticker((v) => !v)}>
          {showSticker ? '收起背面丝印' : '查看调试器背面丝印'}
        </button>
      </div>

      <div className={styles.stage}>
        {/* Left Panel: DshanPI USBToolBox 20-Pin 3D Render */}
        <div className={styles.panel}>
          <div className={styles.panelHead}>
            <span className={styles.panelTitle}>调试器端 · 20 针调试口</span>
            <span className={styles.panelSub}>
              正对 20 针排针、文字朝上，仅插最右侧 P13 / P18 / P19(20) 三针
            </span>
          </div>

          <div className={styles.svgWrap}>
            <svg
              className={styles.wiringSvg}
              viewBox="0 0 831 620"
              role="img"
              aria-label="DshanPI USBToolBox 20 针调试口 SWD 三线（P13 SWCLK、P18 SWDIO、P19/P20 GND）3D 引脚定位图">
              <image href={jtagImgUrl} x="0" y="96" width="831" height="512" />

              {SWD_WIRES.map((w) => {
                const isFocused = !activeId || activeId === w.id;
                const op = isFocused ? 1 : 0.16;
                const py = w.uy + 96;
                const altPy = w.altUy ? w.altUy + 96 : null;
                const isBottom = w.badgeRow === 'bottom';
                const pillW = 212;
                const pillH = 56;
                const anchorY = isBottom ? w.badgeY - pillH / 2 : w.badgeY + pillH / 2;

                return (
                  <g
                    key={w.id}
                    className={styles.interactivePin}
                    style={{opacity: op}}
                    onMouseEnter={() => setHoveredId(w.id)}
                    onMouseLeave={() => setHoveredId(null)}
                    onClick={() => handleToggleWire(w.id)}>
                    <path
                      d={`M ${w.badgeX} ${anchorY} C ${w.badgeX} ${(anchorY + py) / 2}, ${w.ux} ${(anchorY + py) / 2}, ${w.ux} ${py}`}
                      fill="none"
                      stroke="#ffffff"
                      strokeWidth="7.5"
                      strokeLinecap="round"
                      strokeOpacity="0.92"
                    />
                    <path
                      d={`M ${w.badgeX} ${anchorY} C ${w.badgeX} ${(anchorY + py) / 2}, ${w.ux} ${(anchorY + py) / 2}, ${w.ux} ${py}`}
                      fill="none"
                      stroke={w.color}
                      strokeWidth="4"
                      strokeLinecap="round"
                    />

                    {w.altUx && altPy && (
                      <>
                        <line
                          x1={w.ux}
                          y1={py + 21}
                          x2={w.altUx}
                          y2={altPy - 19}
                          stroke={w.color}
                          strokeWidth="3.4"
                          strokeDasharray="6 4"
                        />
                        <circle
                          cx={w.altUx}
                          cy={altPy}
                          r="19"
                          fill="#ffffff"
                          fillOpacity="0.96"
                          stroke={w.color}
                          strokeWidth="4.2"
                        />
                        <text
                          x={w.altUx}
                          y={altPy + 1}
                          textAnchor="middle"
                          dominantBaseline="central"
                          fontSize="18"
                          fontWeight="900"
                          fill={w.color}>
                          地
                        </text>
                      </>
                    )}

                    {/* Solid numbered circle on exact 3D pin tip */}
                    <circle
                      cx={w.ux}
                      cy={py}
                      r={activeId === w.id ? 25 : 21}
                      fill={w.color}
                      stroke="#ffffff"
                      strokeWidth="4"
                    />
                    <text
                      x={w.ux}
                      y={py + 1}
                      textAnchor="middle"
                      dominantBaseline="central"
                      fontSize="24"
                      fontWeight="900"
                      fill="#ffffff"
                      fontFamily="ui-monospace, Consolas, sans-serif">
                      {w.num}
                    </text>

                    {/* Top / bottom signal pill */}
                    <rect
                      x={w.badgeX - pillW / 2}
                      y={w.badgeY - pillH / 2}
                      width={pillW}
                      height={pillH}
                      rx="14"
                      fill={activeId === w.id ? w.color : '#ffffff'}
                      stroke={w.color}
                      strokeWidth="3.2"
                    />
                    <circle
                      cx={w.badgeX - pillW / 2 + 28}
                      cy={w.badgeY}
                      r="16"
                      fill={activeId === w.id ? '#ffffff' : w.color}
                    />
                    <text
                      x={w.badgeX - pillW / 2 + 28}
                      y={w.badgeY + 1}
                      textAnchor="middle"
                      dominantBaseline="central"
                      fontSize="21"
                      fontWeight="900"
                      fill={activeId === w.id ? w.color : '#ffffff'}
                      fontFamily="ui-monospace, Consolas, sans-serif">
                      {w.num}
                    </text>
                    <text
                      x={w.badgeX + 18}
                      y={w.badgeY + 1}
                      textAnchor="middle"
                      dominantBaseline="central"
                      fontSize="24"
                      fontWeight="800"
                      fill={activeId === w.id ? '#ffffff' : w.color}
                      fontFamily="ui-monospace, Consolas, 'Microsoft YaHei', sans-serif">
                      {w.leftLabel}
                    </text>
                  </g>
                );
              })}
            </svg>
          </div>
        </div>

        {/* Right Panel: DshanMCU-F407 Coreboard + Magnified 4-Pin SWD Socket */}
        <div className={styles.panel}>
          <div className={styles.panelHead}>
            <span className={styles.panelTitle}>核心板端 · 白色 4 针 SWD 座</span>
            <span className={styles.panelSub}>
              双 Type-C 朝左摆放，认准中间白座丝印（最上方 3.3V 留空不接）
            </span>
          </div>

          <div className={styles.svgWrap}>
            <svg
              className={styles.wiringSvg}
              viewBox="0 0 1084 723"
              role="img"
              aria-label="DshanMCU-F407 核心板白色 4 针 SWD 接口从上往下 3.3V、CLK、DIO、GND 放大定位图">
              <defs>
                <filter id={panelShadowId} x="-6%" y="-6%" width="112%" height="114%">
                  <feDropShadow dx="0" dy="8" stdDeviation="10" floodColor="#0f172a" floodOpacity="0.16" />
                </filter>
              </defs>

              <image href={coreboardImgUrl} x="0" y="0" width="1084" height="723" />

              {/* Highlight frame around the 4-Pin white SWD connector & silkscreen pads */}
              <rect
                x="24"
                y="293"
                width="164"
                height="138"
                rx="12"
                fill="none"
                stroke="#0284c7"
                strokeWidth="5"
              />

              {/* Subtle green callout on DEBUG Type-C port (5V power + serial) */}
              <g style={{opacity: activeId ? 0.35 : 0.96}}>
                <rect
                  x="24"
                  y="438"
                  width="120"
                  height="112"
                  rx="12"
                  fill="none"
                  stroke="#059669"
                  strokeWidth="4.2"
                  strokeDasharray="8 5"
                />
                <line
                  x1="84"
                  y1="550"
                  x2="84"
                  y2="624"
                  stroke="#ffffff"
                  strokeWidth="6.5"
                  strokeLinecap="round"
                />
                <line
                  x1="84"
                  y1="550"
                  x2="84"
                  y2="624"
                  stroke="#059669"
                  strokeWidth="3.8"
                  strokeLinecap="round"
                />
                <circle cx="84" cy="550" r="6" fill="#059669" stroke="#ffffff" strokeWidth="2.5" />
                <rect
                  x="24"
                  y="624"
                  width="352"
                  height="56"
                  rx="13"
                  fill="rgba(236, 253, 245, 0.96)"
                  stroke="#059669"
                  strokeWidth="3"
                />
                <text
                  x="200"
                  y="653"
                  textAnchor="middle"
                  dominantBaseline="central"
                  fontSize="24"
                  fontWeight="800"
                  fill="#047857"
                  fontFamily="Inter, 'Microsoft YaHei', sans-serif">
                  DEBUG 口接 5V 供电 + 串口
                </text>
              </g>

              {/* Right frosted magnification card */}
              <rect
                x="412"
                y="46"
                width="646"
                height="630"
                rx="22"
                fill="rgba(255, 255, 255, 0.96)"
                stroke="#cbd5e1"
                strokeWidth="3"
                filter={`url(#${panelShadowId})`}
              />
              <text
                x="444"
                y="102"
                fontSize="29"
                fontWeight="800"
                fill="#0f2942"
                fontFamily="Inter, 'Microsoft YaHei', sans-serif">
                白座放大（从上往下 1～4 脚）
              </text>

              {COREBOARD_SWD_PINS.map((item) => {
                const wire = item.wireId ? wireById[item.wireId] : null;
                const color = wire ? wire.color : '#94a3b8';
                const isFocused = !activeId || (wire && activeId === wire.id);
                const op = item.unused ? (activeId ? 0.24 : 0.82) : isFocused ? 1 : 0.18;
                const rowActive = Boolean(wire && activeId === wire.id);
                const rowH = 98;
                const rowMidY = item.stripY + rowH / 2;

                return (
                  <g
                    key={item.pin}
                    className={wire ? styles.interactivePin : undefined}
                    style={{opacity: op}}
                    onMouseEnter={wire ? () => setHoveredId(wire.id) : undefined}
                    onMouseLeave={wire ? () => setHoveredId(null) : undefined}
                    onClick={wire ? () => handleToggleWire(wire.id) : undefined}>
                    {/* Smooth curved trace from exact PCB SWD pad (x=164) to row card */}
                    <path
                      d={`M 164 ${item.cy} C 280 ${item.cy}, 318 ${rowMidY}, 442 ${rowMidY}`}
                      fill="none"
                      stroke="#ffffff"
                      strokeWidth="8"
                      strokeLinecap="round"
                      strokeOpacity="0.92"
                    />
                    <path
                      d={`M 164 ${item.cy} C 280 ${item.cy}, 318 ${rowMidY}, 442 ${rowMidY}`}
                      fill="none"
                      stroke={color}
                      strokeWidth={rowActive ? 5.2 : 3.6}
                      strokeLinecap="round"
                      strokeDasharray={item.unused ? '8 5' : undefined}
                    />

                    {/* Exact pad indicator dot */}
                    <circle
                      cx="164"
                      cy={item.cy}
                      r={rowActive ? 13 : 10}
                      fill={item.unused ? '#f1f5f9' : color}
                      stroke="#ffffff"
                      strokeWidth="3.2"
                    />

                    {/* Row card */}
                    <rect
                      x="442"
                      y={item.stripY}
                      width="588"
                      height={rowH}
                      rx="16"
                      fill={rowActive ? color : item.unused ? '#f8fafc' : '#ffffff'}
                      stroke={color}
                      strokeWidth={rowActive ? 4 : 2.8}
                      strokeDasharray={item.unused ? '8 5' : undefined}
                    />

                    {/* Pin number pill */}
                    <rect
                      x="460"
                      y={item.stripY + 23}
                      width="102"
                      height="52"
                      rx="11"
                      fill={rowActive ? 'rgba(255,255,255,0.22)' : item.unused ? '#e2e8f0' : wire.softBg}
                    />
                    <text
                      x="511"
                      y={rowMidY + 1}
                      textAnchor="middle"
                      dominantBaseline="central"
                      fontSize="25"
                      fontWeight="800"
                      fill={rowActive ? '#ffffff' : color}
                      fontFamily="ui-monospace, Consolas, 'Microsoft YaHei', sans-serif">
                      {`第 ${item.pin} 脚`}
                    </text>

                    {/* Silkscreen pin name + MCU pin sublabel */}
                    <text
                      x="582"
                      y={item.stripY + 37}
                      dominantBaseline="central"
                      fontSize="31"
                      fontWeight="900"
                      fill={rowActive ? '#ffffff' : item.unused ? '#64748b' : '#0f2942'}
                      fontFamily="ui-monospace, Consolas, sans-serif">
                      {item.name}
                    </text>
                    <text
                      x="582"
                      y={item.stripY + 71}
                      dominantBaseline="central"
                      fontSize="21"
                      fontWeight="700"
                      fill={rowActive ? 'rgba(255,255,255,0.88)' : '#64748b'}
                      fontFamily="ui-monospace, Consolas, 'Microsoft YaHei', sans-serif">
                      {item.sub}
                    </text>

                    {/* Numbered wire badge on active rows */}
                    {wire && (
                      <>
                        <circle
                          cx="792"
                          cy={rowMidY}
                          r="21"
                          fill={rowActive ? '#ffffff' : color}
                        />
                        <text
                          x="792"
                          y={rowMidY + 1}
                          textAnchor="middle"
                          dominantBaseline="central"
                          fontSize="25"
                          fontWeight="900"
                          fill={rowActive ? color : '#ffffff'}
                          fontFamily="ui-monospace, Consolas, sans-serif">
                          {wire.num}
                        </text>
                      </>
                    )}

                    {/* Target pin tag */}
                    <text
                      x="1006"
                      y={rowMidY + 1}
                      textAnchor="end"
                      dominantBaseline="central"
                      fontSize="27"
                      fontWeight="800"
                      fill={rowActive ? '#ffffff' : color}
                      fontFamily="Inter, 'Microsoft YaHei', sans-serif">
                      {item.tag}
                    </text>
                  </g>
                );
              })}
            </svg>
          </div>
        </div>
      </div>

      {/* Horizontal Interactive Wire Cards */}
      <div className={styles.wireStrip}>
        <div className={styles.wireColHint}>点击或悬停下方任意一根线，左右两张图同步高亮对应针脚：</div>
        <div className={styles.wireGridSwd}>
          {SWD_WIRES.map((w) => {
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
                  <span>{w.rightHole}</span>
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
              : '共接 3 根线（最上方 3.3V 留空不接，由核心板 DEBUG Type-C 供电）。点击右侧「下一根 →」可以一根一根跟着插。'}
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

      {/* Collapsible Official Back-of-Case Pinout Sticker */}
      {showSticker && (
        <div className={styles.stickerDrawer}>
          <img
            src={backImgUrl}
            alt="DshanPI USBToolBox 机身背面 20 针丝印贴纸"
            width="1020"
            height="1541"
            loading="lazy"
            decoding="async"
            className={styles.stickerImg}
          />
          <div className={styles.stickerNotes}>
            <strong>对照调试器机身背面贴纸快速找针：</strong>
            <div>
              把白色 <code>DshanPI USBToolBox</code> 翻到背面，紫色 <strong>JTAG/SWD</strong> 区域中只需接以下 3 根针：
            </div>
            <div>
              • 右列（对应 3D 图上排）：<strong>P13 / IO4（SWCLK）</strong>、<strong>P19（GND）</strong>
            </div>
            <div>
              • 左列（对应 3D 图下排）：<strong>P18 / IO7（SWDIO）</strong>、<strong>P20（GND）</strong>（<code>P14 IO3</code>、<code>P15 IO5</code>、<code>P16 SRST</code>、<code>P17 IO6</code> 以及顶部 <code>3V3 / 5V</code> 均留空不接）
            </div>
          </div>
        </div>
      )}
    </section>
  );
}
