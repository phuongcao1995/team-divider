
let teams = [];
let playerPool = [];
let draggedPlayer = null;

const playerInput = document.getElementById("playerInput");
const teamCountInput = document.getElementById("teamCount");
const teamsContainer = document.getElementById("teamsContainer");
const playerPoolContainer = document.getElementById("playerPool");
const searchInput = document.getElementById("searchInput");
const poolCount = document.getElementById("poolCount");

document
  .getElementById("createTeamsBtn")
  .addEventListener("click", createTeams);

document
  .getElementById("resetBtn")
  .addEventListener("click", resetTeams);

document
  .getElementById("addPlayerBtn")
  .addEventListener("click", addPlayer);

document
  .getElementById("darkModeBtn")
  .addEventListener("click", toggleDarkMode);

searchInput.addEventListener("input", render);

loadData();
render();

/*
=====================================
CREATE TEAMS
=====================================
*/

function createTeams() {

  const rawPlayers = playerInput.value
    .split("\n")
    .map(p => p.trim())
    .filter(Boolean);

  playerPool = [...new Set(rawPlayers)];

  const count = parseInt(teamCountInput.value);

  teams = [];

  for (let i = 0; i < count; i++) {

    teams.push({
      id: i,
      name: `Team ${i + 1}`,
      players: []
    });
  }

  saveData();
  render();
}

/*
=====================================
RENDER
=====================================
*/

function render() {

  renderPlayerPool();
  renderTeams();
}

/*
=====================================
PLAYER POOL
=====================================
*/

function renderPlayerPool() {

  playerPoolContainer.innerHTML = "";

  poolCount.innerText =
    `${playerPool.length} Players`;

  const filtered = playerPool.filter(player =>
    player.toLowerCase()
      .includes(searchInput.value.toLowerCase())
  );

  if (filtered.length === 0) {

    playerPoolContainer.innerHTML = `
      <div class="empty-state">
        No players found
      </div>
    `;

  } else {

    filtered.forEach((player, index) => {

      playerPoolContainer.appendChild(
        createPlayerElement(
          player,
          null,
          index + 1
        )
      );
    });
  }

  addDropEvents(playerPoolContainer);
}

/*
=====================================
TEAMS
=====================================
*/

function renderTeams() {

  teamsContainer.innerHTML = "";

  teams.forEach(team => {

    const card = document.createElement("div");

    card.className = "team-card";

    card.innerHTML = `
      <div class="team-header">

        <input
          class="team-name"
          value="${team.name}"
          onchange="renameTeam(${team.id}, this.value)"
        >

        <div class="player-count">
          ${team.players.length} players
        </div>

      </div>

      <div
        class="player-list drop-zone"
        data-team-id="${team.id}"
      ></div>
    `;

    const list = card.querySelector(".player-list");

    const filteredPlayers = team.players;

    if (filteredPlayers.length === 0) {

      list.innerHTML = `
        <div class="empty-state">
          Drag players here
        </div>
      `;

    } else {

      filteredPlayers.forEach((player, index) => {

        list.appendChild(
          createPlayerElement(
            player,
            team.id,
            index + 1
          )
        );
      });
    }

    addDropEvents(list);

    teamsContainer.appendChild(card);
  });
}

/*
=====================================
PLAYER CARD
=====================================
*/

function createPlayerElement(
  playerName,
  fromTeamId,
  number
) {

  const el = document.createElement("div");

  el.className = "player";
  el.draggable = true;

  el.innerHTML = `
    <div class="player-left">

      <div class="player-number">
        ${number}
      </div>

      <span>${playerName}</span>

    </div>

    <button
      class="remove-btn"
      onclick="removePlayer('${playerName}')"
    >
      ×
    </button>
  `;

  el.addEventListener("dragstart", () => {

    draggedPlayer = {
      name: playerName,
      fromTeamId
    };

    el.classList.add("dragging");
  });

  el.addEventListener("dragend", () => {
    el.classList.remove("dragging");
  });

  return el;
}

/*
=====================================
DRAG & DROP
=====================================
*/

function addDropEvents(container) {

  container.addEventListener("dragover", e => {

    e.preventDefault();

    container.classList.add("drag-over");
  });

  container.addEventListener("dragleave", () => {

    container.classList.remove("drag-over");
  });

  container.addEventListener("drop", () => {

    container.classList.remove("drag-over");

    const teamId = container.dataset.teamId;

    movePlayer(
      draggedPlayer.name,
      teamId
    );
  });
}

/*
=====================================
MOVE PLAYER
=====================================
*/

function movePlayer(playerName, toTeamId) {

  // remove from pool
  playerPool =
    playerPool.filter(p => p !== playerName);

  // remove from teams
  teams.forEach(team => {

    team.players =
      team.players.filter(p => p !== playerName);
  });

  // move to pool
  if (toTeamId === undefined) {

    playerPool.push(playerName);

  } else {

    // move to target team
    const team = teams.find(
      t => t.id == toTeamId
    );

    if (team) {
      team.players.push(playerName);
    }
  }

  saveData();
  render();
}

/*
=====================================
ADD PLAYER
=====================================
*/

function addPlayer() {

  const name =
    prompt("Enter player name");

  if (!name) return;

  const clean = name.trim();

  const exists =
    playerPool.includes(clean) ||
    teams.some(team =>
      team.players.includes(clean)
    );

  if (exists) {

    alert("Player already exists");

    return;
  }

  playerPool.push(clean);

  saveData();
  render();
}

/*
=====================================
REMOVE PLAYER
=====================================
*/

function removePlayer(playerName) {

  playerPool =
    playerPool.filter(
      p => p !== playerName
    );

  teams.forEach(team => {

    team.players =
      team.players.filter(
        p => p !== playerName
      );
  });

  saveData();
  render();
}

/*
=====================================
RENAME TEAM
=====================================
*/

function renameTeam(teamId, newName) {

  const team =
    teams.find(t => t.id === teamId);

  if (team) {
    team.name = newName;
  }

  saveData();
}

/*
=====================================
RESET
=====================================
*/

function resetTeams() {

  if (!confirm("Reset all teams?")) {
    return;
  }

  teams = [];
  playerPool = [];

  localStorage.removeItem(
    "teamDividerPro"
  );

  render();
}

/*
=====================================
DARK MODE
=====================================
*/

function toggleDarkMode() {

  document.body.classList.toggle("dark");
}

/*
=====================================
LOCAL STORAGE
=====================================
*/

function saveData() {

  localStorage.setItem(
    "teamDividerPro",
    JSON.stringify({
      teams,
      playerPool
    })
  );
}

function loadData() {

  const data =
    JSON.parse(
      localStorage.getItem(
        "teamDividerPro"
      )
    );

  if (!data) return;

  teams = data.teams || [];
  playerPool = data.playerPool || [];
}
