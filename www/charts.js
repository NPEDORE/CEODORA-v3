/* =====================================================================
 * CEODORA v2.0 — Evil Charts-inspired Visualization Module
 * Engine: Apache ECharts 5 (free MIT CDN) with graceful inline SVG fallback
 * ===================================================================== */
(function (global) {
  'use strict';

  const instances = {};

  function isDark() {
    return document.documentElement.classList.contains('dark');
  }

  function themePalette() {
    const dark = isDark();
    return {
      text: dark ? '#e2e8f0' : '#0f172a',
      muted: dark ? '#94a3b8' : '#64748b',
      grid: dark ? 'rgba(148,163,184,0.14)' : 'rgba(15,23,42,0.07)',
      card: dark ? '#111827' : '#ffffff',
      tooltipBg: dark ? '#0f172a' : '#ffffff',
      tooltipBorder: dark ? '#334155' : '#e2e8f0'
    };
  }

  function getChart(elId) {
    const el = document.getElementById(elId);
    if (!el || typeof global.echarts === 'undefined') return null;
    if (instances[elId]) {
      try { instances[elId].dispose(); } catch (e) {}
    }
    const ch = global.echarts.init(el, null, { renderer: 'svg' });
    instances[elId] = ch;
    return ch;
  }

  function baseTooltip(pal, formatter) {
    return {
      backgroundColor: pal.tooltipBg,
      borderColor: pal.tooltipBorder,
      borderWidth: 1,
      padding: [8, 12],
      textStyle: { color: pal.text, fontSize: 12, fontFamily: 'inherit' },
      extraCssText: 'border-radius:10px;box-shadow:0 10px 26px -8px rgba(15,23,42,0.18);',
      formatter: formatter
    };
  }

  function fmtM(v) {
    const n = Number(v) || 0;
    return (n / 1e6).toLocaleString('vi-VN', { maximumFractionDigits: 1 }) + ' tr';
  }

  function renderAllocChart(elId, invested, cash, label) {
    const el = document.getElementById(elId);
    if (!el) return;
    const ch = getChart(elId);
    const pal = themePalette();
    const invM = Math.max(0, Number(invested) || 0);
    const cashM = Math.max(0, Number(cash) || 0);
    const total = Math.max(1, invM + cashM);

    if (!ch) {
      const pct = Math.round((invM / total) * 100);
      const r = 56, circ = 2 * Math.PI * r;
      const dash = (pct / 100) * circ;
      el.innerHTML = '<div style="display:flex;align-items:center;justify-content:center;height:100%;flex-direction:column;gap:10px">' +
        '<svg viewBox="0 0 144 144" style="width:144px;height:144px">' +
          '<circle cx="72" cy="72" r="' + r + '" fill="none" stroke="#10b981" stroke-width="18"/>' +
          '<circle cx="72" cy="72" r="' + r + '" fill="none" stroke="#4f46e5" stroke-width="18" stroke-dasharray="' + dash.toFixed(1) + ' ' + circ.toFixed(1) + '" transform="rotate(-90 72 72)" stroke-linecap="round"/>' +
          '<text x="72" y="69" text-anchor="middle" font-size="16" font-weight="800" fill="' + pal.text + '">' + fmtM(total) + '</text>' +
          '<text x="72" y="86" text-anchor="middle" font-size="10" font-weight="600" fill="' + pal.muted + '">' + (label || 'Tổng vốn') + '</text>' +
        '</svg>' +
        '<div style="display:flex;gap:14px;font-size:12px;font-weight:600;color:' + pal.muted + '">' +
          '<span><span style="display:inline-block;width:10px;height:10px;border-radius:3px;background:#4f46e5;margin-right:4px"></span>Cổ phiếu ' + pct + '%</span>' +
          '<span><span style="display:inline-block;width:10px;height:10px;border-radius:3px;background:#10b981;margin-right:4px"></span>Tiền mặt ' + (100 - pct) + '%</span>' +
        '</div></div>';
      return;
    }

    ch.setOption({
      animationDuration: 750,
      animationEasing: 'cubicOut',
      tooltip: baseTooltip(pal, function (p) {
        return '<strong>' + p.name + '</strong><br/>' + fmtM(p.value) + ' (' + p.percent + '%)';
      }),
      legend: {
        bottom: 0,
        icon: 'roundRect',
        itemWidth: 11,
        itemHeight: 11,
        textStyle: { color: pal.muted, fontSize: 12, fontWeight: 600 }
      },
      title: {
        text: fmtM(total),
        subtext: label || 'Tổng vốn',
        left: 'center',
        top: '36%',
        textStyle: { color: pal.text, fontSize: 19, fontWeight: 800 },
        subtextStyle: { color: pal.muted, fontSize: 11, fontWeight: 600 }
      },
      series: [{
        type: 'pie',
        radius: ['58%', '80%'],
        center: ['50%', '45%'],
        padAngle: 3,
        itemStyle: { borderRadius: 8, borderColor: pal.card, borderWidth: 2 },
        label: { show: false },
        emphasis: { scale: true, scaleSize: 5 },
        data: [
          {
            value: invM,
            name: 'Cổ phiếu dự kiến',
            itemStyle: {
              color: { type: 'linear', x: 0, y: 0, x2: 1, y2: 1, colorStops: [{ offset: 0, color: '#4f46e5' }, { offset: 1, color: '#06b6d4' }] }
            }
          },
          {
            value: cashM,
            name: 'Tiền mặt đệm',
            itemStyle: {
              color: { type: 'linear', x: 0, y: 0, x2: 1, y2: 1, colorStops: [{ offset: 0, color: '#10b981' }, { offset: 1, color: '#6ee7b7' }] }
            }
          }
        ]
      }]
    });
  }

  function renderScenarioChart(elId, rows, deposit) {
    const el = document.getElementById(elId);
    if (!el) return;
    const ch = getChart(elId);
    const pal = themePalette();
    if (!ch) {
      el.innerHTML = '<div class="muted" style="padding:20px;text-align:center">Biểu đồ ECharts cần kết nối mạng để tải thư viện CDN.</div>';
      return;
    }
    const colors = [
      ['#fb7185', '#e11d48'],
      ['#6366f1', '#4f46e5'],
      ['#34d399', '#059669']
    ];
    ch.setOption({
      animationDuration: 800,
      animationEasing: 'cubicOut',
      grid: { top: 32, right: 16, bottom: 34, left: (el.clientWidth < 420 ? 44 : 60) },
      tooltip: baseTooltip(pal, function (p) {
        const diff = p.value - deposit;
        const sign = diff >= 0 ? '+' : '';
        return '<strong>' + p.name + '</strong><br/>NAV: <strong>' + fmtM(p.value) + '</strong><br/>Lãi/Lỗ: ' + sign + fmtM(diff);
      }),
      xAxis: {
        type: 'category',
        data: rows.map(function (r) { return r.name; }),
        axisLine: { show: false },
        axisTick: { show: false },
        axisLabel: { color: pal.muted, fontWeight: 700, fontSize: 11.5, interval: 0 }
      },
      yAxis: {
        type: 'value',
        splitLine: { lineStyle: { color: pal.grid, type: 'dashed' } },
        axisLabel: { color: pal.muted, fontSize: 11, formatter: function (v) { return (v / 1e6).toFixed(0) + 'tr'; } }
      },
      series: [{
        type: 'bar',
        barWidth: '48%',
        data: rows.map(function (r, i) {
          const c = colors[i % colors.length];
          return {
            value: Math.round(r.nav),
            itemStyle: {
              borderRadius: [10, 10, 4, 4],
              color: { type: 'linear', x: 0, y: 0, x2: 0, y2: 1, colorStops: [{ offset: 0, color: c[0] }, { offset: 1, color: c[1] }] }
            }
          };
        }),
        label: {
          show: true,
          position: 'top',
          color: pal.text,
          fontWeight: 700,
          fontSize: 11,
          formatter: function (p) { return fmtM(p.value); }
        },
        markLine: {
          silent: true,
          symbol: 'none',
          lineStyle: { color: '#f59e0b', type: 'dashed', width: 1.5 },
          label: { color: '#b45309', fontSize: 10, fontWeight: 700, position: 'insideEndTop', formatter: 'Vốn gốc' },
          data: [{ yAxis: deposit }]
        }
      }]
    });
  }

  function renderStressChart(elId, drops) {
    const el = document.getElementById(elId);
    if (!el) return;
    const ch = getChart(elId);
    const pal = themePalette();
    if (!ch) return;
    ch.setOption({
      animationDuration: 750,
      grid: { top: 24, right: 16, bottom: 28, left: (el.clientWidth < 420 ? 44 : 56) },
      tooltip: baseTooltip(pal, function (p) {
        return '<strong>Kịch bản ' + p.name + '</strong><br/>Mức sụt giảm ước tính: <span style="color:#e11d48">' + fmtM(p.value) + '</span>';
      }),
      xAxis: {
        type: 'category',
        data: drops.map(function (d) { return d.label; }),
        axisLine: { show: false },
        axisTick: { show: false },
        axisLabel: { color: pal.muted, fontWeight: 700 }
      },
      yAxis: {
        type: 'value',
        splitLine: { lineStyle: { color: pal.grid, type: 'dashed' } },
        axisLabel: { color: pal.muted, fontSize: 11, formatter: function (v) { return (v / 1e6).toFixed(0) + 'tr'; } }
      },
      series: [{
        type: 'bar',
        barWidth: '46%',
        data: drops.map(function (d) { return Math.round(d.loss); }),
        itemStyle: {
          borderRadius: [4, 4, 10, 10],
          color: { type: 'linear', x: 0, y: 0, x2: 0, y2: 1, colorStops: [{ offset: 0, color: '#fda4af' }, { offset: 1, color: '#e11d48' }] }
        },
        label: {
          show: true,
          position: 'bottom',
          color: '#e11d48',
          fontWeight: 700,
          fontSize: 11,
          formatter: function (p) { return fmtM(p.value); }
        }
      }]
    });
  }

  function renderMeetingReportChart(elId, spec) {
    const el = document.getElementById(elId);
    if (!el || !spec) return;
    const ch = getChart(elId);
    const pal = themePalette();
    if (!ch) return;

    if (spec.type === 'line') {
      ch.setOption({
        animationDuration: 850,
        grid: { top: 32, right: 16, bottom: 28, left: 42 },
        tooltip: baseTooltip(pal),
        legend: { top: 0, right: 6, textStyle: { color: pal.muted, fontSize: 11 } },
        xAxis: {
          type: 'category',
          data: spec.labels,
          axisLine: { show: false },
          axisTick: { show: false },
          axisLabel: { color: pal.muted, fontSize: 11 }
        },
        yAxis: {
          type: 'value',
          splitLine: { lineStyle: { color: pal.grid, type: 'dashed' } },
          axisLabel: { color: pal.muted, fontSize: 11 }
        },
        series: (spec.series || []).map(function (s, idx) {
          const palette = ['#4f46e5', '#059669', '#f59e0b'];
          const col = s.color || palette[idx % palette.length];
          return {
            name: s.name,
            type: 'line',
            smooth: true,
            symbol: 'circle',
            symbolSize: 6,
            lineStyle: { width: 2.5, color: col },
            itemStyle: { color: col },
            areaStyle: {
              color: {
                type: 'linear', x: 0, y: 0, x2: 0, y2: 1,
                colorStops: [{ offset: 0, color: col + '33' }, { offset: 1, color: col + '02' }]
              }
            },
            data: s.values
          };
        })
      });
    } else {
      ch.setOption({
        animationDuration: 750,
        grid: { top: 28, right: 16, bottom: 28, left: 44 },
        tooltip: baseTooltip(pal),
        xAxis: {
          type: 'category',
          data: spec.labels,
          axisLine: { show: false },
          axisTick: { show: false },
          axisLabel: { color: pal.muted, fontSize: 10.5, fontWeight: 600, interval: 0 }
        },
        yAxis: {
          type: 'value',
          max: spec.max != null ? spec.max : undefined,
          splitLine: { lineStyle: { color: pal.grid, type: 'dashed' } },
          axisLabel: { color: pal.muted, fontSize: 11 }
        },
        series: [{
          name: spec.title || 'Điểm',
          type: 'bar',
          barWidth: '48%',
          data: spec.values.map(function (v, idx) {
            const cols = ['#4f46e5', '#0ea5e9', '#10b981', '#f59e0b', '#e11d48'];
            return {
              value: v,
              itemStyle: { color: cols[idx % cols.length], borderRadius: [8, 8, 3, 3] }
            };
          }),
          label: { show: true, position: 'top', color: pal.text, fontWeight: 700, fontSize: 11 }
        }]
      });
    }
  }

  function renderQuotaOverviewChart(elId, items) {
    const el = document.getElementById(elId);
    if (!el) return;
    const width = el.clientWidth || window.innerWidth;
    // On mobile / narrow viewports, render crisp full-width CSS bars (zero overlapping axis text!)
    if (width < 520) {
      if (instances[elId]) { try { instances[elId].dispose(); } catch (e) {} delete instances[elId]; }
      el.style.height = 'auto';
      el.innerHTML = '<div class="m-quota-list">' + items.map(function (i) {
        if (!i.connected) {
          return '<div class="m-quota-item">' +
            '<div class="m-quota-top"><span class="m-quota-name">' + i.name + '</span><span class="m-quota-val muted">Chưa kết nối</span></div>' +
            '<div class="m-quota-track"><div class="m-quota-fill" style="width:0%"></div></div></div>';
        }
        const col = i.pctRemain > 30 ? '#10b981' : (i.pctRemain > 10 ? '#f59e0b' : '#e11d48');
        return '<div class="m-quota-item">' +
          '<div class="m-quota-top"><span class="m-quota-name">' + i.name + '</span><span class="m-quota-val" style="color:' + col + '">' + i.pctRemain + '% còn lại</span></div>' +
          '<div class="m-quota-track"><div class="m-quota-fill" style="width:' + i.pctRemain + '%;background:' + col + '"></div></div></div>';
      }).join('') + '</div>';
      return;
    }
    el.style.height = '';
    const ch = getChart(elId);
    const pal = themePalette();
    if (!ch) return;
    ch.setOption({
      animationDuration: 700,
      grid: { top: 10, right: 94, bottom: 22, left: 186 },
      tooltip: baseTooltip(pal, function (p) {
        const item = items.slice().reverse()[p.dataIndex];
        if (!item || !item.connected) return '<strong>' + p.name + '</strong><br/>Chưa kết nối / chưa đo';
        return '<strong>' + p.name + '</strong><br/>Còn lại: <strong>' + item.pctRemain + '%</strong><br/>Đã dùng: ' + item.pctUsed + '%';
      }),
      xAxis: {
        type: 'value',
        max: 100,
        splitLine: { lineStyle: { color: pal.grid, type: 'dashed' } },
        axisLabel: { color: pal.muted, fontSize: 11, formatter: '{value}%' }
      },
      yAxis: {
        type: 'category',
        data: items.map(function (i) { return i.name; }).reverse(),
        axisLine: { show: false },
        axisTick: { show: false },
        axisLabel: { color: pal.text, fontSize: 11.5, fontWeight: 600, width: 176, overflow: 'truncate' }
      },
      series: [{
        type: 'bar',
        barWidth: 16,
        showBackground: true,
        backgroundStyle: { color: isDark() ? '#1e293b' : '#f1f5f9', borderRadius: 8 },
        data: items.slice().reverse().map(function (i) {
          if (!i.connected) {
            return { value: 0, itemStyle: { color: isDark() ? '#334155' : '#cbd5e1', borderRadius: 8 } };
          }
          const col = i.pctRemain > 30 ? '#10b981' : (i.pctRemain > 10 ? '#f59e0b' : '#e11d48');
          return { value: i.pctRemain, itemStyle: { color: col, borderRadius: 8 } };
        }),
        label: {
          show: true,
          position: 'right',
          color: pal.muted,
          fontWeight: 700,
          fontSize: 11,
          formatter: function (p) {
            const item = items.slice().reverse()[p.dataIndex];
            return (!item || !item.connected) ? 'Chưa kết nối' : (item.pctRemain + '%');
          }
        }
      }]
    });
  }

  function resizeAll() {
    Object.keys(instances).forEach(function (k) {
      try { instances[k].resize(); } catch (e) {}
    });
  }

  window.addEventListener('resize', resizeAll);

  global.CEODORA_CHARTS = {
    renderAllocChart: renderAllocChart,
    renderScenarioChart: renderScenarioChart,
    renderStressChart: renderStressChart,
    renderMeetingReportChart: renderMeetingReportChart,
    renderQuotaOverviewChart: renderQuotaOverviewChart,
    resizeAll: resizeAll
  };
})(window);
