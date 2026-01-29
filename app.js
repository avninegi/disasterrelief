const API_BASE = 'http://127.0.0.1:5000/api';
let map;
let zoneMarkers = {};
let addedZones = [];
let priorityChart, resourceChart;

async function init() {
  map = L.map('map').setView([28.6, 77.2], 9);
  L.tileLayer('https://{s}.tile.openstreetmap.org/{z}/{x}/{y}.png', {
    maxZoom: 18,
    attribution: '© OpenStreetMap'
  }).addTo(map);

  await loadZones();
  document.getElementById('reqForm').addEventListener('submit', submitAllRequests);
  document.getElementById('addZoneBtn').addEventListener('click', addZoneToList);
}

async function requestJSON(url, options = {}) {
  const res = await fetch(url, options);
  if (!res.ok) throw new Error(`HTTP ${res.status}: ${await res.text()}`);
  return res.json();
}

// ✅ This function filters out HQ Depot
async function loadZones() {
  const zones = await requestJSON(`${API_BASE}/zones`);
  const zoneSelect = document.getElementById('zone');
  zoneSelect.innerHTML = '<option value="" disabled selected>Select a zone</option>';

  // Skip HQ Depot (usually ID 1)
  zones
    .filter(z => !z.name.toLowerCase().includes('hq depot'))
    .forEach(z => {
      const opt = document.createElement('option');
      opt.value = z.id;
      opt.textContent = z.name;
      zoneSelect.appendChild(opt);

      const marker = L.marker([z.lat, z.lon])
        .addTo(map)
        .bindPopup(`<b>${z.name}</b>`);
      zoneMarkers[z.id] = marker;
    });
}

function addZoneToList() {
  const zoneSelect = document.getElementById('zone');
  const selectedId = parseInt(zoneSelect.value);
  if (!selectedId) return alert('Select a zone first!');

  const selectedText = zoneSelect.options[zoneSelect.selectedIndex].text;
  if (addedZones.find(z => z.id === selectedId)) return alert('Zone already added.');

  const resource = document.getElementById('resource').value;
  const severity = parseInt(document.getElementById('severity').value);
  const population = parseInt(document.getElementById('population').value);
  const lastAidDays = parseInt(document.getElementById('lastAid').value);

  addedZones.push({ id: selectedId, name: selectedText, resource, severity, population, lastAidDays });
  renderAddedZones();
}

function renderAddedZones() {
  const list = document.getElementById('addedZonesList');
  list.innerHTML = '';
  addedZones.forEach((z, i) => {
    const li = document.createElement('li');
    li.innerHTML = `${z.name} — ${z.resource} 
                    <button class="deleteBtn" data-index="${i}">🗑️</button>`;
    list.appendChild(li);
  });

  document.querySelectorAll('.deleteBtn').forEach(btn => {
    btn.addEventListener('click', e => {
      const index = parseInt(e.target.dataset.index);
      addedZones.splice(index, 1);
      renderAddedZones();
    });
  });
}

async function submitAllRequests(e) {
  e.preventDefault();
  if (addedZones.length === 0) return alert('Add at least one zone first.');

  for (const zone of addedZones) {
    const last_aid_timestamp = zone.lastAidDays > 0
      ? Math.floor(Date.now() / 1000) - (zone.lastAidDays * 86400)
      : 0;

    const payload = {
      zone_id: zone.id,
      resource_type: zone.resource,
      severity: zone.severity,
      population: zone.population,
      last_aid_timestamp
    };

    await requestJSON(`${API_BASE}/aid_request`, {
      method: 'POST',
      headers: { 'Content-Type': 'application/json' },
      body: JSON.stringify(payload)
    });

    await drawShortestPath(zone.id);
  }

  alert(`Submitted ${addedZones.length} requests successfully!`);
  updateCharts();
}

async function drawShortestPath(zone_id) {
  try {
    const data = await requestJSON(`${API_BASE}/shortest_path/${zone_id}`);
    const zones = await requestJSON(`${API_BASE}/zones`);
    const coordMap = Object.fromEntries(zones.map(z => [z.id, [z.lat, z.lon]]));

    const pathCoords = data.path.map(id => coordMap[id]).filter(Boolean);
    if (pathCoords.length > 1) {
      const line = L.polyline(pathCoords, {
        color: getRandomColor(),
        weight: 5,
        opacity: 0.8
      }).addTo(map);

      line.bindPopup(`Shortest path to ${zones.find(z => z.id === zone_id)?.name || 'Zone'}<br>
                      Distance: ${data.distance.toFixed(1)} km`);
      line.openPopup();
    }
  } catch (err) {
    console.error('Error drawing shortest path:', err);
  }
}

function getRandomColor() {
  const colors = ['red', 'blue', 'green', 'orange', 'purple', 'brown'];
  return colors[Math.floor(Math.random() * colors.length)];
}

async function updateCharts() {
  const reqs = await requestJSON(`${API_BASE}/requests`);
  if (!reqs.length) return;

  const submittedZoneNames = addedZones.map(z => z.name);
  const filteredReqs = reqs.filter(r => submittedZoneNames.includes(r.zone_name));
  const zoneNames = submittedZoneNames;

  const priorities = zoneNames.map(name => {
    const entries = filteredReqs.filter(r => r.zone_name === name);
    const score = entries.reduce((a, b) => a + (b.priority_score || 0), 0);
    return score || 0;
  });

  const resources = zoneNames.map(name => {
    const entries = filteredReqs.filter(r => r.zone_name === name);
    const totalPriority = entries.reduce((a, b) => a + (b.priority_score || 0), 0);
    const avgPriority = entries.length ? totalPriority / entries.length : 0;
    const amount = avgPriority > 0 ? avgPriority * 0.2 : 0;
    const type = entries.length ? entries[0].resource_type : addedZones.find(z => z.name === name)?.resource || 'food';
    return { name, amount: amount.toFixed(2), type };
  });

  const ctx1 = document.getElementById('priorityChart');
  const ctx2 = document.getElementById('resourceChart');

  if (priorityChart) priorityChart.destroy();
  if (resourceChart) resourceChart.destroy();

  // Priority chart
  priorityChart = new Chart(ctx1, {
    type: 'bar',
    data: {
      labels: zoneNames,
      datasets: [{
        label: 'Priority',
        data: priorities,
        backgroundColor: 'rgba(54,162,235,0.7)',
        borderColor: 'rgba(54,162,235,1)',
        borderWidth: 1
      }]
    },
    options: {
      responsive: true,
      scales: {
        y: { beginAtZero: true, title: { display: true, text: 'Priority Score' } },
        x: {
          title: { display: true, text: 'Zones' },
          ticks: { autoSkip: false, maxRotation: 0, minRotation: 0, font: { size: 14 }, padding: 8 }
        }
      },
      plugins: { legend: { labels: { font: { size: 14 } } } }
    }
  });

  // Resource chart
  const colors = { food: 'rgba(255,99,132,0.7)', water: 'rgba(75,192,192,0.7)', medicine: 'rgba(255,206,86,0.7)' };
  resourceChart = new Chart(ctx2, {
    type: 'bar',
    data: {
      labels: resources.map(r => r.name),
      datasets: [{
        label: 'Resources (units)',
        data: resources.map(r => r.amount),
        backgroundColor: resources.map(r => colors[r.type] || 'gray'),
        borderWidth: 1
      }]
    },
    options: {
      responsive: true,
      scales: {
        y: { beginAtZero: true, title: { display: true, text: 'Resource Amount (units)' } },
        x: {
          title: { display: true, text: 'Zones' },
          ticks: { autoSkip: false, maxRotation: 0, minRotation: 0, font: { size: 14 }, padding: 8 }
        }
      },
      plugins: {
        tooltip: {
          callbacks: {
            label: (ctx) => {
              const zone = resources[ctx.dataIndex];
              return `${zone.amount} units of ${zone.type}`;
            }
          }
        }
      }
    }
  });
}

window.addEventListener('DOMContentLoaded', init);
