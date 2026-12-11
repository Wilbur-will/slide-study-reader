export const example = {id:'analog-intro', name:'放大器的电压增益', count:4, type:'example'};
export const exampleTitles = ['从输入到输出','怎样读出峰值','从波形算增益','输出够不够大'];
export const exampleNotes = [
`## 输入的小变化，怎样被放大？
把放大器接在传感器和后一级电路之间。传感器送来一个很小的电压，后一级需要一个容易测量的电压。

### 先认两个测量点
左图中的 **输入电压**（input voltage）取在放大器入口，**输出电压**（output voltage）取在出口。两次测量都以同一个参考地为零点。

在理想线性范围内，输入幅度乘以电压增益，就得到输出幅度。比如输入峰值为 20 mV，增益为 5，输出峰值就是 100 mV。`,
`## 峰值从零线量起
看 sine wave（正弦波）时，先找横向的零电压线。零线到最高点的垂直距离是**峰值**。最高点到最低点的距离是**峰峰值**。

### 在同一种尺度下比较
输入从 −20 mV 摆到 +20 mV，峰值是 20 mV，峰峰值是 40 mV。输出从 −100 mV 摆到 +100 mV，峰峰值是 200 mV。

用峰值相除或用峰峰值相除，都会得到 5。混用两种读数会让增益差一倍。`,
`## 两个电压为什么可以相除？
电压增益（voltage gain）描述相同输入变化能产生多大的输出变化。正弦稳态下，用同种幅值测量即可。

$$A_v=\\frac{V_{o,\\mathrm{pk}}}{V_{i,\\mathrm{pk}}}=\\frac{100\\,\\mathrm{mV}}{20\\,\\mathrm{mV}}=5.$$

### 用结果验算
输入峰值增加到 30 mV 时，如果仍在线性区，输出峰值应为 150 mV。若波顶已经削平，就需要重新检查线性工作条件。`,
`## 什么时候达到下一级门槛？
输入峰值固定为 **20 mV**，下一级至少需要 **150 mV** 的峰值。先预测增益调到 7 时能否达标，再动手验证。

$$A_{v,\\min}=\\frac{150\\,\\mathrm{mV}}{20\\,\\mathrm{mV}}=7.5.$$

### 读图时盯住波峰
把下方的电压增益从 5 调到 7.5。输出峰值从 100 mV 升到 150 mV，刚好碰到门槛。相邻波峰的时间间隔保持一致，因为这个模型只改变幅度。`];
export const exampleExercises = `## 例题 · 给传感器选择增益
**Problem.** A sensor delivers a 25 mV peak sine wave. The next stage requires a peak input of at least 200 mV. Find the minimum noninverting voltage gain.

### 把题意写成条件
输入峰值为 25 mV，输出峰值至少 200 mV。在线性、同相的假设下，输出峰值等于增益乘以输入峰值。

### 求解并代回
$$A_v \\geq \\frac{200}{25}=8.$$

取 8 时，输出峰值正好 200 mV。若输入降为 20 mV，同样的增益只能产生 160 mV，所需最低增益会提高到 10。`;
export function wave(a=56,color='#5e51a8',y=85) {
  const d=Array.from({length:241},(_,i)=>(i?'L':'M')+(i*2)+','+(y-a*Math.sin(i/240*4*Math.PI)).toFixed(2)).join(' ');
  return '<path d="'+d+'" fill="none" stroke="'+color+'" stroke-width="3" vector-effect="non-scaling-stroke"/>';
}
export function graph(gain=5,threshold=false) {
  return '<svg role="img" aria-label="两周期正弦输入与输出共用相同时间和电压刻度" viewBox="-4 0 490 170"><defs><pattern id="grid" width="24" height="17" patternUnits="userSpaceOnUse"><path d="M24 0H0V17" fill="none" stroke="#dad9e2" stroke-width="1"/></pattern></defs><rect width="480" height="170" fill="url(#grid)"/><path d="M0 85H480" stroke="#9996a0"/>'+(threshold?'<path d="M0 25H480" stroke="#b2573d" stroke-dasharray="7 5"/>':'')+wave(8,'#bf6144')+wave(8*gain)+'</svg>';
}
export function slideMarkup(page) {
  const text=['Voltage amplification','Peak and peak-to-peak voltage','Voltage gain','Output threshold'][page-1];
  const detail=['输入 20 mV　→　增益 ×5　→　输出 100 mV','输入峰值 20 mV　·　峰峰值 40 mV','Aᵥ = 100 mV ÷ 20 mV = 5','输入峰值 20 mV　·　输出门槛 150 mV'][page-1];
  return '<div class="example-slide"><div class="slide-cap">模拟电子技术　/　放大电路<span>'+page+' / 4</span></div><h2>'+exampleTitles[page-1]+'</h2><p lang="en">'+text+'</p>'+graph(page===4?7.5:5,page===4)+'<div class="legend"><i></i>输入<i></i>输出'+(page===4?'　┄ 门槛':'')+'</div><div class="equation">'+detail+'</div></div>';
}
