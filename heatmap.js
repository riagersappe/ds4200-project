// Visualization 5: load prescription records directly from official.csv.
d3.csv('official.csv', d => {
  const state = d.State.trim();
  const quarter = Number(d.Quarter);
  const name = d['Product Name'].trim().toLowerCase();
  const count = Number(d['Number of Prescriptions']);

  // Keep the same state/DC scope and medication filters as before.
  if (state === 'XX' || state === 'PR' || !state ||
      d['Utilization Type'] !== 'MCOU' || Number(d.Year) !== 2024 ||
      ![1, 2, 3, 4].includes(quarter) ||
      !['alprazolam', 'lorazepam'].includes(name) ||
      !d['Number of Prescriptions'].trim() || !Number.isFinite(count)) {
    return null;
  }

  return {
    state: state,
    quarter: quarter,
    medication: name[0].toUpperCase() + name.slice(1),
    count: count
  };
}).then(heatmapData => {
  const states = [...new Set(heatmapData.map(d => d.state))].sort();
  const quarters = [1, 2, 3, 4];
  const width = 650, height = states.length * 19 + 55;
  const svg = d3.select('#heatmap').append('svg')
    .attr('width', width).attr('height', height)
    .attr('role','img').attr('aria-label','Prescription volume by state and quarter');
  const x = d3.scaleBand().domain(quarters).range([55, width - 15]).padding(0.06);
  const y = d3.scaleBand().domain(states).range([30, height - 15]).padding(0.08);
  svg.append('g').attr('transform','translate(0,30)').call(d3.axisTop(x).tickFormat(d => 'Q' + d));
  svg.append('g').attr('transform','translate(55,0)').call(d3.axisLeft(y).tickSize(0));
  svg.selectAll('.domain').remove();
  const cells = svg.append('g');
  const maxCount = d3.max(d3.rollups(heatmapData, v => d3.sum(v,d => d.count), d => d.state + '-' + d.quarter), d => d[1]);
  const color = d3.scaleLinear().domain([0,maxCount]).range(['#edf4f6','#376A80']);
  d3.select('#heat-legend').html('0 <span class="gradient"></span> ' + d3.format(',')(maxCount) + ' prescriptions · Gray: no data');
  function drawHeatmap() {
    const selected = document.getElementById('medication').value;
    const filtered = heatmapData.filter(d => selected === 'Both' || d.medication === selected);
    const totals = d3.rollup(filtered, v => d3.sum(v,d => d.count), d => d.state + '-' + d.quarter);
    const data = states.flatMap(state => quarters.map(quarter => ({state, quarter, count: totals.get(state + '-' + quarter)})));
    const rects = cells.selectAll('rect').data(data).join('rect')
      .attr('x',d => x(d.quarter)).attr('y',d => y(d.state))
      .attr('width',x.bandwidth()).attr('height',y.bandwidth()).attr('rx',2)
      .attr('fill',d => d.count === undefined ? '#ddd' : color(d.count))
      .on('mouseenter',function(){d3.select(this).attr('stroke','#26363d');})
      .on('mouseleave',function(){d3.select(this).attr('stroke','none');});
    rects.selectAll('title').remove();
    rects.append('title').text(d => `${d.state} | Q${d.quarter} | ${selected}: ${d.count === undefined ? 'No reported data' : d3.format(',')(d.count) + ' prescriptions'}`);
  }
  d3.select('#medication').on('change',drawHeatmap);
  drawHeatmap();

}).catch(error => {
  document.getElementById('heatmap').textContent =
    'Heatmap could not load. Open the website using Live Server or GitHub Pages.';
  console.error(error);
});
