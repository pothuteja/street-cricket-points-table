const STORAGE_KEY = "street_cricket_visitor";

let tournamentData = null;
let visitorPrefs = loadPrefs();

// Strict check: null, undefined, or empty string is NEVER zero
function isValidScore(value) {
  if (value === null || value === undefined || value === "") return false;
  return typeof value === "number" && Number.isFinite(value) && value >= 0;
}

function loadPrefs() {
  try {
    const raw = localStorage.getItem(STORAGE_KEY);
    return raw ? JSON.parse(raw) : null;
  } catch {
    return null;
  }
}

function savePrefs(nickname, favouriteTeam) {
  visitorPrefs = { nickname, favouriteTeam };
  localStorage.setItem(STORAGE_KEY, JSON.stringify(visitorPrefs));
}

function calculateStandings(teams, matches) {
  const stats = {};

  // Initialize every team from JSON
  teams.forEach((team) => {
    stats[team] = {
      team,
      played: 0,
      won: 0,
      lost: 0,
      tied: 0,
      runsScored: 0,
      runsConceded: 0,
      runDiff: 0,
      points: 0,
    };
  });

  matches.forEach((match) => {
    // Skip matches with missing scores
    if (!isValidScore(match.scoreA) || !isValidScore(match.scoreB)) {
      return;
    }

    // Ensure teams mentioned in matches exist in stats even if omitted from teams array
    [match.teamA, match.teamB].forEach((t) => {
      if (!stats[t]) {
        stats[t] = { team: t, played: 0, won: 0, lost: 0, tied: 0, runsScored: 0, runsConceded: 0, runDiff: 0, points: 0 };
      }
    });

    const a = stats[match.teamA];
    const b = stats[match.teamB];

    a.played += 1;
    b.played += 1;
    a.runsScored += match.scoreA;
    a.runsConceded += match.scoreB;
    b.runsScored += match.scoreB;
    b.runsConceded += match.scoreA;

    if (match.scoreA > match.scoreB) {
      a.won += 1;
      a.points += 2;
      b.lost += 1;
    } else if (match.scoreB > match.scoreA) {
      b.won += 1;
      b.points += 2;
      a.lost += 1;
    } else {
      a.tied += 1;
      b.tied += 1;
      a.points += 1;
      b.points += 1;
    }
  });

  // Compute run difference
  const rows = Object.values(stats).map((row) => ({
    ...row,
    runDiff: row.runsScored - row.runsConceded,
  }));

  // Sort: teams with matches first -> Points (desc) -> Run Diff (desc) -> Team Name (asc)
  rows.sort((a, b) => {
    const aHasMatches = a.played > 0 ? 1 : 0;
    const bHasMatches = b.played > 0 ? 1 : 0;
    if (bHasMatches !== aHasMatches) return bHasMatches - aHasMatches;
    if (b.points !== a.points) return b.points - a.points;
    if (b.runDiff !== a.runDiff) return b.runDiff - a.runDiff;
    return a.team.localeCompare(b.team);
  });

  return rows;
}

function renderTable(rows) {
  const tbody = document.getElementById("points-tbody");
  tbody.innerHTML = "";

  rows.forEach((row, index) => {
    const tr = document.createElement("tr");
    if (visitorPrefs && visitorPrefs.favouriteTeam === row.team) {
      tr.classList.add("favourite-row");
    }

    if (row.played === 0) {
      tr.innerHTML = `
        <td>${index + 1}</td>
        <td>${row.team}</td>
        <td class="no-data">no data</td>
        <td class="no-data">no data</td>
        <td class="no-data">no data</td>
        <td class="no-data">no data</td>
        <td class="no-data">no data</td>
        <td class="no-data">no data</td>
      `;
    } else {
      const rdDisplay = row.runDiff > 0 ? `+${row.runDiff}` : `${row.runDiff}`;
      tr.innerHTML = `
        <td>${index + 1}</td>
        <td>${row.team}</td>
        <td>${row.played}</td>
        <td>${row.won}</td>
        <td>${row.lost}</td>
        <td>${row.tied}</td>
        <td>${rdDisplay}</td>
        <td><strong>${row.points}</strong></td>
      `;
    }
    tbody.appendChild(tr);
  });
}

function renderMatches(matches) {
  const container = document.getElementById("matches-list");
  container.innerHTML = "";

  matches.forEach((m) => {
    const valid = isValidScore(m.scoreA) && isValidScore(m.scoreB);
    const card = document.createElement("div");
    card.className = `match-card ${valid ? "" : "invalid"}`;

    card.innerHTML = `
      <div class="match-header">
        <span>Match #${m.id}</span>
        ${valid ? "" : '<span class="badge-nodata">no data</span>'}
      </div>
      <div class="match-row">
        <span>${m.teamA}</span>
        <strong>${isValidScore(m.scoreA) ? m.scoreA : "—"}</strong>
      </div>
      <div class="match-row">
        <span>${m.teamB}</span>
        <strong>${isValidScore(m.scoreB) ? m.scoreB : "—"}</strong>
      </div>
    `;
    container.appendChild(card);
  });
}

function updateWelcomeBanner() {
  const banner = document.getElementById("welcome-banner");
  if (visitorPrefs) {
    banner.textContent = `Hi ${visitorPrefs.nickname}! Cheering for ${visitorPrefs.favouriteTeam}.`;
  } else {
    banner.textContent = "";
  }
}

function setupModal(teams) {
  const modal = document.getElementById("onboarding-modal");
  const step1Form = document.getElementById("step-1-form");
  const step2Form = document.getElementById("step-2-form");
  const nicknameInput = document.getElementById("nickname-input");
  const teamSelect = document.getElementById("team-select");
  const backBtn = document.getElementById("back-btn");
  const changeBtn = document.getElementById("change-prefs-btn");

  // Populate teams dynamically from JSON
  teamSelect.innerHTML = teams
    .map((team) => `<option value="${team}">${team}</option>`)
    .join("");

  const openModal = () => {
    step1Form.classList.remove("hidden");
    step2Form.classList.add("hidden");
    if (visitorPrefs) {
      nicknameInput.value = visitorPrefs.nickname;
      teamSelect.value = visitorPrefs.favouriteTeam;
    }
    modal.classList.remove("hidden");
    nicknameInput.focus();
  };

  step1Form.addEventListener("submit", (e) => {
    e.preventDefault();
    if (!nicknameInput.value.trim()) return;
    step1Form.classList.add("hidden");
    step2Form.classList.remove("hidden");
    teamSelect.focus();
  });

  backBtn.addEventListener("click", () => {
    step2Form.classList.add("hidden");
    step1Form.classList.remove("hidden");
  });

  step2Form.addEventListener("submit", (e) => {
    e.preventDefault();
    savePrefs(nicknameInput.value.trim(), teamSelect.value);
    modal.classList.add("hidden");
    updateWelcomeBanner();
    renderTable(calculateStandings(tournamentData.teams, tournamentData.matches));
  });

  changeBtn.addEventListener("click", openModal);

  // Show popup automatically on first visit
  if (!visitorPrefs) {
    openModal();
  }
}

async function init() {
  try {
    const response = await fetch("data/matches.json", { cache: "no-store" });
    if (!response.ok) throw new Error("Failed to load matches.json");

    tournamentData = await response.json();
    document.getElementById("tournament-title").textContent = tournamentData.tournamentName;

    const standings = calculateStandings(tournamentData.teams, tournamentData.matches);
    renderTable(standings);
    renderMatches(tournamentData.matches);
    updateWelcomeBanner();
    setupModal(tournamentData.teams);
  } catch (err) {
    document.getElementById("points-tbody").innerHTML =
      `<tr><td colspan="8" class="center">Error loading tournament data. Run via a local server.</td></tr>`;
    console.error(err);
  }
}

init();